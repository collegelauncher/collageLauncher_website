const cloudinary = require('cloudinary').v2
const { v4: uuidv4 } = require('uuid')
const path = require('path')
const logger = require('../config/logger')

// ─── Cloudinary config ────────────────────────────────────────────────────────
cloudinary.config({
  cloud_name:   process.env.CLOUDINARY_CLOUD_NAME,
  api_key:      process.env.CLOUDINARY_API_KEY,
  api_secret:   process.env.CLOUDINARY_API_SECRET,
  secure:       true,
})

const isConfigured = () =>
  !!(process.env.CLOUDINARY_CLOUD_NAME &&
     process.env.CLOUDINARY_API_KEY &&
     process.env.CLOUDINARY_API_SECRET)

// ─── Upload Service ───────────────────────────────────────────────────────────
class UploadService {

  // Upload buffer → Cloudinary → returns { url, key }
  async uploadFile(buffer, originalName, mimeType, folder = 'uploads') {
    if (!isConfigured()) {
      logger.warn('Cloudinary not configured — upload skipped for: ' + originalName)
      throw new Error('Image upload service not configured. Please set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET in environment variables.')
    }

    try {
      const ext  = path.extname(originalName).toLowerCase().replace('.', '') || 'jpg'
      const name = uuidv4()

      // Determine resource type
      const resourceType = mimeType.startsWith('image/') ? 'image' : 'raw'

      // For raw resources, append the file extension to public_id
      const publicId = resourceType === 'raw' ? `${name}.${ext}` : name

      // Upload via upload_stream (works with buffer)
      const result = await new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          {
            folder:         `college_launcher/${folder}`,
            public_id:      publicId,
            resource_type:  resourceType,
            // Auto-convert images to webp for better performance
            format:         resourceType === 'image' ? 'webp' : undefined,
            transformation: resourceType === 'image'
              ? [{ quality: 'auto', fetch_format: 'auto' }]
              : undefined,
          },
          (error, result) => {
            if (error) return reject(error)
            resolve(result)
          }
        )
        stream.end(buffer)
      })

      logger.info('File uploaded to Cloudinary: ' + result.public_id)

      return {
        url: result.secure_url,           // full https URL — store this in DB
        key: result.public_id,            // cloudinary public_id — for deletion
      }
    } catch (err) {
      logger.error('Cloudinary upload failed: ' + err.message)
      throw err
    }
  }

  // Delete file from Cloudinary by public_id (key)
  async deleteFile(key) {
    if (!isConfigured() || !key) return
    try {
      await cloudinary.uploader.destroy(key)
      logger.info('File deleted from Cloudinary: ' + key)
    } catch (err) {
      logger.error('Cloudinary delete failed: ' + err.message)
    }
  }

  // For signed URL compatibility (not needed for Cloudinary public images)
  async getSignedDownloadUrl(key, resourceType = 'image') {
    if (!isConfigured()) return null
    // If the key belongs to invoices/documents, or ends with .pdf, it is a raw resource
    let rType = (typeof resourceType === 'string') ? resourceType : 'image'
    if (key && (key.includes('/invoices') || key.includes('/documents') || key.endsWith('.pdf'))) {
      rType = 'raw'
    }
    return cloudinary.url(key, { secure: true, resource_type: rType })
  }
}

module.exports = new UploadService()