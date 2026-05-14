#!/bin/bash
echo "Starting Prodapt Helpdesk 3.0..."
echo ""
echo "Starting Backend on port 5000..."
cd backend && node server.js &
BACKEND_PID=$!
echo "Backend PID: $BACKEND_PID"
sleep 2
echo ""
echo "Starting Frontend on port 3000..."
cd ../frontend && npm start &
FRONTEND_PID=$!
echo ""
echo "Both services started!"
echo "Frontend: http://localhost:3000"
echo "Backend: http://localhost:5000"
echo ""
echo "Press Ctrl+C to stop all services"
wait
