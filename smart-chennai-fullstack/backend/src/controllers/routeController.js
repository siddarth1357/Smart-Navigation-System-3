import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import axios from 'axios';
import Graph from '../services/graph.js';
import { bfs, dfs, dijkstra, smartDijkstra } from '../services/algorithms.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dataPath = path.join(__dirname, '../../data/data.geojson');
const rawData = JSON.parse(fs.readFileSync(dataPath, 'utf8'));

const graph = new Graph();
rawData.nodes.forEach(node => graph.addNode(node));
rawData.edges.forEach(edge => graph.addEdge(edge));

export const getNodes = (req, res) => {
    res.json(graph.getAllNodes());
};

// Local Graph Calculation
export const calculateRoute = (req, res) => {
    const { startId, endId, algorithm, preferences = {} } = req.body;

    console.log(`🚀 API Route Request: ${startId} -> ${endId} using ${algorithm}`);

    if (!startId || !endId || !algorithm) {
        return res.status(400).json({ error: 'Missing required parameters' });
    }

    let result;
    try {
        switch (algorithm) {
            case 'bfs':
                result = { path: bfs(graph, startId, endId) };
                break;
            case 'dfs':
                result = { path: dfs(graph, startId, endId) };
                break;
            case 'dijkstra':
                result = { path: dijkstra(graph, startId, endId) };
                break;
            case 'smart':
                result = smartDijkstra(graph, startId, endId, preferences);
                break;
            default:
                return res.status(400).json({ error: 'Invalid algorithm' });
        }

        if (!result.path || result.path.length === 0) {
            console.log(`❌ No route found for ${algorithm}`);
            return res.json({ error: 'No route found in graph' });
        }

        const pathWithDetails = result.path.map(id => graph.getNode(id));
        const distance = result.distance || calculatePathDistance(result.path);

        console.log(`✅ ${algorithm} SUCCESS: ${distance.toFixed(2)} km`);

        res.json({
            algorithm,
            path: pathWithDetails,
            distance: distance,
            insights: result.insights || {}
        });
    } catch (err) {
        console.error('Calculation Error:', err);
        res.status(500).json({ error: 'Internal calculation error' });
    }
};

// Compare All Algorithms
export const compareAlgorithms = (req, res) => {
    const { startId, endId, preferences = {} } = req.body;

    console.log(`🔄 Comparing All: ${startId} -> ${endId}`);

    if (!startId || !endId) {
        return res.status(400).json({ error: 'Missing start or end' });
    }

    try {
        const results = {
            bfs: { path: bfs(graph, startId, endId) },
            dfs: { path: dfs(graph, startId, endId) },
            dijkstra: { path: dijkstra(graph, startId, endId) },
            smart: smartDijkstra(graph, startId, endId, preferences)
        };

        const processed = {};
        Object.keys(results).forEach(key => {
            const res = results[key];
            if (res.path && res.path.length > 0) {
                processed[key] = {
                    path: res.path.map(id => graph.getNode(id)),
                    distance: res.distance || calculatePathDistance(res.path),
                    insights: res.insights || {}
                };
            }
        });

        console.log('✅ Comparison Complete');
        res.json(processed);
    } catch (err) {
        console.error('Comparison Error:', err);
        res.status(500).json({ error: 'Internal comparison error' });
    }
};

// OSM Routing (v23 style)
export const calculateOSMRoute = async (req, res) => {
    const { startCoords, endCoords, algorithm, preferences = {} } = req.body;

    console.log(`🌍 OSM Request: ${JSON.stringify(startCoords)} -> ${JSON.stringify(endCoords)} (${algorithm})`);

    if (!startCoords || !endCoords || !algorithm) {
        return res.status(400).json({ error: 'Missing parameters' });
    }

    try {
        const waypoints = getAlgorithmWaypoints(startCoords, endCoords, algorithm, preferences);

        let coordString = `${startCoords.lng},${startCoords.lat}`;
        waypoints.forEach(wp => {
            if (wp.lng && wp.lat) coordString += `;${wp.lng},${wp.lat}`;
        });
        coordString += `;${endCoords.lng},${endCoords.lat}`;

        // OSRM URL
        let url = `https://router.project-osrm.org/route/v1/driving/${coordString}?overview=full&geometries=geojson&steps=true`;

        if (algorithm === 'dfs' || (algorithm === 'smart' && preferences.preferScenic)) {
            url += '&alternatives=3';
        }

        console.log(`🛣️ Calling OSRM: ${url}`);

        const response = await axios.get(url, { timeout: 10000 });
        const data = response.data;

        if (!data.routes || data.routes.length === 0) {
            console.warn('⚠️ No OSRM routes. Trying direct...');
            const fallbackUrl = `https://router.project-osrm.org/route/v1/driving/${startCoords.lng},${startCoords.lat};${endCoords.lng},${endCoords.lat}?overview=full&geometries=geojson`;
            const fallbackRes = await axios.get(fallbackUrl);
            if (!fallbackRes.data.routes || fallbackRes.data.routes.length === 0) {
                return res.status(404).json({ error: 'No OSM route found' });
            }
            data.routes = fallbackRes.data.routes;
        }

        // Selection Logic
        let routeIndex = 0;
        if (algorithm === 'dfs' && data.routes.length > 1) {
            routeIndex = data.routes.length - 1; // Longest
        } else if (algorithm === 'dijkstra' && data.routes.length > 1) {
            routeIndex = data.routes.reduce((min, r, idx) => r.distance < data.routes[min].distance ? idx : min, 0);
        } else if (algorithm === 'smart' && data.routes.length > 1 && preferences.avoidTraffic) {
            routeIndex = data.routes.reduce((min, r, idx) => (r.legs[0]?.steps?.length || 0) < (data.routes[min].legs[0]?.steps?.length || 0) ? idx : min, 0);
        }

        console.log(`✅ OSM Success! Route ${routeIndex} chosen.`);

        res.json({
            algorithm,
            route: data.routes[routeIndex],
            waypoints,
            distance: data.routes[routeIndex].distance / 1000
        });

    } catch (error) {
        console.error('OSM Route error:', error.message);
        res.status(500).json({ error: 'Failed to fetch OSRM route: ' + error.message });
    }
};

// Helpers
function calculatePathDistance(path) {
    let dist = 0;
    for (let i = 0; i < path.length - 1; i++) {
        const neighbors = graph.getNeighbors(path[i]);
        const edge = neighbors.find(n => n.to === path[i + 1]);
        if (edge) dist += edge.weight;
        else dist += 0.5; // Fallback for disconnected nodes in small data
    }
    return dist;
}

function getAlgorithmWaypoints(start, end, algorithm, preferences) {
    const midLat = (start.lat + end.lat) / 2;
    const midLng = (start.lng + end.lng) / 2;

    if (algorithm === 'dfs') {
        return [
            { lat: midLat + 0.005, lng: midLng - 0.005 },
            { lat: midLat - 0.003, lng: midLng + 0.003 }
        ];
    } else if (algorithm === 'dijkstra') {
        return [{ lat: midLat + 0.001, lng: midLng - 0.001 }];
    } else if (algorithm === 'smart') {
        const waypoints = [];
        if (preferences.preferScenic) {
            waypoints.push({ lat: 13.0512, lng: 80.2823 }); // Marina
            waypoints.push({ lat: 13.0352, lng: 80.2684 }); // Mylapore
        }
        if (preferences.avoidTraffic) {
            waypoints.push({ lat: 13.0600, lng: 80.2480 }); // CIT Nagar
        }
        return waypoints;
    }
    return [];
}
