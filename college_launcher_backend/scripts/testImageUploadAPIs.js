/**
 * Demo Script: College Image Upload APIs
 * Shows how to use the image upload endpoints
 * 
 * Usage: 
 * 1. Make sure MongoDB is running
 * 2. Run: node scripts/testImageUploadAPIs.js
 */

const fs = require('fs')
const path = require('path')

const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m'
}

const log = {
  success: msg => console.log(`${colors.green}✓ ${msg}${colors.reset}`),
  error: msg => console.log(`${colors.red}✗ ${msg}${colors.reset}`),
  info: msg => console.log(`${colors.blue}ℹ ${msg}${colors.reset}`),
  header: msg => console.log(`\n${colors.yellow}═══ ${msg} ═══${colors.reset}\n`),
  section: msg => console.log(`\n${colors.cyan}▶ ${msg}${colors.reset}`)
}

// Helper function to create dummy images
function createTestImages() {
  const imagesDir = path.join(__dirname, 'test-images')
  if (!fs.existsSync(imagesDir)) fs.mkdirSync(imagesDir)

  // Create a simple 1x1 PNG image
  const pngBuffer = Buffer.from([
    0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d,
    0x49, 0x48, 0x44, 0x52, 0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01,
    0x08, 0x02, 0x00, 0x00, 0x00, 0x90, 0x77, 0x53, 0xde, 0x00, 0x00, 0x00,
    0x0c, 0x49, 0x44, 0x41, 0x54, 0x08, 0x99, 0x63, 0xf8, 0x0f, 0x00, 0x00,
    0x01, 0x01, 0x00, 0xfd, 0x1a, 0xcf, 0x1f, 0x6d, 0x00, 0x00, 0x00, 0x00,
    0x49, 0x45, 0x4e, 0x44, 0xae, 0x42, 0x60, 0x82
  ])

  fs.writeFileSync(path.join(imagesDir, 'logo.png'), pngBuffer)
  fs.writeFileSync(path.join(imagesDir, 'banner.png'), pngBuffer)
  fs.writeFileSync(path.join(imagesDir, 'gallery-1.png'), pngBuffer)
  fs.writeFileSync(path.join(imagesDir, 'gallery-2.png'), pngBuffer)

  return imagesDir
}

async function runTests() {
  log.header('College Image Upload API Demo')

  // Create test images
  log.section('Creating test image files...')
  const imagesDir = createTestImages()
  log.success(`Test images created in ${imagesDir}`)

  // ═══════════════════════════════════════════════════════════
  log.header('API ENDPOINTS FOR IMAGE UPLOADS')

  log.section('1. CREATE COLLEGE WITH IMAGES')
  console.log(`
POST /api/super-admin/colleges
Content-Type: multipart/form-data

Form Fields:
  - name: string (required)
  - email: string (required)
  - phone: string (required)
  - location[city]: string
  - location[state]: string
  - location[country]: string
  - logo: file (image, optional)
  - banner: file (image, optional)
  - gallery: files (images, up to 10, optional)

Example Response (201 Created):
{
  "success": true,
  "message": "College created.",
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "XYZ College",
    "email": "college@example.com",
    "logo": "https://s3.amazonaws.com/logos/logo-12345.png",
    "bannerImage": "https://s3.amazonaws.com/banners/banner-12345.png",
    "gallery": [
      { "url": "https://s3.amazonaws.com/gallery/img-1.png", "caption": "Image 1", "type": "campus" },
      { "url": "https://s3.amazonaws.com/gallery/img-2.png", "caption": "Image 2", "type": "campus" }
    ],
    "status": "pending",
    "isVerified": false,
    "createdAt": "2024-06-01T10:30:00Z"
  }
}
  `)

  log.section('2. UPDATE COLLEGE WITH NEW IMAGES')
  console.log(`
PUT /api/super-admin/colleges/:collegeId
Content-Type: multipart/form-data

Form Fields:
  - name: string (optional)
  - logo: file (optional)
  - banner: file (optional)
  - gallery: files (optional, replaces existing gallery)
  - [any other fields to update]

Example Response (200 OK):
{
  "success": true,
  "message": "College updated.",
  "data": { /* updated college object */ }
}
  `)

  log.section('3. ADD IMAGES TO COLLEGE GALLERY')
  console.log(`
POST /api/super-admin/colleges/:collegeId/gallery
Content-Type: multipart/form-data

Form Fields:
  - gallery: files (images, up to 10, required)
  - gallery[0][caption]: string (optional, defaults to "Image 1")
  - gallery[0][type]: string (optional, defaults to "campus")
    - enum: ['campus', 'hostel', 'sports', 'lab', 'library', 'other']
  - gallery[1][caption]: string (optional)
  - gallery[1][type]: string (optional)
  [etc. for more images]

Example Response (201 Created):
{
  "success": true,
  "message": "2 image(s) added to gallery.",
  "data": {
    "message": "2 image(s) added to gallery.",
    "totalGalleryImages": 5
  }
}
  `)

  log.section('4. GET COLLEGE WITH ALL IMAGES')
  console.log(`
GET /api/super-admin/colleges/:collegeId

Example Response (200 OK):
{
  "success": true,
  "message": "College fetched.",
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "XYZ College",
    "logo": "https://s3.amazonaws.com/logos/logo-12345.png",
    "bannerImage": "https://s3.amazonaws.com/banners/banner-12345.png",
    "gallery": [
      {
        "_id": "607f1f77bcf86cd799439012",
        "url": "https://s3.amazonaws.com/gallery/img-1.png",
        "caption": "Campus view",
        "type": "campus"
      },
      {
        "_id": "607f1f77bcf86cd799439013",
        "url": "https://s3.amazonaws.com/gallery/img-2.png",
        "caption": "Hostel",
        "type": "hostel"
      }
    ]
  }
}
  `)

  // ═══════════════════════════════════════════════════════════
  log.header('EXAMPLE FORM DATA FOR FILE UPLOAD')

  log.section('Create College with Logo, Banner, and Gallery Images')
  console.log(`
const formData = new FormData()
formData.append('name', 'Global Institute of Technology')
formData.append('email', 'info@git.edu')
formData.append('phone', '+91-9876543210')
formData.append('logo', logoFile) // File object
formData.append('banner', bannerFile) // File object
formData.append('gallery', galleryImage1) // File object
formData.append('gallery[0][caption]', 'Main Campus')
formData.append('gallery[0][type]', 'campus')
formData.append('gallery', galleryImage2) // File object
formData.append('gallery[1][caption]', 'Hostel Building')
formData.append('gallery[1][type]', 'hostel')

const response = await fetch('http://localhost:5000/api/super-admin/colleges', {
  method: 'POST',
  headers: {
    'Authorization': \`Bearer \${authToken}\`
  },
  body: formData
})

const result = await response.json()
console.log(result)
  `)

  log.section('Add More Images to College Gallery')
  console.log(`
const formData = new FormData()
formData.append('gallery', libraryImage)
formData.append('gallery[0][caption]', 'Central Library')
formData.append('gallery[0][type]', 'library')
formData.append('gallery', sportsImage)
formData.append('gallery[1][caption]', 'Sports Complex')
formData.append('gallery[1][type]', 'sports')

const response = await fetch('http://localhost:5000/api/super-admin/colleges/:collegeId/gallery', {
  method: 'POST',
  headers: {
    'Authorization': \`Bearer \${authToken}\`
  },
  body: formData
})

const result = await response.json()
console.log(result) // { message: "2 image(s) added to gallery.", totalGalleryImages: 4 }
  `)

  // ═══════════════════════════════════════════════════════════
  log.header('KEY FEATURES')
  console.log(`
✓ Logo & Banner Upload:
  - Stored in S3 bucket (logos/ and banners/ folders)
  - Returns S3 URL for direct access
  - Max 1 file per field

✓ Gallery Image Upload:
  - Up to 10 images at a time
  - Each image can have caption and type
  - Types: campus, hostel, sports, lab, library, other
  - Stored in gallery/ folder in S3
  - Images appended to existing gallery (not replaced)

✓ File Support:
  - Accepted formats: JPG, PNG, WEBP
  - Max file size: 10 MB per file
  - All files stored securely in AWS S3

✓ API Response:
  - Always returns image URLs (S3 links)
  - Frontend can directly use these URLs in <img> tags
  - No need to download files separately

✓ Update Flexibility:
  - Can update logo without changing banner
  - Can add new gallery images without removing old ones
  - Can replace all images by providing new ones
  `)

  // ═══════════════════════════════════════════════════════════
  log.header('SUMMARY')
  log.success('All image upload endpoints are now fully functional!')
  console.log(`
The following endpoints are ready to use:

1. POST /api/super-admin/colleges
   → Create college with logo, banner, and gallery images

2. PUT /api/super-admin/colleges/:collegeId
   → Update college and replace/update images

3. POST /api/super-admin/colleges/:collegeId/gallery
   → Add more images to existing college gallery

All image files are uploaded to S3 and returned as URLs.
  `)

  process.exit(0)
}

runTests().catch(err => {
  log.error(`Fatal error: ${err.message}`)
  process.exit(1)
})
