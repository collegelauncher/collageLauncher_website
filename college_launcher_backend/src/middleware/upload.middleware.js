const multer = require('multer')
const path = require('path')
const { sendError } = require('../common/utils/response')
const uploadService = require('../shared-services/upload.service')

// Use memory storage — files go to S3, not disk
const storage = multer.memoryStorage()

const allowedMimes = [
  'image/jpeg', 'image/jpg', 'image/png', 'image/webp',
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
]

const fileFilter = (req, file, cb) => {
  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true)
  } else {
    cb(new Error('File type not allowed. Allowed: JPG, PNG, WEBP, PDF, DOC, DOCX'), false)
  }
}

const multerUpload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 } // 10 MB max
})

// Middleware factory — uploads to S3 then sets req.fileUrl
const createUploadMiddleware = (fieldName, folder) => {
  return [
    multerUpload.single(fieldName),
    async (req, res, next) => {
      if (!req.file) return next() // No file = optional upload
      try {
        const result = await uploadService.uploadFile(
          req.file.buffer,
          req.file.originalname,
          req.file.mimetype,
          folder
        )
        req.fileUrl = result.url
        req.fileKey = result.key
        next()
      } catch (err) {
        return sendError(res, 'File upload failed: ' + err.message, 500)
      }
    }
  ]
}

const createMultipleUploadMiddleware = (fieldName, maxCount, folder) => {
  return [
    multerUpload.array(fieldName, maxCount),
    async (req, res, next) => {
      if (!req.files || req.files.length === 0) return next()
      try {
        const uploads = await Promise.all(
          req.files.map(f => uploadService.uploadFile(f.buffer, f.originalname, f.mimetype, folder))
        )
        req.fileUrls = uploads.map(u => u.url)
        req.fileKeys = uploads.map(u => u.key)
        next()
      } catch (err) {
        return sendError(res, 'File upload failed: ' + err.message, 500)
      }
    }
  ]
}

const createFieldsUploadMiddleware = (fields) => {
  const multerFields = fields.map(f => ({ name: f.name, maxCount: f.maxCount || 1 }))
  return [
    multerUpload.fields(multerFields),
    async (req, res, next) => {
      if (!req.files || Object.keys(req.files).length === 0) return next()
      try {
        req.uploadedFiles = {}
        for (const field of fields) {
          const files = req.files[field.name] || []
          if (files.length === 0) continue
          const uploads = await Promise.all(
            files.map(f => uploadService.uploadFile(f.buffer, f.originalname, f.mimetype, field.folder))
          )
          req.uploadedFiles[field.name] = uploads.map(u => ({ url: u.url, key: u.key }))
        }
        next()
      } catch (err) {
        return sendError(res, 'File upload failed: ' + err.message, 500)
      }
    }
  ]
}

module.exports = {
  uploadAvatar:   createUploadMiddleware('avatar',    'avatars'),
  uploadDocument: createUploadMiddleware('document',  'documents'),
  uploadKYC:      createMultipleUploadMiddleware('documents', 5, 'kyc'),
  uploadLogo:     createUploadMiddleware('logo',      'logos'),
  uploadBanner:   createUploadMiddleware('banner',    'banners'),
  uploadContract: createUploadMiddleware('contract',  'contracts'),
  uploadFields:   createFieldsUploadMiddleware,
  multerSingle:   (field) => multerUpload.single(field),
  multerMultiple: (field, max) => multerUpload.array(field, max),
}
