import express from 'express';
import { getNodes, calculateRoute, compareAlgorithms, calculateOSMRoute } from '../controllers/routeController.js';

const router = express.Router();

router.get('/nodes', getNodes);
router.post('/calculate', calculateRoute);
router.post('/compare', compareAlgorithms);
router.post('/osm', calculateOSMRoute);

export default router;
