const jwt = require('jsonwebtoken');
const { db } = require('../db');

const auth = (roles = []) => {
  return (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ message: 'No token provided' });
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'helpdesk_secret_key');
      const user = db.users.find(u => u.id === decoded.id);
      if (!user || !user.active) return res.status(401).json({ message: 'User not found or inactive' });
      req.user = { id: user.id, name: user.name, email: user.email, role: user.role };
      if (roles.length && !roles.includes(user.role)) {
        return res.status(403).json({ message: 'Insufficient permissions' });
      }
      next();
    } catch (err) {
      return res.status(401).json({ message: 'Invalid token' });
    }
  };
};
module.exports = auth;
