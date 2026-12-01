import { defineConfig, loadEnv, Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

// Build targets (see src/App.tsx):
//   vite build --mode site   -> public website            (digixpertsinstitute.com)      -> dist-site
//   vite build --mode crm    -> student portal + admin    (crm.digixpertsinstitute.com)  -> dist-crm
//   vite / vite build        -> everything together (local development)
type Target = 'site' | 'crm' | '';

function targetPlugin(target: Target, env: Record<string, string>): Plugin {
  const siteName = env.VITE_SITE_NAME || 'Digixperts Institute';
  const siteTagline = env.VITE_SITE_TAGLINE || 'Practical, career-focused training';
  const siteUrl = (env.VITE_SITE_URL || 'https://digixpertsinstitute.com').replace(/\/$/, '');

  return {
    name: 'build-target',
    transformIndexHtml(html) {
      if (target === 'site') {
        const description = `${siteName}: ${siteTagline.toLowerCase()}. Explore our courses and send an enquiry.`;
        return html
          .replace(/<title>[\s\S]*?<\/title>/, `<title>${siteName} - ${siteTagline}</title>`)
          .replace(
            '</head>',
            `    <meta name="description" content="${description}" />
    <meta name="theme-color" content="#315FEA" />
    <link rel="canonical" href="${siteUrl}/" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="${siteName}" />
    <meta property="og:title" content="${siteName} - ${siteTagline}" />
    <meta property="og:description" content="${description}" />
    <meta property="og:url" content="${siteUrl}/" />
  </head>`
          );
      }
      if (target === 'crm') {
        return html
          .replace(/<title>[\s\S]*?<\/title>/, `<title>${siteName} - Sign in</title>`)
          .replace('</head>', '    <meta name="robots" content="noindex, nofollow" />\n  </head>');
      }
      return html;
    },
    generateBundle() {
      if (target === 'site') {
        this.emitFile({ type: 'asset', fileName: 'robots.txt', source: `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n` });
        const urls = ['/', '/courses', '/about', '/contact'].map((p) => `  <url><loc>${siteUrl}${p}</loc></url>`).join('\n');
        this.emitFile({
          type: 'asset',
          fileName: 'sitemap.xml',
          source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
        });
      }
      if (target === 'crm') {
        this.emitFile({ type: 'asset', fileName: 'robots.txt', source: 'User-agent: *\nDisallow: /\n' });
      }
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const target: Target = mode === 'site' || mode === 'crm' ? mode : '';
  const env = loadEnv(mode, process.cwd(), 'VITE_');

  return {
    plugins: [react(), targetPlugin(target, env)],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    define: {
      'import.meta.env.VITE_APP_MODE': JSON.stringify(target),
      // Production targets must never ship the one-click demo sign-in passwords, even if a developer's .env has them.
      ...(target
        ? {
            'import.meta.env.VITE_DEMO_PASSWORD': '""',
            'import.meta.env.VITE_DEMO_STUDENT_PASSWORD': '""',
          }
        : {}),
    },
    build: {
      outDir: target ? `dist-${target}` : 'dist',
    },
    server: {
      port: 5173,
      host: true,
    },
  };
});
