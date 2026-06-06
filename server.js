const { PeerServer } = require('peer');
const express        = require('express');

const app  = express();
const PORT = process.env.PORT || 9000;

// ── Health check endpoint (required by Railway / Render) ─────
app.get('/', (req, res) => {
  res.send(`
    <html><body style="background:#0a0a1a;color:#FFD700;font-family:monospace;padding:2rem;">
      <h1>🎮 Smash Bros. Infinite — PeerJS Server</h1>
      <p style="color:#aaa;">Status: <span style="color:#44dd44;">ONLINE</span></p>
      <p style="color:#aaa;">Use this server URL in your game config.</p>
    </body></html>
  `);
});

app.get('/health', (req, res) => res.json({ status: 'ok', uptime: process.uptime() }));

// ── Start Express first, then attach PeerServer ──────────────
const server = app.listen(PORT, () => {
  console.log(`✅ HTTP server running on port ${PORT}`);
});

// ── PeerJS server (mounted at /peerjs) ───────────────────────
const peerServer = PeerServer({
  port: PORT,
  path: '/peerjs',
  server,                   // share the same HTTP server
  proxied: true,            // trust reverse proxy headers (Railway/Render use these)
  allow_discovery: false,   // don't expose peer list publicly
  corsOptions: {
    origin: '*',            // allow Neocities and any other domain
    methods: ['GET','POST'],
  },
  key: 'sbi',               // optional key — clients must match this
});

peerServer.on('connection', client => {
  console.log(`[+] Peer connected: ${client.getId()}`);
});

peerServer.on('disconnect', client => {
  console.log(`[-] Peer disconnected: ${client.getId()}`);
});

peerServer.on('error', err => {
  console.error('PeerServer error:', err);
});

console.log(`✅ PeerJS server mounted at /peerjs`);
