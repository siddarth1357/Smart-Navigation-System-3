import Graph from './graph.js';
import MLPredictor from './ml-predictor.js';

class AlgorithmService {
    constructor() {
        this.graph = new Graph();
        this.mlPredictor = new MLPredictor();
        this.algorithms = {
            'dijkstra': this.dijkstra.bind(this),
            'aStar': this.aStar.bind(this),
            'bfs': this.bfs.bind(this),
            'mlOptimized': this.mlOptimized.bind(this)
        };
    }

    // Initialize the service with map data
    async initialize(mapData) {
        // Build graph from map data
        this.buildGraph(mapData);

        // Initialize ML models for popular routes
        this.initializeMLModels();
    }

    // Build graph from map data
    buildGraph(mapData) {
        // Add nodes
        mapData.nodes.forEach(node => {
            this.graph.addNode(node.id, {
                latitude: node.lat,
                longitude: node.lon,
                type: node.type || 'intersection',
                name: node.name || `Node ${node.id}`
            });
        });

        // Add edges
        mapData.edges.forEach(edge => {
            const weight = this.calculateEdgeWeight(edge);
            this.graph.addEdge(edge.from, edge.to, weight, {
                distance: edge.distance,
                speedLimit: edge.speedLimit,
                roadType: edge.roadType,
                trafficFactor: edge.trafficFactor || 1.0,
                timeOfDay: edge.timeOfDay || 'day'
            });
        });
    }

    // Calculate edge weight based on multiple factors
    calculateEdgeWeight(edge) {
        const baseWeight = edge.distance;
        const trafficFactor = edge.trafficFactor || 1.0;
        const speedFactor = Math.max(0.1, 60 / (edge.speedLimit || 30));
        const roadFactor = this.getRoadFactor(edge.roadType);

        return baseWeight * trafficFactor * speedFactor * roadFactor;
    }

    // Get road type factor
    getRoadFactor(roadType) {
        const factors = {
            'highway': 0.5,
            'primary': 0.8,
            'secondary': 1.0,
            'residential': 1.5,
            'footway': 2.0,
            'construction': 5.0
        };
        return factors[roadType] || 1.0;
    }

    // Initialize ML models for popular routes
    initializeMLModels() {
        // Get popular routes from historical data
        const popularRoutes = this.getPopularRoutes();

        popularRoutes.forEach(route => {
            this.mlPredictor.initModel(route.id, 'linear');
        });
    }

    // Get popular routes (placeholder implementation)
    getPopularRoutes() {
        // This would typically come from database or historical data
        return [
            { id: 'route_1', start: 'A', end: 'B' },
            { id: 'route_2', start: 'B', end: 'C' },
            { id: 'route_3', start: 'A', end: 'C' }
        ];
    }

    // Dijkstra's algorithm implementation
    async dijkstra(start, end, options = {}) {
        const startTime = performance.now();

        const path = this.graph.findShortestPath(start, end);
        const routeId = `${start}_${end}`;

        if (path.length === 0) {
            return {
                algorithm: 'dijkstra',
                path: [],
                distance: 0,
                time: 0,
                timeMs: performance.now() - startTime,
                error: 'No path found'
            };
        }

        const routeData = this.calculateRouteData(path);

        return {
            algorithm: 'dijkstra',
            path,
            distance: routeData.distance,
            time: routeData.time,
            timeMs: performance.now() - startTime,
            edges: routeData.edges
        };
    }

    // A* algorithm implementation
    async aStar(start, end, options = {}) {
        const startTime = performance.now();

        // Use ML prediction as heuristic if available
        const heuristic = this.getHeuristicFunction(start, end);

        const path = this.aStarSearch(start, end, heuristic);

        if (path.length === 0) {
            return {
                algorithm: 'aStar',
                path: [],
                distance: 0,
                time: 0,
                timeMs: performance.now() - startTime,
                error: 'No path found'
            };
        }

        const routeData = this.calculateRouteData(path);

        return {
            algorithm: 'aStar',
            path,
            distance: routeData.distance,
            time: routeData.time,
            timeMs: performance.now() - startTime,
            edges: routeData.edges
        };
    }

    // A* search implementation
    aStarSearch(start, end, heuristic) {
        const openSet = new PriorityQueue();
        const cameFrom = {};
        const gScore = {};
        const fScore = {};

        // Initialize scores
        for (const node of this.graph.getAllNodes()) {
            gScore[node.id] = Infinity;
            fScore[node.id] = Infinity;
        }

        gScore[start] = 0;
        fScore[start] = heuristic(start, end);
        openSet.enqueue(start, fScore[start]);

        while (!openSet.isEmpty()) {
            const current = openSet.dequeue();

            if (current === end) {
                return this.reconstructPath(cameFrom, start, end);
            }

            const neighbors = this.graph.getNeighbors(current);
            for (const [neighbor, edgeData] of neighbors) {
                const tentativeGScore = gScore[current] + edgeData.weight;

                if (tentativeGScore < gScore[neighbor]) {
                    cameFrom[neighbor] = current;
                    gScore[neighbor] = tentativeGScore;
                    fScore[neighbor] = gScore[neighbor] + heuristic(neighbor, end);

                    if (!openSet.has(neighbor)) {
                        openSet.enqueue(neighbor, fScore[neighbor]);
                    }
                }
            }
        }

        return [];
    }

    // Get heuristic function
    getHeuristicFunction(start, end) {
        const routeId = `${start}_${end}`;

        // If we have ML prediction, use it as heuristic
        if (this.mlPredictor.models.has(routeId)) {
            return (node1, node2) => {
                const features = this.extractFeatures(node1, node2);
                return this.mlPredictor.predictTime(routeId, features);
            };
        }

        // Default heuristic: straight-line distance
        return (node1, node2) => {
            const node1Data = this.graph.getNode(node1);
            const node2Data = this.graph.getNode(node2);

            if (!node1Data || !node2Data) return 0;

            return this.haversineDistance(
                node1Data.latitude, node1Data.longitude,
                node2Data.latitude, node2Data.longitude
            );
        };
    }

    // BFS algorithm implementation
    async bfs(start, end, options = {}) {
        const startTime = performance.now();

        const queue = [[start]];
        const visited = new Set([start]);

        while (queue.length > 0) {
            const path = queue.shift();
            const node = path[path.length - 1];

            if (node === end) {
                const routeData = this.calculateRouteData(path);
                return {
                    algorithm: 'bfs',
                    path,
                    distance: routeData.distance,
                    time: routeData.time,
                    timeMs: performance.now() - startTime,
                    edges: routeData.edges
                };
            }

            const neighbors = this.graph.getNeighbors(node);
            for (const [neighbor] of neighbors) {
                if (!visited.has(neighbor)) {
                    visited.add(neighbor);
                    queue.push([...path, neighbor]);
                }
            }
        }

        return {
            algorithm: 'bfs',
            path: [],
            distance: 0,
            time: 0,
            timeMs: performance.now() - startTime,
            error: 'No path found'
        };
    }

    // ML-optimized algorithm
    async mlOptimized(start, end, options = {}) {
        const startTime = performance.now();
        const routeId = `${start}_${end}`;

        // Get ML prediction for time
        const features = this.extractFeatures(start, end);
        const predictedTime = this.mlPredictor.predictTime(routeId, features);

        // Use A* with ML-enhanced heuristic
        const path = this.aStarSearch(start, end, (n1, n2) => {
            const edgeData = this.graph.getEdge(n1, n2);
            return edgeData ? edgeData.weight * predictedTime : 1;
        });

        if (path.length === 0) {
            return {
                algorithm: 'mlOptimized',
                path: [],
                distance: 0,
                time: 0,
                timeMs: performance.now() - startTime,
                error: 'No path found'
            };
        }

        const routeData = this.calculateRouteData(path);

        return {
            algorithm: 'mlOptimized',
            path,
            distance: routeData.distance,
            time: routeData.time,
            timeMs: performance.now() - startTime,
            edges: routeData.edges,
            mlPrediction: predictedTime
        };
    }

    // Compare multiple algorithms
    async compareAlgorithms(start, end, algorithms = ['dijkstra', 'aStar', 'bfs', 'mlOptimized'], options = {}) {
        const results = [];

        for (const algorithm of algorithms) {
            try {
                const result = await this.algorithms[algorithm](start, end, options);
                results.push(result);
            } catch (error) {
                results.push({
                    algorithm,
                    error: error.message,
                    timeMs: 0,
                    distance: 0,
                    time: 0
                });
            }
        }

        // Sort by time
        results.sort((a, b) => (a.timeMs || Infinity) - (b.timeMs || Infinity));

        return results;
    }

    // Calculate route data from path
    calculateRouteData(path) {
        let distance = 0;
        let time = 0;
        const edges = [];

        for (let i = 0; i < path.length - 1; i++) {
            const edge = this.graph.getEdge(path[i], path[i + 1]);
            if (edge) {
                distance += edge.distance;
                time += edge.weight;
                edges.push({
                    from: path[i],
                    to: path[i + 1],
                    distance: edge.distance,
                    weight: edge.weight,
                    data: edge
                });
            }
        }

        return { distance, time, edges };
    }

    // Extract features for ML prediction
    extractFeatures(start, end) {
        const now = new Date();
        const node1Data = this.graph.getNode(start);
        const node2Data = this.graph.getNode(end);

        return {
            timeOfDay: now.getHours(),
            dayOfWeek: now.getDay(),
            weather: this.getCurrentWeather(), // Would integrate with weather service
            traffic: this.getCurrentTraffic(start, end), // Would integrate with traffic service
            distance: node1Data && node2Data ?
                this.haversineDistance(node1Data.latitude, node1Data.longitude, node2Data.latitude, node2Data.longitude) : 1,
            historical: this.getHistoricalTime(start, end)
        };
    }

    // Get current weather (placeholder)
    getCurrentWeather() {
        return Math.random(); // 0 to 1
    }

    // Get current traffic (placeholder)
    getCurrentTraffic(start, end) {
        return Math.random(); // 0 to 1
    }

    // Get historical time
    getHistoricalTime(start, end) {
        const routeId = `${start}_${end}`;
        const history = this.mlPredictor.getPredictionsHistory(routeId);
        if (history.length === 0) return 30; // Default 30 minutes

        const avgTime = history.reduce((sum, h) => sum + h.actual, 0) / history.length;
        return avgTime;
    }

    // Haversine distance calculation
    haversineDistance(lat1, lon1, lat2, lon2) {
        const R = 6371; // Earth's radius in km
        const dLat = this.deg2rad(lat2 - lat1);
        const dLon = this.deg2rad(lon2 - lon1);
        const a =
            Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(this.deg2rad(lat1)) * Math.cos(this.deg2rad(lat2)) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    }

    // Convert degrees to radians
    deg2rad(deg) {
        return deg * (Math.PI / 180);
    }

    // Reconstruct path from cameFrom map
    reconstructPath(cameFrom, start, end) {
        const path = [];
        let current = end;

        while (current !== null) {
            path.unshift(current);
            current = cameFrom[current];
        }

        return path[0] === start ? path : [];
    }

    // Add training data for ML model
    addTrainingData(routeId, features, actualTime) {
        this.mlPredictor.addTrainingData(routeId, features, actualTime);
    }

    // Get ML model accuracy
    getModelAccuracy(routeId) {
        return this.mlPredictor.getModelAccuracy(routeId);
    }

    // Get all trained models
    getTrainedModels() {
        return this.mlPredictor.getTrainedModels();
    }

    // Export models for persistence
    exportModels() {
        const models = [];
        for (const [routeId] of this.mlPredictor.models) {
            const model = this.mlPredictor.exportModel(routeId);
            if (model) models.push(model);
        }
        return models;
    }

    // Import models from persistence
    importModels(models) {
        models.forEach(model => {
            this.mlPredictor.importModel(model);
        });
    }
}

// Priority Queue implementation
class PriorityQueue {
    constructor() {
        this.values = [];
    }

    enqueue(val, priority) {
        this.values.push({ val, priority });
        this.sort();
    }

    dequeue() {
        return this.values.shift().val;
    }

    isEmpty() {
        return this.values.length === 0;
    }

    has(val) {
        return this.values.some(item => item.val === val);
    }

    sort() {
        this.values.sort((a, b) => a.priority - b.priority);
    }
}

export default AlgorithmService;