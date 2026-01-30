import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Navigation, Info, Shield, Trees, Car, Layers, Zap, Star, Trash2, BarChart3, TestTube2, Eraser, FolderOpen, ChevronDown, ChevronUp } from 'lucide-react';
import SearchInput from '../Common/SearchInput';

const Sidebar = ({
    startPoint, setStartPoint,
    endPoint, setEndPoint,
    algorithm, setAlgorithm,
    preferences, setPreferences,
    onCalculate,
    onCalculateOSM,
    onCompare,
    onClearMap,
    isLoading,
    routeInfo,
    favorites = [],
    onToggleFavorite,
    onDeleteFavorite,
    onClearFavorites,
    onLoadFavorite
}) => {
    const [showFavorites, setShowFavorites] = useState(false);
    const distance = routeInfo?.distance || (routeInfo?.route?.distance ? routeInfo.route.distance / 1000 : 0);
    const isFavorited = routeInfo && favorites.some(f => f.startName === (startPoint?.display_name?.split(',')[0]) && f.endName === (endPoint?.display_name?.split(',')[0]));

    return (
        <div className="sidebar" style={{
            width: '300px',
            height: '100%',
            background: 'white',
            boxShadow: '2px 0 10px rgba(0,0,0,0.1)',
            zIndex: 1000,
            display: 'flex',
            flexDirection: 'column',
            overflowY: 'auto',
            borderRight: '1px solid #ddd'
        }}>
            <div style={{ padding: '20px', textAlign: 'center', borderBottom: '2px solid #e5e7eb' }}>
                <h2 style={{ margin: 0, color: '#1e40af', fontSize: '20px', fontWeight: 'bold' }}>📍 Chennai Navigation</h2>
            </div>

            <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '15px' }}>
                <SearchInput
                    label="Start Location:"
                    placeholder="Search start..."
                    onSelect={setStartPoint}
                    icon={MapPin}
                    color="#4CAF50"
                    value={startPoint?.display_name?.split(',')[0]}
                />

                <SearchInput
                    label="End Location:"
                    placeholder="Search destination..."
                    onSelect={setEndPoint}
                    icon={MapPin}
                    color="#F44336"
                    value={endPoint?.display_name?.split(',')[0]}
                />

                <div className="input-group">
                    <label style={{ display: 'block', marginBottom: '5px', fontSize: '14px', fontWeight: '600', color: '#374151' }}>
                        Routing Algorithm:
                    </label>
                    <select
                        value={algorithm}
                        onChange={(e) => setAlgorithm(e.target.value)}
                        style={{ width: '100%', height: '42px', padding: '0 10px', borderRadius: '6px', border: '1px solid #d1d5db', background: 'white', outline: 'none' }}
                    >
                        <option value="">Choose algorithm</option>
                        <option value="bfs">BFS (Fewest Segments)</option>
                        <option value="dfs">DFS (Scenic Routes)</option>
                        <option value="dijkstra">Dijkstra (Shortest Distance)</option>
                        <option value="smart">AI Smart Routing</option>
                    </select>
                </div>

                {/* Button Group v23 Style */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '8px' }}>
                    <button
                        onClick={onCalculate}
                        disabled={isLoading || !startPoint || !endPoint || !algorithm}
                        className="btn-primary"
                        style={{ background: '#007bff' }}
                    >
                        <Navigation size={18} /> {isLoading && algorithm !== 'osm' ? 'Calculating...' : 'Find Route'}
                    </button>

                    <button
                        onClick={onCalculateOSM}
                        disabled={isLoading || !startPoint || !endPoint}
                        className="btn-warning"
                        style={{ background: 'linear-gradient(135deg, #ff9800 0%, #ff5722 100%)' }}
                    >
                        <Zap size={18} /> {isLoading && algorithm === 'osm' ? 'Routing...' : 'OSM Route'}
                    </button>

                    <button
                        onClick={onCompare}
                        disabled={isLoading || !startPoint || !endPoint}
                        className="btn-secondary"
                        style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}
                    >
                        <Layers size={18} /> Compare All
                    </button>
                </div>

                {/* Dashboard & Test Buttons */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '5px' }}>
                    <button
                        onClick={() => window.open('/statistics.html', '_blank')}
                        className="btn-dashboard"
                        style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white', padding: '12px', borderRadius: '8px', border: 'none', fontWeight: 'bold', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', cursor: 'pointer' }}
                    >
                        <BarChart3 size={18} /> View Statistics Dashboard
                    </button>

                    <button
                        className="btn-warning"
                        style={{ background: '#ff9800', color: 'white', padding: '10px', borderRadius: '6px', border: 'none', fontWeight: '600', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', cursor: 'pointer' }}
                    >
                        <TestTube2 size={18} /> Test Algorithm Differences
                    </button>
                </div>

                {/* AI Preferences */}
                <div className="ai-controls" style={{ background: '#f8fafc', padding: '15px', borderRadius: '8px', border: '1px solid #e5e7eb' }}>
                    <h4 style={{ margin: '0 0 10px 0', fontSize: '15px', display: 'flex', alignItems: 'center', gap: '8px' }}>🤖 AI Smart Routing</h4>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', margin: '8px 0', cursor: 'pointer' }}>
                        <input type="checkbox" checked={preferences.avoidTraffic} onChange={(e) => setPreferences({ ...preferences, avoidTraffic: e.target.checked })} /> Avoid Heavy Traffic
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', margin: '8px 0', cursor: 'pointer' }}>
                        <input type="checkbox" checked={preferences.preferScenic} onChange={(e) => setPreferences({ ...preferences, preferScenic: e.target.checked })} /> Prefer Scenic Routes
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', margin: '8px 0', cursor: 'pointer' }}>
                        <input type="checkbox" checked={preferences.avoidFloodZones} onChange={(e) => setPreferences({ ...preferences, avoidFloodZones: e.target.checked })} /> ⚠️ Avoid Flood Zones
                    </label>

                    <div id="routeInfo" style={{ marginTop: '15px', padding: '10px', background: 'white', borderRadius: '5px', fontSize: '12px', border: '1px solid #ddd', minHeight: '60px' }}>
                        {routeInfo ? (
                            <>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <strong>{routeInfo.algorithm?.toUpperCase()} ROUTE</strong>
                                    <button onClick={onToggleFavorite} style={{ background: 'none', border: 'none', cursor: 'pointer', color: isFavorited ? '#f59e0b' : '#ccc' }}>
                                        <Star size={16} fill={isFavorited ? 'currentColor' : 'none'} />
                                    </button>
                                </div>
                                <div style={{ borderLeft: `4px solid ${getAlgoColor(routeInfo.algorithm)}`, paddingLeft: '8px', margin: '8px 0' }}>
                                    Distance: <strong>{distance.toFixed(2)} km</strong><br />
                                    Algorithm Style: <span style={{ color: '#666' }}>{getAlgoDesc(routeInfo.algorithm)}</span>
                                </div>
                                {routeInfo.insights?.trafficAvoided > 0 && (
                                    <div style={{ color: '#22c55e', fontWeight: '600' }}>🚦 Avoided {routeInfo.insights.trafficAvoided} traffic zones</div>
                                )}

                                <button
                                    onClick={onToggleFavorite}
                                    style={{
                                        width: '100%',
                                        marginTop: '12px',
                                        padding: '10px',
                                        background: isFavorited ? '#f59e0b' : '#ffffff',
                                        color: isFavorited ? 'white' : '#f59e0b',
                                        border: '1px solid #f59e0b',
                                        borderRadius: '8px',
                                        fontWeight: 'bold',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        gap: '8px',
                                        cursor: 'pointer',
                                        transition: 'all 0.2s'
                                    }}
                                >
                                    <Star size={18} fill={isFavorited ? 'white' : 'none'} />
                                    {isFavorited ? 'Saved to Favorites' : 'Save Current Route'}
                                </button>
                            </>
                        ) : (
                            <div style={{ textAlign: 'center', padding: '10px' }}>
                                <Info size={24} style={{ color: '#007bff', marginBottom: '8px' }} />
                                <div style={{ color: '#4b5563', fontSize: '13px', fontWeight: '600' }}>Ready to Route</div>
                                <em style={{ color: '#888', display: 'block', marginTop: '4px' }}>
                                    1. Click map or search for points<br />
                                    2. Click "Find Route" or "OSM Route"<br />
                                    3. Save and Compare options will appear here!
                                </em>
                            </div>
                        )}
                    </div>
                </div>

                {/* Action Buttons */}
                <button
                    onClick={onClearMap}
                    className="btn-danger"
                    style={{ background: '#dc3545', color: 'white', padding: '12px', borderRadius: '8px', border: 'none', fontWeight: 'bold', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', cursor: 'pointer', boxShadow: '0 4px 12px rgba(220, 53, 69, 0.2)' }}
                >
                    <Eraser size={18} /> Clear Route From Map
                </button>

                {/* Favorites Section */}
                <div style={{ marginTop: '10px', paddingTop: '15px', borderTop: '1px solid #eee' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                        <h5 style={{ margin: 0, fontSize: '14px', fontWeight: 'bold' }}>⭐ Favorite Routes</h5>
                        <button
                            onClick={() => setShowFavorites(!showFavorites)}
                            style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#007bff', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px' }}
                        >
                            <FolderOpen size={14} /> {showFavorites ? 'Hide' : 'Show'}
                        </button>
                    </div>

                    <AnimatePresence>
                        {showFavorites && (
                            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
                                <div style={{ maxHeight: '200px', overflowY: 'auto', background: '#f9fafb', borderRadius: '6px', padding: '5px' }}>
                                    {favorites.length === 0 ? (
                                        <div style={{ textAlign: 'center', padding: '20px', color: '#666', fontSize: '12px' }}>
                                            No favorite routes yet.<br /><small>Save a route to see it here!</small>
                                        </div>
                                    ) : (
                                        favorites.map((fav, i) => (
                                            <div key={i} className="favorite-item" onClick={() => onLoadFavorite(fav)}>
                                                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                                    <strong>{fav.startName} → {fav.endName}</strong>
                                                    <Trash2 size={12} onClick={(e) => { e.stopPropagation(); onDeleteFavorite(i); }} color="#ef4444" />
                                                </div>
                                                <small>{fav.algorithm.toUpperCase()} • {fav.distance.toFixed(2)} km</small>
                                            </div>
                                        ))
                                    )}
                                </div>
                                {favorites.length > 0 && (
                                    <button onClick={onClearFavorites} style={{ width: '100%', marginTop: '5px', padding: '5px', borderRadius: '4px', border: '1px solid #ddd', fontSize: '11px', cursor: 'pointer' }}>Clear All Favorites</button>
                                )}
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </div>
    );
};

const getAlgoColor = (algo) => {
    switch (algo) {
        case 'bfs': return '#FF4444';
        case 'dfs': return '#FFA500';
        case 'dijkstra': return '#3366FF';
        case 'smart': return '#00CC66';
        default: return '#333';
    }
};

const getAlgoDesc = (algo) => {
    switch (algo) {
        case 'bfs': return 'Straight, fewest segments';
        case 'dfs': return 'Curvy, scenic exploration';
        case 'dijkstra': return 'Optimal distance';
        case 'smart': return 'AI-optimized routing';
        default: return 'Standard route';
    }
}

export default Sidebar;
