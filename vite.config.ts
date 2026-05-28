import path from 'path';
import { defineConfig, loadEnv, Plugin } from 'vite';
import react from '@vitejs/plugin-react';

// Custom plugin to handle image downloads with proper filenames
function localSaveImagePlugin(): Plugin {
  return {
    name: 'local-save-image',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (req.url === '/api/local-save-image' && req.method === 'POST') {
          console.log('Middleware hit: /api/local-save-image');
          let body = '';
          req.on('data', (chunk) => {
            body += chunk.toString();
          });
          req.on('end', () => {
            try {
              let image = '';
              let filename = '';

              // Try JSON first
              try {
                const json = JSON.parse(body);
                image = json.image;
                filename = json.filename;
              } catch {
                // Fallback to URL parameters (form submission)
                const params = new URLSearchParams(body);
                image = params.get('image') || '';
                filename = params.get('filename') || '';
              }

              if (!image) {
                console.error('No image data found in body');
                res.statusCode = 400;
                res.end('No image data');
                return;
              }

              const matches = image.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);

              if (!matches || matches.length !== 3) {
                console.error('Invalid base64 format');
                res.statusCode = 400;
                res.end('Invalid base64 data');
                return;
              }

              const type = matches[1];
              const buffer = Buffer.from(matches[2], 'base64');

              console.log(`Sending file: ${filename} (${type})`);
              res.setHeader('Content-Type', type);
              res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
              res.end(buffer);
            } catch (e) {
              console.error('Middleware Error:', e);
              res.statusCode = 500;
              res.end('Error processing image');
            }
          });
        } else {
          next();
        }
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  return {
    server: {
      port: 3000,
      host: '0.0.0.0',
    },
    plugins: [react(), localSaveImagePlugin()],
    define: {
      'process.env.API_KEY': JSON.stringify(env.GEMINI_API_KEY),
      'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY),
      'process.env.OPENAI_API_KEY': JSON.stringify(env.OPENAI_API_KEY)
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      }
    }
  };
});
