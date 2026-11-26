const jwt = require('jsonwebtoken')
const { JWT_SECRET } = require('../config/env')
const logger = require('../config/logger')

// In-memory map: userId -> socketId (for targeted emit)
const userSocketMap = {}

function initSocket(io) {
  // JWT Auth middleware for socket connections
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token || socket.handshake.query?.token
      if (!token) return next(new Error('Authentication required'))
      const decoded = jwt.verify(token, JWT_SECRET)
      socket.userId = decoded.id
      socket.userRole = decoded.role
      next()
    } catch (err) {
      next(new Error('Invalid token'))
    }
  })

  io.on('connection', (socket) => {
    const userId = socket.userId
    userSocketMap[userId] = socket.id
    logger.info('Socket connected: ' + userId + ' [' + socket.userRole + ']')

    // Join role-based room (for broadcast by role)
    socket.join('role:' + socket.userRole)
    // Join user-specific room
    socket.join('user:' + userId)

    socket.on('disconnect', () => {
      delete userSocketMap[userId]
      logger.info('Socket disconnected: ' + userId)
    })

    // Client can mark notification as read via socket
    socket.on('notification:read', async (notificationId) => {
      try {
        const Notification = require('../database/models/Notification')
        await Notification.findOneAndUpdate(
          { _id: notificationId, userId },
          { isRead: true, readAt: new Date() }
        )
        socket.emit('notification:read:ack', { notificationId, success: true })
      } catch (err) {
        socket.emit('error', { message: 'Could not mark as read' })
      }
    })

    socket.on('join-dashboard', (userId) => {
      socket.join(`dashboard-${userId}`)
      logger.info(`User ${userId} joined dashboard room`)
    })

    socket.on('leave-dashboard', (userId) => {
      socket.leave(`dashboard-${userId}`)
      logger.info(`User ${userId} left dashboard room`)
    })

    // Ping/pong for connection health check
    socket.on('ping', () => socket.emit('pong', { timestamp: Date.now() }))
  })
}

// Helper: emit to specific user
function emitToUser(userId, event, data) {
  if (global.io) {
    global.io.to('user:' + userId.toString()).emit(event, data)
  }
}

// Helper: emit to all users of a role
function emitToRole(role, event, data) {
  if (global.io) {
    global.io.to('role:' + role).emit(event, data)
  }
}

// Helper: emit to all connected users
function emitToAll(event, data) {
  if (global.io) {
    global.io.emit(event, data)
  }
}

const emitDashboardUpdate = (userId, event, data) => {
  if (global.io) {
    global.io.to(`dashboard-${userId}`).emit(event, data)
  }
}

const emitGlobalDashboardUpdate = (event, data) => {
  if (global.io) {
    global.io.emit('dashboard-update', { event, data })
  }
}

module.exports = { initSocket, emitToUser, emitToRole, emitToAll, userSocketMap, emitDashboardUpdate, emitGlobalDashboardUpdate }
