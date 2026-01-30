import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createProxyMiddleware } from 'http-proxy-middleware';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Proxy API requests to the backend on port 5002
const backendUrl = process.env.BACKEND_URL
    ? (process.env.BACKEND_URL.startsWith('http') ? process.env.BACKEND_URL : `http://${process.env.BACKEND_URL}:10000`)
    : 'http://localhost:5002';  // Using port 5002 to match your batch file

console.log(`📡 System: Proxying /api to -> ${backendUrl}`);

app.use('/api', createProxyMiddleware({
    target: backendUrl,
    changeOrigin: true,
    logLevel: 'debug',
    onError: (err, req, res) => {
        console.error('❌ Proxy Error:', err);
        res.status(500).send('Proxy to backend failed. Backend might be sleeping.');
    }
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