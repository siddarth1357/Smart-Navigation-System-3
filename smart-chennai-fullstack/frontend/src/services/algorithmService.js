class AlgorithmService {
    // Dijkstra's algorithm implementation
    static async dijkstra(graph, start, end) {
        const startTime = performance.now();

        const distances = {};
        const previous = {};
        const visited = new Set();
        const queue = new PriorityQueue();

        // Initialize distances
        Object.keys(graph).forEach(node => {
            distances[node] = Infinity;
            previous[node] = null;
        });
        distances[start] = 0;

        queue.enqueue(start, 0);

        while (!queue.isEmpty()) {
            const current = queue.dequeue();

            if (current === end) {
                break;
            }

            if (visited.has(current)) {
                continue;
            }

            visited.add(current);

            // Process neighbors
            if (graph[current]) {
                Object.keys(graph[current]).forEach(neighbor => {
                    if (!visited.has(neighbor)) {
                        const distance = distances[current] + graph[current][neighbor];

                        if (distance < distances[neighbor]) {
                            distances[neighbor] = distance;
                            previous[neighbor] = current;
                            queue.enqueue(neighbor, distance);
                        }
                    }
                });
            }
        }

        const path = this.reconstructPath(previous, start, end);
        const endTime = performance.now();

        return {
            path,
            distance: distances[end],
            time: endTime - startTime,
            algorithm: 'Dijkstra'
        };
    }

    // A* algorithm implementation
    static async aStar(graph, start, end, heuristic) {
        const startTime = performance.now();

        const openSet = new PriorityQueue();
        const cameFrom = {};
        const gScore = {};
        const fScore = {};

        // Initialize scores
        Object.keys(graph).forEach(node => {
            gScore[node] = Infinity;
            fScore[node] = Infinity;
        });

        gScore[start] = 0;
        fScore[start] = heuristic(start, end);
        openSet.enqueue(start, fScore[start]);

        while (!openSet.isEmpty()) {
            const current = openSet.dequeue();

            if (current === end) {
                const path = this.reconstructPath(cameFrom, start, end);
                const endTime = performance.now();

                return {
                    path,
                    distance: gScore[end],
                    time: endTime - startTime,
                    algorithm: 'A*'
                };
            }

            // Process neighbors
            if (graph[current]) {
                Object.keys(graph[current]).forEach(neighbor => {
                    const tentativeGScore = gScore[current] + graph[current][neighbor];

                    if (tentativeGScore < gScore[neighbor]) {
                        cameFrom[neighbor] = current;
                        gScore[neighbor] = tentativeGScore;
                        fScore[neighbor] = gScore[neighbor] + heuristic(neighbor, end);

                        if (!openSet.has(neighbor)) {
                            openSet.enqueue(neighbor, fScore[neighbor]);
                        }
                    }
                });
            }
        }

        const endTime = performance.now();
        return {
            path: [],
            distance: Infinity,
            time: endTime - startTime,
            algorithm: 'A*',
            error: 'No path found'
        };
    }

    // BFS algorithm implementation
    static async bfs(graph, start, end) {
        const startTime = performance.now();

        const queue = [start];
        const visited = new Set([start]);
        const previous = { [start]: null };

        while (queue.length > 0) {
            const current = queue.shift();

            if (current === end) {
                break;
            }

            // Process neighbors
            if (graph[current]) {
                Object.keys(graph[current]).forEach(neighbor => {
                    if (!visited.has(neighbor)) {
                        visited.add(neighbor);
                        previous[neighbor] = current;
                        queue.push(neighbor);
                    }
                });
            }
        }

        const path = this.reconstructPath(previous, start, end);
        const endTime = performance.now();

        return {
            path,
            distance: path.length - 1, // Number of edges
            time: endTime - startTime,
            algorithm: 'BFS'
        };
    }

    // Helper function to reconstruct path
    static reconstructPath(previous, start, end) {
        const path = [];
        let current = end;

        while (current !== null) {
            path.unshift(current);
            current = previous[current];
        }

        return path[0] === start ? path : [];
    }

    // Heuristic function for A* (Euclidean distance)
    static euclideanHeuristic(node1, node2) {
        const [x1, y1] = node1.split(',').map(Number);
        const [x2, y2] = node2.split(',').map(Number);

        return Math.sqrt(Math.pow(x2 - x1, 2) + Math.pow(y2 - y1, 2));
    }

    // Compare multiple algorithms
    static async compareAlgorithms(graph, start, end, algorithms = ['dijkstra', 'aStar', 'bfs']) {
        const results = [];

        for (const algorithm of algorithms) {
            try {
                let result;

                switch (algorithm) {
                    case 'dijkstra':
                        result = await this.dijkstra(graph, start, end);
                        break;
                    case 'aStar':
                        result = await this.aStar(graph, start, end, this.euclideanHeuristic);
                        break;
                    case 'bfs':
                        result = await this.bfs(graph, start, end);
                        break;
                    default:
                        throw new Error(`Unknown algorithm: ${algorithm}`);
                }

                results.push(result);
            } catch (error) {
                results.push({
                    algorithm,
                    error: error.message,
                    time: 0,
                    distance: Infinity
                });
            }
        }

        return results;
    }
}

// Priority Queue implementation for Dijkstra and A*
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

export const algorithmService = new AlgorithmService();
export default AlgorithmService;