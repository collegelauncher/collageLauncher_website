require('dotenv').config()
const { createServer } = require('http')
const { Server } = require('socket.io')
const app = require('./app')
const connectDB = require('./src/config/db')
const { startAllJobs } = require('./src/cron/scheduler')
const { startAutomationJobs } = require('./src/cron/automation')
const { initSocket } = require('./src/socket/socket')
const logger = require('./src/config/logger')
const { PORT, FRONTEND_URL } = require('./src/config/env')

// Initialize services that need to listen to events globally
require('./src/services/leadScoringService')

// Global exception handlers to prevent server crash on unhandled errors
process.on('uncaughtException', (err) => {
  logger.error('Uncaught Exception:', err)
})

process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Rejection at:', promise, 'reason:', reason)
})

async function start() {
  try {
    await connectDB()
    const httpServer = createServer(app)
    const io = new Server(httpServer, {
      cors: {
        origin: [
          FRONTEND_URL,
          'http://localhost:3000',
          'http://localhost:3001',
          'https://collegelauncher.in',
          'https://www.collegelauncher.in'
        ].filter(Boolean),
        methods: ['GET', 'POST'],
        credentials: true
      },
      transports: ['websocket', 'polling']
    })

    initSocket(io) // setup all socket events
    global.io = io // make available to services

    startAllJobs() // Start all background cron jobs
    startAutomationJobs() // Start lead automation jobs
    const { startCalendarCron } = require('./src/services/calendarCronService')
    startCalendarCron() // Start calendar reminders

    httpServer.listen(PORT, () => {
      logger.info('Server + WebSocket running on port ' + PORT + ' [' + process.env.NODE_ENV + ']')
    })

    process.on('SIGTERM', () => { httpServer.close(() => process.exit(0)) })
    process.on('SIGINT', () => { httpServer.close(() => process.exit(0)) })
  } catch (error) {
    logger.error('Server startup error:', error)
    process.exit(1)
  }
}

start()