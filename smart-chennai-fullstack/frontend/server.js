import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createProxyMiddleware } from 'http-proxy-middleware';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Proxy API requests to the backend
let backendUrl = process.env.BACKEND_URL || 'http://localhost:5002';

// If only the hostname is provided by Render, add protocol and port
if (backendUrl && !backendUrl.startsWith('http')) {
    backendUrl = `http://${backendUrl}:10000`;
}

console.log(`🌐 Proxy initialized. Route: /api -> ${backendUrl}`);

app.use('/api', createProxyMiddleware({
    target: backendUrl,
    changeOrigin: true,
}));

// Serve static files from the React build folder
app.use(express.static(path.join(__dirname, 'build')));

app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'build', 'index.html'));
});

app.listen(PORT, () => {
    console.log(`Frontend server running on port ${PORT}`);
    console.log(`Proxying /api to ${backendUrl}`);
});
