@echo off
REM Starts WanderLust locally: backend on http://localhost:8800, frontend on http://localhost:3000
REM Requires: Node.js 18+ and MongoDB Community Server running locally (Windows service "MongoDB").
cd /d "%~dp0"
if not exist backend\node_modules (cd backend && call npm install && cd ..)
if not exist frontend\node_modules (cd frontend && call npm install && cd ..)
if not exist backend\.env copy backend\.env.example backend\.env
REM First run only: load the mock data (users, agents, bookings, recommendations) into local MongoDB
if not exist backend\.seeded (cd backend && call npm run seed && echo seeded> .seeded && cd ..)
start "WanderLust Backend" cmd /k "cd /d %~dp0backend && npm start"
start "WanderLust Frontend" cmd /k "cd /d %~dp0frontend && npm start"
