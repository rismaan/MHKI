import 'dotenv/config';
import express from 'express';
import path from 'path';
import {fileURLToPath} from 'url';
import {createServer as createViteServer} from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;

  app.use(express.json({limit: '10mb'}));

  app.get('/api/whatsapp-status', (_req, res) => {
    const configured = Boolean(
      process.env.WHATSAPP_GATEWAY_URL && process.env.WHATSAPP_GATEWAY_TOKEN,
    );
    res.json({configured});
  });

  app.post('/api/send-whatsapp', async (req, res) => {
    const gatewayUrl = process.env.WHATSAPP_GATEWAY_URL?.trim();
    const gatewayToken = process.env.WHATSAPP_GATEWAY_TOKEN?.trim();

    if (!gatewayUrl || !gatewayToken) {
      res.status(503).json({
        ok: false,
        configured: false,
        error: 'WhatsApp Gateway belum dikonfigurasi di Secrets server.',
      });
      return;
    }

    const {phone, caption, imageBase64, fileName} = req.body as {
      phone?: string;
      caption?: string;
      imageBase64?: string;
      fileName?: string;
    };

    if (!phone || !imageBase64) {
      res.status(400).json({
        ok: false,
        error: 'Nomor WhatsApp dan gambar kartu wajib diisi.',
      });
      return;
    }

    let cleanPhone = String(phone).replace(/\D/g, '');
    if (cleanPhone.startsWith('0')) {
      cleanPhone = `62${cleanPhone.slice(1)}`;
    }
    if (cleanPhone.length < 9) {
      res.status(400).json({ok: false, error: 'Nomor WhatsApp tidak valid.'});
      return;
    }

    try {
      const response = await fetch(gatewayUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: gatewayToken,
        },
        body: JSON.stringify({
          target: cleanPhone,
          phone: cleanPhone,
          message: caption || '',
          caption: caption || '',
          image: imageBase64,
          filename: fileName || 'Kartu-Muswil-MHKI.png',
        }),
      });

      if (!response.ok) {
        const text = await response.text();
        res.status(502).json({
          ok: false,
          error: `Gateway merespons ${response.status}: ${text.slice(0, 160)}`,
        });
        return;
      }

      res.json({ok: true});
    } catch (error) {
      res.status(500).json({
        ok: false,
        error: error instanceof Error ? error.message : 'Gagal menghubungi WhatsApp Gateway.',
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
