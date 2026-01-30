import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import routeRoutes from './routes/routeRoutes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5002;

app.use(cors());
app.use(express.json());

app.use('/api/routes', routeRoutes);

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'Smart Chennai Backend' });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
