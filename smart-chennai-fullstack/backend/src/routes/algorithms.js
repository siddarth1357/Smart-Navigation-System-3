import express from 'express';
import AlgorithmService from '../services/algorithmService.js';

const router = express.Router();
const algorithmService = new AlgorithmService();

// Initialize the algorithm service
router.use(async (req, res, next) => {
    try {
        if (!algorithmService.graph.getAllNodes().length) {
            // Load map data (this would typically come from database)
            const mapData = await loadMapData();
            await algorithmService.initialize(mapData);
        }
        next();
    } catch (error) {
        console.error('Error initializing algorithm service:', error);
        res.status(500).json({ error: 'Failed to initialize algorithm service' });
    }
});

// Calculate route using specified algorithm
router.post('/calculate', async (req, res) => {
    try {
        const { start, end, algorithm = 'dijkstra', options = {} } = req.body;

        if (!start || !end) {
            return res.status(400).json({ error: 'Start and end coordinates are required' });
        }

        const result = await algorithmService.algorithms[algorithm](start, end, options);

        res.json(result);
    } catch (error) {
        console.error('Route calculation error:', error);
        res.status(500).json({ error: 'Failed to calculate route' });
    }
});

// Compare multiple algorithms
router.post('/compare', async (req, res) => {
    try {
        const { start, end, algorithms = ['dijkstra', 'aStar', 'bfs', 'mlOptimized'], options = {} } = req.body;

        if (!start || !end) {
            return res.status(400).json({ error: 'Start and end coordinates are required' });
        }

        const results = await algorithmService.compareAlgorithms(start, end, algorithms, options);

        res.json({
            start,
            end,
            algorithms: results,
            bestAlgorithm: results[0] // Fastest algorithm
        });
    } catch (error) {
        console.error('Algorithm comparison error:', error);
        res.status(500).json({ error: 'Failed to compare algorithms' });
    }
});

// Get algorithm information
router.get('/info', (req, res) => {
    const algorithms = [
        {
            name: 'dijkstra',
            description: 'Dijkstra\'s algorithm finds the shortest path between two nodes in a graph with non-negative edge weights.',
            complexity: 'O((V + E) log V)',
            useCase: 'Finding shortest path in weighted graphs',
            pros: ['Guaranteed optimal solution', 'Works with any non-negative weights'],
            cons: ['Can be slow for large graphs', 'Explores all possible paths']
        },
        {
            name: 'aStar',
            description: 'A* algorithm is an informed search algorithm that uses heuristics to find the shortest path more efficiently.',
            complexity: 'O(b^d) where b is branching factor and d is depth',
            useCase: 'Pathfinding with heuristic information',
            pros: ['More efficient than Dijkstra', 'Guaranteed optimal with admissible heuristic'],
            cons: ['Requires good heuristic function', 'Memory intensive']
        },
        {
            name: 'bfs',
            description: 'Breadth-First Search explores all nodes at the current depth before moving to the next level.',
            complexity: 'O(V + E)',
            useCase: 'Unweighted graphs, finding shortest path in terms of number of edges',
            pros: ['Simple to implement', 'Guaranteed optimal for unweighted graphs'],
            cons: ['Not suitable for weighted graphs', 'Can be memory intensive']
        },
        {
            name: 'mlOptimized',
            description: 'Machine Learning optimized algorithm that uses historical data and predictions to improve routing decisions.',
            complexity: 'O((V + E) log V) + ML prediction time',
            useCase: 'Dynamic routing with traffic, weather, and historical data',
            pros: ['Adapts to real-world conditions', 'Improves over time with more data'],
            cons: ['Requires training data', 'Prediction accuracy depends on data quality']
        }
    ];

    res.json({
        algorithms,
        total: algorithms.length,
        description: 'Available routing algorithms for smart navigation system'
    });
});

// Add training data for ML model
router.post('/train', async (req, res) => {
    try {
        const { routeId, features, actualTime } = req.body;

        if (!routeId || !features || actualTime === undefined) {
            return res.status(400).json({ error: 'routeId, features, and actualTime are required' });
        }

        algorithmService.addTrainingData(routeId, features, actualTime);

        res.json({
            message: 'Training data added successfully',
            routeId,
            features,
            actualTime
        });
    } catch (error) {
        console.error('Training data error:', error);
        res.status(500).json({ error: 'Failed to add training data' });
    }
});

// Get ML model accuracy
router.get('/accuracy/:routeId', (req, res) => {
    try {
        const { routeId } = req.params;
        const accuracy = algorithmService.getModelAccuracy(routeId);

        res.json({
            routeId,
            accuracy: accuracy,
            message: accuracy > 0 ? 'Model is trained and ready' : 'Model needs training'
        });
    } catch (error) {
        console.error('Accuracy check error:', error);
        res.status(500).json({ error: 'Failed to get model accuracy' });
    }
});

// Get all trained models
router.get('/models', (req, res) => {
    try {
        const models = algorithmService.getTrainedModels();

        res.json({
            models,
            total: models.length,
            message: 'List of trained ML models for route optimization'
        });
    } catch (error) {
        console.error('Models retrieval error:', error);
        res.status(500).json({ error: 'Failed to get trained models' });
    }
});

// Export models for persistence
router.get('/export', (req, res) => {
    try {
        const models = algorithmService.exportModels();

        res.json({
            models,
            total: models.length,
            timestamp: new Date().toISOString(),
            message: 'Exported ML models for persistence'
        });
    } catch (error) {
        console.error('Models export error:', error);
        res.status(500).json({ error: 'Failed to export models' });
    }
});

// Import models from persistence
router.post('/import', (req, res) => {
    try {
        const { models } = req.body;

        if (!Array.isArray(models)) {
            return res.status(400).json({ error: 'Models must be an array' });
        }

        algorithmService.importModels(models);

        res.json({
            message: 'Models imported successfully',
            count: models.length
        });
    } catch (error) {
        console.error('Models import error:', error);
        res.status(500).json({ error: 'Failed to import models' });
    }
});

// Health check endpoint
router.get('/health', (req, res) => {
    try {
        const graphSize = algorithmService.graph.size();
        const trainedModels = algorithmService.getTrainedModels();

        res.json({
            status: 'healthy',
            graph: {
                nodes: graphSize.nodes,
                edges: graphSize.edges
            },
            mlModels: {
                trained: trainedModels.length,
                models: trainedModels
            },
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        console.error('Health check error:', error);
        res.status(500).json({ error: 'Health check failed' });
    }
});

// Helper function to load map data (placeholder)
async function loadMapData() {
    // This would typically load from database or file
    // For now, return sample data
    return {
        nodes: [
            { id: 'A', lat: 13.0827, lon: 80.2707, type: 'intersection', name: 'Central Station' },
            { id: 'B', lat: 13.0607, lon: 80.2373, type: 'intersection', name: 'Airport' },
            { id: 'C', lat: 13.0407, lon: 80.2473, type: 'intersection', name: 'Marina Beach' },
            { id: 'D', lat: 13.0907, lon: 80.2573, type: 'intersection', name: 'IT Park' }
        ],
        edges: [
            { from: 'A', to: 'B', distance: 20, speedLimit: 40, roadType: 'highway' },
            { from: 'A', to: 'C', distance: 15, speedLimit: 30, roadType: 'primary' },
            { from: 'A', to: 'D', distance: 10, speedLimit: 50, roadType: 'highway' },
            { from: 'B', to: 'C', distance: 25, speedLimit: 35, roadType: 'secondary' },
            { from: 'B', to: 'D', distance: 18, speedLimit: 45, roadType: 'primary' },
            { from: 'C', to: 'D', distance: 12, speedLimit: 30, roadType: 'residential' }
        ]
    };
}

export default router;