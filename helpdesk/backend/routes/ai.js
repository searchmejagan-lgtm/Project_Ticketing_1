const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Anthropic = require('@anthropic-ai/sdk');
const { db } = require('../db');

const getClient = () => new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

// AI: Suggest resolution for a complaint
router.post('/suggest-resolution/:complaintId', auth(['agent', 'supervisor', 'admin']), async (req, res) => {
  const complaint = db.complaints.find(c => c.id === req.params.complaintId);
  if (!complaint) return res.status(404).json({ message: 'Complaint not found' });

  try {
    const client = getClient();
    const history = db.complaintHistory.filter(h => h.complaintId === complaint.id);
    const historyText = history.map(h => `- [${h.updatedAt.substring(0,10)}] ${h.updatedBy}: ${h.note}`).join('\n');

    const message = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 600,
      messages: [{
        role: 'user',
        content: `You are a customer support expert. Analyze this complaint and provide a resolution suggestion.

Complaint ID: ${complaint.id}
Category: ${complaint.categoryName}
Priority: ${complaint.priority}
Status: ${complaint.status}
Description: ${complaint.description}
Activity History:
${historyText || 'No history yet.'}

Please provide:
1. A brief root cause analysis (2-3 sentences)
2. A specific resolution suggestion (3-4 actionable steps)
3. A customer-facing message to communicate the resolution

Format as JSON: { "rootCause": "...", "steps": ["step1","step2","step3"], "customerMessage": "..." }`
      }]
    });

    const text = message.content[0].text;
    try {
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      const parsed = JSON.parse(jsonMatch[0]);
      res.json({ suggestion: parsed, raw: text });
    } catch {
      res.json({ suggestion: null, raw: text });
    }
  } catch (err) {
    console.error('AI error:', err.message);
    res.status(500).json({ message: 'AI service error', error: err.message });
  }
});

// AI: Classify and auto-categorize a complaint description
router.post('/classify', auth(), async (req, res) => {
  const { description } = req.body;
  if (!description) return res.status(400).json({ message: 'Description required' });

  try {
    const client = getClient();
    const categories = db.categories.map(c => c.name).join(', ');

    const message = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 300,
      messages: [{
        role: 'user',
        content: `Classify this customer complaint. Available categories: ${categories}

Complaint: "${description}"

Respond ONLY with JSON: { "category": "exact category name", "priority": "Low|Medium|High|Critical", "sentiment": "positive|neutral|negative|very_negative", "summary": "one-line summary" }`
      }]
    });

    const text = message.content[0].text;
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    const result = JSON.parse(jsonMatch[0]);
    const cat = db.categories.find(c => c.name === result.category);
    res.json({ ...result, categoryId: cat?.id });
  } catch (err) {
    console.error('AI classify error:', err.message);
    res.status(500).json({ message: 'AI classification failed', error: err.message });
  }
});

// AI: Chat assistant for complaint help
router.post('/chat', auth(), async (req, res) => {
  const { messages, complaintId } = req.body;
  if (!messages || !Array.isArray(messages)) return res.status(400).json({ message: 'Messages array required' });

  let context = '';
  if (complaintId) {
    const complaint = db.complaints.find(c => c.id === complaintId);
    if (complaint) {
      context = `\nContext - Complaint ${complaint.id}: ${complaint.categoryName} | ${complaint.status} | ${complaint.description}`;
    }
  }

  try {
    const client = getClient();
    const response = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 500,
      system: `You are a helpful customer support AI assistant for a complaint tracking system. Be concise, empathetic, and solution-focused. User role: ${req.user.role}.${context}`,
      messages: messages.slice(-10) // Keep last 10 messages for context
    });

    res.json({ reply: response.content[0].text });
  } catch (err) {
    console.error('AI chat error:', err.message);
    res.status(500).json({ message: 'AI chat failed', error: err.message });
  }
});

// AI: Generate analytics insights
router.get('/insights', auth(['admin', 'supervisor']), async (req, res) => {
  try {
    const client = getClient();
    const complaints = db.complaints;
    const stats = {
      total: complaints.length,
      byStatus: {},
      byPriority: {},
      byCategory: {},
      slaBreached: complaints.filter(c => c.slaBreached).length,
      avgResolutionTime: 'N/A'
    };
    complaints.forEach(c => {
      stats.byStatus[c.status] = (stats.byStatus[c.status] || 0) + 1;
      stats.byPriority[c.priority] = (stats.byPriority[c.priority] || 0) + 1;
      stats.byCategory[c.categoryName] = (stats.byCategory[c.categoryName] || 0) + 1;
    });

    const message = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 400,
      messages: [{
        role: 'user',
        content: `Analyze this helpdesk data and provide 3 key insights and recommendations:
${JSON.stringify(stats, null, 2)}
Format as JSON: { "insights": ["insight1","insight2","insight3"], "recommendations": ["rec1","rec2","rec3"] }`
      }]
    });

    const text = message.content[0].text;
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    const parsed = JSON.parse(jsonMatch[0]);
    res.json({ stats, ...parsed });
  } catch (err) {
    res.status(500).json({ message: 'Insights generation failed', error: err.message });
  }
});

module.exports = router;
