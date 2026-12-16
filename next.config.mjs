const isDev = process.env.NODE_ENV !== 'production';
const supabase = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseWs = supabase.replace(/^https:/, 'wss:');

// Content-Security-Policy. Next.js needs inline scripts for its own bootstrapping, so 'unsafe-inline' stays for scripts
// (no nonces). Everything else is locked to this site and Supabase. Groq is only ever called from the server.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  `connect-src 'self' ${supabase} ${supabaseWs}${isDev ? ' ws://localhost:*' : ''}`.trim(),
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
  ...(isDev ? [] : ['upgrade-insecure-requests']),
].join('; ');

const securityHeaders = [
  { key: 'Content-Security-Policy', value: csp },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()' },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
];

// Next.js 15 drops a client component from its page when webpack happens to number the component's module 0
// (it tests `if (id)`), and the page then fails with "Could not find the module ... in the React Client Manifest".
// The numbers depend on the folder path, so it can happen on Vercel and not locally. Give module 0 another number.
const noModuleZero = {
  apply(compiler) {
    compiler.hooks.compilation.tap('NoModuleZero', (compilation) => {
      compilation.hooks.optimizeModuleIds.tap('NoModuleZero', (modules) => {
        const graph = compilation.chunkGraph;
        const taken = new Set(Array.from(modules, (m) => graph.getModuleId(m)));
        for (const m of modules) {
          if (graph.getModuleId(m) !== 0) continue;
          let id = 1;
          while (taken.has(id)) id += 1;
          graph.setModuleId(m, id);
          taken.add(id);
        }
      });
    });
  },
};

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  webpack: (config, { dev }) => {
    if (!dev) config.plugins.push(noModuleZero);
    return config;
  },
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }];
  },
};

export default nextConfig;
