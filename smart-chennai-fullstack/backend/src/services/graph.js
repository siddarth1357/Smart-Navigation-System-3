class Graph {
    constructor() {
        this.nodes = new Map(); // Map of nodeId to node data
        this.adjacencyList = new Map(); // Map of nodeId to array of edges
    }

    addNode(node) {
        this.nodes.set(node.id, node);
        if (!this.adjacencyList.has(node.id)) {
            this.adjacencyList.set(node.id, []);
        }
    }

    addEdge(edge) {
        // Add edge from -> to
        if (!this.adjacencyList.has(edge.from)) {
            this.adjacencyList.set(edge.from, []);
        }
        this.adjacencyList.get(edge.from).push({
            to: edge.to,
            weight: edge.weight,
            road_name: edge.road_name || '',
            road_type: edge.road_type || '',
            flood_risk: edge.flood_risk || 0,
            accessible: edge.accessible ?? true,
            is_metro: edge.is_metro || false,
            ...edge
        });

        // Add reverse edge to -> from (undirected graph)
        if (!this.adjacencyList.has(edge.to)) {
            this.adjacencyList.set(edge.to, []);
        }
        this.adjacencyList.get(edge.to).push({
            to: edge.from,
            weight: edge.weight,
            road_name: edge.road_name || '',
            road_type: edge.road_type || '',
            flood_risk: edge.flood_risk || 0,
            accessible: edge.accessible ?? true,
            is_metro: edge.is_metro || false,
            ...edge
        });
    }

    getAllNodes() {
        return Array.from(this.nodes.values());
    }

    getNeighbors(nodeId) {
        return this.adjacencyList.get(nodeId) || [];
    }

    getNode(nodeId) {
        return this.nodes.get(nodeId);
    }
}

export default Graph;