const { sendError } = require('../common/utils/response')

const authorize = (...roles) => {
  const allowed = roles.flat()

  return (req, res, next) => {
    if (!req.user) {
      return sendError(res, 'Authentication required.', 401)
    }
    if (!allowed.includes(req.user.role)) {
      return sendError(
        res,
        'Access denied. Required role: ' + allowed.join(' or '),
        403
      )
    }
    next()
  }
}

module.exports = { authorize }
