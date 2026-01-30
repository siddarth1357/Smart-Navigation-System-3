class MinPriorityQueue {
    constructor() {
        this.queue = [];
    }
    enqueue(element, priority) {
        this.queue.push({ element, priority });
        this.queue.sort((a, b) => a.priority - b.priority);
    }
    dequeue() { return this.queue.shift(); }
    isEmpty() { return this.queue.length === 0; }
}

export function bfs(graph, startId, endId) {
    const queue = [{ node: startId, path: [startId], segments: 0 }];
    const visited = new Set([startId]);
    let bestPath = null;
    let minSegments = Infinity;

    while (queue.length > 0) {
        const { node, path, segments } = queue.shift();
        if (node === endId) {
            if (segments < minSegments) {
                minSegments = segments;
                bestPath = path;
            }
            continue;
        }
        const neighbors = graph.getNeighbors(node);

        // STRONG BFS BIAS: Prefer nodes that are NOT scenic/coastal
        const sortedNeighbors = [...neighbors].sort((a, b) => {
            const aRoadName = a.road_name || '';
            const bRoadName = b.road_name || '';
            const aIsScenic = aRoadName.includes('SCENIC') || aRoadName.includes('COASTAL') || aRoadName.includes('PARK');
            const bIsScenic = bRoadName.includes('SCENIC') || bRoadName.includes('COASTAL') || bRoadName.includes('PARK');
            const aIsMain = aRoadName.includes('MAIN') || aRoadName.includes('DIRECT') || aRoadName.includes('CENTRAL');
            const bIsMain = bRoadName.includes('MAIN') || bRoadName.includes('DIRECT') || bRoadName.includes('CENTRAL');
            if (aIsScenic && !bIsScenic) return 1;
            if (!aIsScenic && bIsScenic) return -1;
            if (aIsMain && !bIsMain) return -1;
            if (!aIsMain && bIsMain) return 1;
            return 0;
        });

        for (const neighbor of sortedNeighbors) {
            if (!visited.has(neighbor.to)) {
                visited.add(neighbor.to);
                queue.push({ node: neighbor.to, path: [...path, neighbor.to], segments: segments + 1 });
            }
        }
    }
    return bestPath || [];
}

export function dfs(graph, startId, endId) {
    const stack = [{ node: startId, path: [startId], scenicScore: 0 }];
    let bestPath = null;
    let maxScenicScore = -1;
    let maxLength = 0;

    while (stack.length > 0) {
        const { node, path, scenicScore } = stack.pop();
        if (node === endId) {
            const currentScenicScore = scenicScore + (path.length * 0.1);
            if (currentScenicScore > maxScenicScore || (currentScenicScore === maxScenicScore && path.length > maxLength)) {
                maxScenicScore = currentScenicScore;
                maxLength = path.length;
                bestPath = path;
            }
            continue;
        }
        const neighbors = graph.getNeighbors(node);

        // STRONG DFS BIAS: STRONGLY prefer scenic routes
        const sortedNeighbors = [...neighbors].sort((a, b) => {
            const aName = a.road_name || '';
            const bName = b.road_name || '';
            const aIsScenic = aName.includes('SCENIC') || aName.includes('COASTAL') || aName.includes('PARK');
            const bIsScenic = bName.includes('SCENIC') || bName.includes('COASTAL') || bName.includes('PARK');
            const aIsMain = aName.includes('MAIN') || aName.includes('DIRECT') || aName.includes('HIGHWAY');
            const bIsMain = bName.includes('MAIN') || bName.includes('DIRECT') || bName.includes('HIGHWAY');
            if (aIsScenic && !bIsScenic) return -1;
            if (!aIsScenic && bIsScenic) return 1;
            if (aIsMain && !bIsMain) return 1;
            if (!aIsMain && bIsMain) return -1;
            return (bName.length || 0) - (aName.length || 0);
        });

        for (const neighbor of sortedNeighbors.reverse()) {
            if (!path.includes(neighbor.to)) {
                let newScore = scenicScore;
                if (neighbor.road_name?.includes('SCENIC') || neighbor.road_name?.includes('COASTAL')) newScore += 10;
                if (neighbor.road_name?.includes('PARK') || neighbor.road_name?.includes('GARDEN')) newScore += 5;
                stack.push({ node: neighbor.to, path: [...path, neighbor.to], scenicScore: newScore });
            }
        }
    }
    return bestPath || [];
}

export function dijkstra(graph, startId, endId, accessibility = true) {
    const distances = {};
    const previous = {};
    const pq = new MinPriorityQueue();
    const nodes = graph.getAllNodes();

    nodes.forEach(node => {
        distances[node.id] = Infinity;
        previous[node.id] = null;
    });

    distances[startId] = 0;
    pq.enqueue(startId, 0);

    while (!pq.isEmpty()) {
        const { element: currentId, priority: currentDist } = pq.dequeue();
        if (currentId === endId) break;
        if (currentDist > distances[currentId]) continue;

        const neighbors = graph.getNeighbors(currentId);
        for (const neighbor of neighbors) {
            if (accessibility && neighbor.accessible === false) continue;
            const alt = distances[currentId] + neighbor.weight;
            if (alt < distances[neighbor.to]) {
                distances[neighbor.to] = alt;
                previous[neighbor.to] = currentId;
                pq.enqueue(neighbor.to, alt);
            }
        }
    }

    const path = [];
    let curr = endId;
    while (curr) {
        path.unshift(curr);
        curr = previous[curr];
    }
    return path[0] === startId ? path : [];
}

export function smartDijkstra(graph, startId, endId, preferences) {
    const distances = {};
    const previous = {};
    const pq = new MinPriorityQueue();
    const nodes = graph.getAllNodes();

    nodes.forEach(node => {
        distances[node.id] = Infinity;
        previous[node.id] = null;
    });

    distances[startId] = 0;
    pq.enqueue(startId, 0);

    let insights = {
        trafficAvoided: 0,
        scenicRoutesChosen: 0,
        quickRoutesUsed: 0
    };

    while (!pq.isEmpty()) {
        const { element: currentId, priority: currentDist } = pq.dequeue();
        if (currentId === endId) break;
        if (currentDist > distances[currentId]) continue;

        const neighbors = graph.getNeighbors(currentId);
        for (const neighbor of neighbors) {
            let weight = neighbor.weight;

            // STRONG AI BIASES (MATCHING V23)
            if (preferences.avoidTraffic) {
                if (neighbor.road_name?.includes('CENTRAL') || neighbor.road_name?.includes('BUSY') ||
                    neighbor.road_name?.includes('MARKET') || neighbor.road_name?.includes('COMMERCIAL')) {
                    weight *= 3.0;
                    insights.trafficAvoided++;
                } else if (neighbor.road_name?.includes('EXPRESS') || neighbor.road_name?.includes('BYPASS')) {
                    weight *= 0.4;
                    insights.quickRoutesUsed++;
                }
            }

            if (preferences.preferScenic) {
                if (neighbor.road_name?.includes('SCENIC') || neighbor.road_name?.includes('COASTAL')) {
                    weight *= 0.3;
                    insights.scenicRoutesChosen++;
                } else if (neighbor.road_name?.includes('PARK') || neighbor.road_name?.includes('GARDEN')) {
                    weight *= 0.6;
                    insights.scenicRoutesChosen++;
                }
            }

            if (!preferences.preferScenic && neighbor.weight > 15) {
                weight *= 1.2;
            }

            const alt = distances[currentId] + weight;
            if (alt < distances[neighbor.to]) {
                distances[neighbor.to] = alt;
                previous[neighbor.to] = currentId;
                pq.enqueue(neighbor.to, alt);
            }
        }
    }

    const path = [];
    let curr = endId;
    while (curr) {
        path.unshift(curr);
        curr = previous[curr];
    }

    if (path[0] !== startId) return { path: [], distance: Infinity, insights };

    return {
        path,
        distance: distances[endId],
        insights
    };
}
