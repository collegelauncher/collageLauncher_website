const required = [
  'NODE_ENV','PORT','MONGODB_URI',
  'JWT_SECRET','REFRESH_TOKEN_SECRET',
  'JWT_EXPIRES_IN','REFRESH_TOKEN_EXPIRES_IN'
]
required.forEach(key => {
  if (!process.env[key]) throw new Error(`Missing required env var: ${key}`)
})
module.exports = {
  NODE_ENV: process.env.NODE_ENV,
  PORT: process.env.PORT || 5000,
  MONGODB_URI: process.env.MONGODB_URI,
  JWT_SECRET: process.env.JWT_SECRET,
  REFRESH_TOKEN_SECRET: process.env.REFRESH_TOKEN_SECRET,
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN,
  REFRESH_TOKEN_EXPIRES_IN: process.env.REFRESH_TOKEN_EXPIRES_IN,
  FRONTEND_URL: process.env.FRONTEND_URL,
  LANDING_URL: (() => {
    let url = process.env.LANDING_URL || 'https://collegelauncher.in';
    if (url.includes('vercel.app') || url.includes('college-launcher-frontend')) {
      url = 'https://collegelauncher.in';
    }
    url = url.replace(/\/+$/, '').replace(/\/login$/, '');
    return url;
  })(),
  BASE_URL: process.env.BASE_URL,
  RAZORPAY_KEY_ID: process.env.RAZORPAY_KEY_ID,
  RAZORPAY_KEY_SECRET: process.env.RAZORPAY_KEY_SECRET,
  RAZORPAY_WEBHOOK_SECRET: process.env.RAZORPAY_WEBHOOK_SECRET,
  AWS_REGION: process.env.AWS_REGION,
  AWS_ACCESS_KEY_ID: process.env.AWS_ACCESS_KEY_ID,
  AWS_SECRET_ACCESS_KEY: process.env.AWS_SECRET_ACCESS_KEY,
  AWS_BUCKET_NAME: process.env.AWS_BUCKET_NAME,
  AWS_CLOUDFRONT_URL: process.env.AWS_CLOUDFRONT_URL,
  SMTP_HOST: process.env.SMTP_HOST,
  SMTP_PORT: process.env.SMTP_PORT,
  SMTP_USER: process.env.SMTP_USER,
  SMTP_PASS: process.env.SMTP_PASS,
  SUPER_ADMIN_EMAIL: process.env.SUPER_ADMIN_EMAIL,
  SUPER_ADMIN_PASSWORD: process.env.SUPER_ADMIN_PASSWORD,
  SUPER_ADMIN_NAME: process.env.SUPER_ADMIN_NAME,
  ZOHO_CLIENT_ID: process.env.ZOHO_CLIENT_ID || '',
  ZOHO_CLIENT_SECRET: process.env.ZOHO_CLIENT_SECRET || '',
  ZOHO_REDIRECT_URI: process.env.ZOHO_REDIRECT_URI || 'https://api.collegelauncher.in/api/zoho/callback',
  ZOHO_ACCOUNTS_URL: process.env.ZOHO_ACCOUNTS_URL || 'https://accounts.zoho.in',
  ZOHO_API_DOMAIN: process.env.ZOHO_API_DOMAIN || 'https://www.zohoapis.in',
  ZOHO_DATA_CENTER: process.env.ZOHO_DATA_CENTER || 'in'
}