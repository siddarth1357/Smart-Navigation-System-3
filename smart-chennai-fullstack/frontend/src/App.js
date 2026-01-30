import React, { useState, useEffect } from 'react';
import axios from 'axios';
import MapComponent from './components/Map/Map';
import Sidebar from './components/Sidebar/Sidebar';
import ComparisonPanel from './components/Common/ComparisonPanel';
import HistoryDrawer from './components/Common/HistoryDrawer';
import { Activity, BookOpen } from 'lucide-react';
import './App.css';

const API_URL = process.env.REACT_APP_API_URL || (window.location.hostname === 'localhost' ? 'http://localhost:5002/api/routes' : '/api/routes');
console.log("🌐 API Base URL configured as:", API_URL);

function App() {
    const [nodes, setNodes] = useState([]);
    const [startPoint, setStartPoint] = useState(null);
    const [endPoint, setEndPoint] = useState(null);
    const [algorithm, setAlgorithm] = useState('dijkstra');
    const [preferences, setPreferences] = useState({
        avoidTraffic: true,
        preferScenic: false,
        avoidFloodZones: false
    });
    const [isLoading, setIsLoading] = useState(false);
    const [routeData, setRouteData] = useState(null);
    const [comparisonResults, setComparisonResults] = useState(null);
    const [history, setHistory] = useState([]);
    const [favorites, setFavorites] = useState([]);
    const [tempPoint, setTempPoint] = useState(null);
    const [isHistoryOpen, setIsHistoryOpen] = useState(false);
    const [historyTab, setHistoryTab] = useState('history');
    const [systemStatus, setSystemStatus] = useState('System Initializing...');

    useEffect(() => {
        fetchNodes();
        const savedFavs = localStorage.getItem('chennaiFavorites');
        if (savedFavs) setFavorites(JSON.parse(savedFavs));

        const savedHist = localStorage.getItem('chennaiHistory');
        if (savedHist) setHistory(JSON.parse(savedHist));

        // Simulate system status updates (v23 style)
        const statuses = ['Analyzing traffic...', 'AI Predictor Online', 'Graph service healthy', 'OSRM server connected'];
        let i = 0;
        const interval = setInterval(() => {
            setSystemStatus(statuses[i]);
            i = (i + 1) % statuses.length;
        }, 5000);
        return () => clearInterval(interval);
    }, []);

    const fetchNodes = async () => {
        try {
            const response = await axios.get(`${API_URL}/nodes`);
            setNodes(response.data);
            setSystemStatus('Active: 13 graph nodes loaded');
        } catch (error) {
            console.error('Error fetching nodes:', error);
            setSystemStatus('Error: Database connection failed');
        }
    };

    const findClosestNode = (lat, lng) => {
        if (nodes.length === 0) return null;
        return nodes.reduce((prev, curr) => {
            const prevDist = Math.hypot(prev.lat - lat, prev.lng - lng);
            const currDist = Math.hypot(curr.lat - lat, curr.lng - lng);
            return currDist < prevDist ? curr : prev;
        });
    };

    const handleCalculateLocal = async () => {
        if (!startPoint || !endPoint || !algorithm) return;
        setIsLoading(true);
        setComparisonResults(null);
        setTempPoint(null);

        const startNode = findClosestNode(startPoint.lat, startPoint.lon || startPoint.lng);
        const endNode = findClosestNode(endPoint.lat, endPoint.lon || endPoint.lng);

        try {
            const response = await axios.post(`${API_URL}/calculate`, {
                startId: startNode.id,
                endId: endNode.id,
                algorithm,
                preferences
            });
            if (response.data.error) alert(response.data.error);
            else {
                const newRoute = { ...response.data, algorithm, id: Date.now() };
                setRouteData(newRoute);
                addToHistory(newRoute);
                setSystemStatus(`Found local ${algorithm} route: ${response.data.distance.toFixed(2)}km`);
            }
        } catch (error) {
            console.error('Local Route Error:', error);
            alert('Graph route failed. Are locations within campus?');
        } finally {
            setIsLoading(false);
        }
    };

    const handleCalculateOSM = async () => {
        if (!startPoint || !endPoint) return;
        setIsLoading(true);
        setComparisonResults(null);
        setRouteData(null);
        setTempPoint(null);

        const startCoords = { lat: parseFloat(startPoint.lat), lng: parseFloat(startPoint.lon || startPoint.lng) };
        const endCoords = { lat: parseFloat(endPoint.lat), lng: parseFloat(endPoint.lon || endPoint.lng) };

        console.log(`🛣️ Starting OSM Calculation at: ${API_URL}/osm`);
        console.log("Payload:", { startCoords, endCoords, algorithm, preferences });

        try {
            const response = await axios.post(`${API_URL}/osm`, {
                startCoords,
                endCoords,
                algorithm,
                preferences
            });
            const newRoute = { ...response.data, id: Date.now() };
            setRouteData(newRoute);
            addToHistory(newRoute);
            setSystemStatus(`OSM ${algorithm} route found via waypoints`);
        } catch (error) {
            console.error('OSM Route Error:', error);
            alert('OSM Routing failed. Check console and internet.');
            setSystemStatus('OSM service error');
        } finally {
            setIsLoading(false);
        }
    };

    const handleCompareAll = async () => {
        if (!startPoint || !endPoint) return;
        setIsLoading(true);

        const startNode = findClosestNode(startPoint.lat, startPoint.lon || startPoint.lng);
        const endNode = findClosestNode(endPoint.lat, endPoint.lon || endPoint.lng);

        try {
            const response = await axios.post(`${API_URL}/compare`, {
                startId: startNode.id,
                endId: endNode.id,
                preferences
            });
            setComparisonResults(response.data);
            if (response.data.dijkstra) setRouteData({ ...response.data.dijkstra, algorithm: 'dijkstra' });
            setSystemStatus('Algorithmic comparison visible in dashboard');
        } catch (error) {
            console.error('Comparison Error:', error);
            alert('Comparison failed.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleMapClick = async (latlng) => {
        const { lat, lng } = latlng;
        setSystemStatus(`Viewing location: ${lat.toFixed(4)}, ${lng.toFixed(4)}...`);

        try {
            const response = await axios.get(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`);
            const location = response.data;
            setTempPoint(location);
        } catch (error) {
            console.error('Reverse geocode error:', error);
            setTempPoint({ lat, lng, display_name: `Point (${lat.toFixed(4)}, ${lng.toFixed(4)})` });
        }
    };

    const handleSetStartFromTemp = () => {
        if (!tempPoint) return;
        setStartPoint(tempPoint);
        setTempPoint(null);
        setRouteData(null); // Optional: clear route if start changes
        setSystemStatus(`Start updated: ${tempPoint.display_name.split(',')[0]}`);
    };

    const handleSetEndFromTemp = () => {
        if (!tempPoint) return;
        setEndPoint(tempPoint);
        setTempPoint(null);
        setRouteData(null); // Optional: clear route if destination changes
        setSystemStatus(`Destination updated: ${tempPoint.display_name.split(',')[0]}`);
    };

    const addToHistory = (route) => {
        const item = {
            id: route.id || Date.now(),
            timestamp: new Date().toISOString(),
            startName: startPoint?.display_name?.split(',')[0] || 'Selected Point',
            endName: endPoint?.display_name?.split(',')[0] || 'Selected Point',
            algorithm: route.algorithm,
            distance: route.distance || (route.route?.distance / 1000) || 0,
            startPoint,
            endPoint,
            preferences
        };
        const newHist = [item, ...history].slice(0, 20);
        setHistory(newHist);
        localStorage.setItem('chennaiHistory', JSON.stringify(newHist));
    };

    const handleClearMap = () => {
        setRouteData(null);
        setComparisonResults(null);
        setSystemStatus('Map cleared');
    };

    const handleToggleFavorite = () => {
        if (!routeData) return;
        const startName = startPoint?.display_name?.split(',')[0];
        const endName = endPoint?.display_name?.split(',')[0];

        const idx = favorites.findIndex(f => f.startName === startName && f.endName === endName && f.algorithm === routeData.algorithm);
        let newFavs;
        if (idx > -1) {
            newFavs = favorites.filter((_, i) => i !== idx);
        } else {
            const item = {
                id: Date.now(),
                startName,
                endName,
                algorithm: routeData.algorithm,
                distance: routeData.distance || (routeData.route?.distance / 1000) || 0,
                startPoint,
                endPoint,
                preferences,
                date: new Date().toLocaleDateString(),
                time: new Date().toLocaleTimeString()
            };
            newFavs = [item, ...favorites].slice(0, 10);
        }
        setFavorites(newFavs);
        localStorage.setItem('chennaiFavorites', JSON.stringify(newFavs));
    };

    const handleDeleteHistory = (id) => {
        const newHist = history.filter(h => h.id !== id);
        setHistory(newHist);
        localStorage.setItem('chennaiHistory', JSON.stringify(newHist));
    };

    const handleToggleFavoriteItem = (item) => {
        const idx = favorites.findIndex(f => f.startName === item.startName && f.endName === item.endName && f.algorithm === item.algorithm);
        let newFavs;
        if (idx > -1) {
            newFavs = favorites.filter((_, i) => i !== idx);
        } else {
            newFavs = [{ ...item, id: Date.now() }, ...favorites].slice(0, 15);
        }
        setFavorites(newFavs);
        localStorage.setItem('chennaiFavorites', JSON.stringify(newFavs));
    };

    const handleLoadFavorite = (fav) => {
        setStartPoint(fav.startPoint);
        setEndPoint(fav.endPoint);
        setAlgorithm(fav.algorithm);
        setPreferences(fav.preferences);
        setIsHistoryOpen(false);

        // Auto-recalc after state update
        setTimeout(() => {
            if (fav.algorithm === 'osm' || fav.type === 'osm') {
                handleCalculateOSM();
            } else {
                handleCalculateLocal();
            }
        }, 300);
    };

    const handleClearHistory = () => {
        setHistory([]);
        localStorage.removeItem('chennaiHistory');
    };

    const handleDeleteFavorite = (index) => {
        const newFavs = favorites.filter((_, i) => i !== index);
        setFavorites(newFavs);
        localStorage.setItem('chennaiFavorites', JSON.stringify(newFavs));
    };

    return (
        <div className="App">
            <Sidebar
                startPoint={startPoint} setStartPoint={setStartPoint}
                endPoint={endPoint} setEndPoint={setEndPoint}
                algorithm={algorithm} setAlgorithm={setAlgorithm}
                preferences={preferences} setPreferences={setPreferences}
                onCalculate={handleCalculateLocal}
                onCalculateOSM={handleCalculateOSM}
                onCompare={handleCompareAll}
                onClearMap={handleClearMap}
                isLoading={isLoading}
                routeInfo={routeData}
                favorites={favorites}
                onToggleFavorite={handleToggleFavorite}
                onDeleteFavorite={handleDeleteFavorite}
                onClearFavorites={() => { setFavorites([]); localStorage.removeItem('chennaiFavorites'); }}
                onLoadFavorite={handleLoadFavorite}
            />

            <div className="map-container">
                <MapComponent
                    nodes={nodes}
                    path={routeData?.path}
                    osmRoute={routeData?.route}
                    algorithm={routeData?.algorithm || algorithm}
                    startName={startPoint?.display_name?.split(',')[0]}
                    endName={endPoint?.display_name?.split(',')[0]}
                    onMapClick={handleMapClick}
                    startPoint={startPoint}
                    endPoint={endPoint}
                    tempPoint={tempPoint}
                    onSetStart={handleSetStartFromTemp}
                    onSetEnd={handleSetEndFromTemp}
                    onCloseTemp={() => setTempPoint(null)}
                />

                {isLoading && (
                    <div className="loading-overlay glass">
                        <div className="spinner"></div>
                        <strong>AI Smart Routing Processing...</strong>
                    </div>
                )}

                <ComparisonPanel
                    results={comparisonResults}
                    onClose={() => setComparisonResults(null)}
                />

                <HistoryDrawer
                    isOpen={isHistoryOpen}
                    onClose={() => setIsHistoryOpen(false)}
                    history={history}
                    favorites={favorites}
                    onToggleFavorite={handleToggleFavoriteItem}
                    onDelete={handleDeleteHistory}
                    onClearAll={handleClearHistory}
                    onReuse={handleLoadFavorite}
                    activeTab={historyTab}
                    setActiveTab={setHistoryTab}
                />

                {/* Floating History Toggle Button (v23 style) */}
                <button
                    onClick={() => setIsHistoryOpen(true)}
                    className="glass"
                    style={{
                        position: 'absolute',
                        top: '20px',
                        right: '20px',
                        zIndex: 1000,
                        padding: '10px 20px',
                        borderRadius: '30px',
                        border: '1px solid var(--glass-border)',
                        color: 'var(--text)',
                        fontWeight: '700',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        cursor: 'pointer',
                        boxShadow: '0 4px 15px rgba(0,0,0,0.1)'
                    }}
                >
                    <BookOpen size={18} color="var(--primary)" /> <span>📖 History</span>
                </button>

                {/* System Status Indicator (v23 style) */}
                <div className="system-status">
                    <div className="status-indicator"></div>
                    <Activity size={14} style={{ marginRight: '5px' }} />
                    <span>{systemStatus}</span>
                </div>
            </div>
        </div>
    );
}

export default App;
