const { sendError } = require('../common/utils/response')

const validate = (schema, target = 'body') => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req[target], { abortEarly: false })

    if (error) {
      const errors = error.details.map(d => ({
        field: d.path.join('.'),
        message: d.message
      }))
      return sendError(res, 'Validation failed.', 400, errors)
    }

    req[target] = value
    next()
  }
}

module.exports = { validate }
