/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // Airtable sirve los logos y adjuntos desde estos dominios
    remotePatterns: [
      { protocol: "https", hostname: "dl.airtable.com" },
      { protocol: "https", hostname: "v5.airtableusercontent.com" },
    ],
  },
};

export default nextConfig;
