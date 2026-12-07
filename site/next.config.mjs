/**
 * The public website (Home, Services, Pricing, About, Contact) built with Next.js.
 * `output: 'export'` writes plain HTML files to site/out at build time. scripts/site-merge.mjs then copies them into
 * dist/ as home.html, services.html… next to the Vite app, so both hosts (Azure server.js and Hostinger .htaccess)
 * serve them as ready pages. Every other address (login, dashboard, moi links…) is still the Vite app.
 */
const nextConfig = {
  output: 'export',
  reactStrictMode: true,
  images: { unoptimized: true },
  // The translation files live in ../src/language/site and are shared with the Vite app.
  experimental: { externalDir: true },
  eslint: { ignoreDuringBuilds: true },
  poweredByHeader: false,
};

export default nextConfig;
