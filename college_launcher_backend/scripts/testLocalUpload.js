/**
 * Demo: Local File Upload (S3 Fallback)
 * 
 * This script demonstrates that when S3 is not available,
 * files are automatically saved to a local 'uploads' folder
 * and accessible via /uploads/:path URLs
 */

require('dotenv').config()
const uploadService = require('../src/shared-services/upload.service')
const fs = require('fs')
const path = require('path')

const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m'
}

const log = {
  success: msg => console.log(`${colors.green}✓ ${msg}${colors.reset}`),
  info: msg => console.log(`${colors.blue}ℹ ${msg}${colors.reset}`),
  header: msg => console.log(`\n${colors.yellow}═══ ${msg} ═══${colors.reset}\n`),
  section: msg => console.log(`\n${colors.cyan}▶ ${msg}${colors.reset}`)
}

async function testLocalUpload() {
  log.header('Local File Upload Test (S3 Fallback)')

  // Create a test image buffer (1x1 PNG)
  const pngBuffer = Buffer.from([
    0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d,
    0x49, 0x48, 0x44, 0x52, 0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01,
    0x08, 0x02, 0x00, 0x00, 0x00, 0x90, 0x77, 0x53, 0xde, 0x00, 0x00, 0x00,
    0x0c, 0x49, 0x44, 0x41, 0x54, 0x08, 0x99, 0x63, 0xf8, 0x0f, 0x00, 0x00,
    0x01, 0x01, 0x00, 0xfd, 0x1a, 0xcf, 0x1f, 0x6d, 0x00, 0x00, 0x00, 0x00,
    0x49, 0x45, 0x4e, 0x44, 0xae, 0x42, 0x60, 0x82
  ])

  try {
    log.section('Uploading logo.png (fallback to local storage)')
    const logoResult = await uploadService.uploadFile(pngBuffer, 'logo.png', 'image/png', 'logos')
    log.success(`Logo uploaded!`)
    log.info(`  URL: ${logoResult.url}`)
    log.info(`  Key: ${logoResult.key}`)

    log.section('Uploading banner.png (fallback to local storage)')
    const bannerResult = await uploadService.uploadFile(pngBuffer, 'banner.png', 'image/png', 'banners')
    log.success(`Banner uploaded!`)
    log.info(`  URL: ${bannerResult.url}`)
    log.info(`  Key: ${bannerResult.key}`)

    log.section('Uploading gallery image (fallback to local storage)')
    const galleryResult = await uploadService.uploadFile(pngBuffer, 'campus.png', 'image/png', 'gallery')
    log.success(`Gallery image uploaded!`)
    log.info(`  URL: ${galleryResult.url}`)
    log.info(`  Key: ${galleryResult.key}`)

    // Check if files actually exist locally
    log.section('Verifying local files exist')
    const uploadsDir = path.join(__dirname, '../uploads')
    
    if (fs.existsSync(uploadsDir)) {
      log.success(`Uploads directory exists: ${uploadsDir}`)
      
      const listFiles = (dir, prefix = '') => {
        const files = fs.readdirSync(dir, { withFileTypes: true })
        files.forEach(file => {
          const fullPath = path.join(dir, file.name)
          if (file.isDirectory()) {
            console.log(`  ${prefix}📁 ${file.name}/`)
            listFiles(fullPath, prefix + '  ')
          } else {
            const size = fs.statSync(fullPath).size
            console.log(`  ${prefix}📄 ${file.name} (${size} bytes)`)
          }
        })
      }
      
      console.log('\nDirectory structure:')
      listFiles(uploadsDir)
    } else {
      log.info('Uploads directory will be created on first upload')
    }

    log.header('Summary')
    console.log(`
✓ Local file uploads working!
✓ Files saved to: ./uploads/[folder]/[filename]
✓ Accessible via: http://localhost:5000/uploads/[folder]/[filename]

How it works:
1. When S3 credentials are not available
2. Files are automatically saved to local 'uploads' folder
3. Express serves them as static files via /uploads route
4. No need for AWS S3 during development!

Example URLs (for files uploaded above):
- Logo:    ${logoResult.url}
- Banner:  ${bannerResult.url}
- Gallery: ${galleryResult.url}

These URLs can be used directly in <img src="..."> tags!
    `)

  } catch (err) {
    console.error('Error:', err.message)
    process.exit(1)
  }
}

testLocalUpload().then(() => process.exit(0))
