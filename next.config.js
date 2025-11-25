/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  env: {
    GOOGLE_DRIVE_FOLDER_ID: process.env.GOOGLE_DRIVE_FOLDER_ID,
    AZURE_CONTAINER_NAME: process.env.AZURE_CONTAINER_NAME,
  },
}

module.exports = nextConfig

