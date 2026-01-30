import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Activity, Clock, Ruler, Info, Zap, Shield, Trees, X } from 'lucide-react';

const ComparisonPanel = ({ results, onClose }) => {
    if (!results) return null;

    const algorithms = [
        { id: 'dijkstra', name: 'Dijkstra', color: '#3b82f6', icon: Ruler, desc: 'Optimal Shortest Path' },
        { id: 'smart', name: 'AI Smart', color: '#10b981', icon: Zap, desc: 'Heuristic Optimization' },
        { id: 'bfs', name: 'BFS', color: '#ef4444', icon: Activity, desc: 'Fewest Intersections' },
        { id: 'dfs', name: 'DFS', color: '#f59e0b', icon: Trees, desc: 'Scenic Exploration' }
    ];

    return (
        <AnimatePresence>
            <motion.div
                initial={{ y: '100%' }}
                animate={{ y: 0 }}
                exit={{ y: '100%' }}
                className="glass-premium"
                style={{
                    position: 'fixed',
                    bottom: 0,
                    left: '320px',
                    right: 0,
                    height: '45vh',
                    background: 'rgba(255, 255, 255, 0.95)',
                    backdropFilter: 'blur(10px)',
                    zIndex: 1500,
                    borderTop: '2px solid rgba(0, 123, 255, 0.2)',
                    boxShadow: '0 -10px 40px rgba(0,0,0,0.1)',
                    display: 'flex',
                    flexDirection: 'column'
                }}
            >
                <div style={{ padding: '15px 25px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'linear-gradient(90deg, #1e40af, #3b82f6)', color: 'white' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <Activity size={24} />
                        <h2 style={{ margin: 0, fontSize: '20px', fontWeight: '800', letterSpacing: '0.5px' }}>
                            ALGORITHM ANALYSIS DASHBOARD
                        </h2>
                        <span style={{ fontSize: '12px', background: 'rgba(255,255,255,0.2)', padding: '2px 8px', borderRadius: '4px' }}>
                            Live Comparison
                        </span>
                    </div>
                    <X size={28} onClick={onClose} style={{ cursor: 'pointer', opacity: 0.8 }} />
                </div>

                <div style={{ flex: 1, padding: '25px', overflowX: 'auto', display: 'flex', gap: '20px', alignItems: 'stretch' }}>
                    {algorithms.map(algo => {
                        const data = results[algo.id];
                        if (!data) return null;

                        return (
                            <motion.div
                                key={algo.id}
                                whileHover={{ y: -5 }}
                                style={{
                                    flex: 1,
                                    minWidth: '280px',
                                    background: 'white',
                                    borderRadius: '16px',
                                    border: `1px solid ${algo.color}30`,
                                    padding: '20px',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: '12px',
                                    boxShadow: '0 4px 15px rgba(0,0,0,0.05)',
                                    position: 'relative',
                                    overflow: 'hidden'
                                }}
                            >
                                <div style={{ position: 'absolute', top: '-10px', right: '-10px', opacity: 0.05 }}>
                                    <algo.icon size={100} color={algo.color} />
                                </div>

                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    <div style={{ padding: '8px', background: `${algo.color}15`, borderRadius: '10px' }}>
                                        <algo.icon size={20} color={algo.color} />
                                    </div>
                                    <div>
                                        <div style={{ fontWeight: '800', fontSize: '17px', color: '#1f2937' }}>{algo.name}</div>
                                        <div style={{ fontSize: '11px', color: '#6b7280' }}>{algo.desc}</div>
                                    </div>
                                </div>

                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginTop: '5px' }}>
                                    <div style={{ background: '#f9fafb', padding: '10px', borderRadius: '8px' }}>
                                        <div style={{ fontSize: '10px', color: '#9ca3af', fontWeight: 'bold' }}>DISTANCE</div>
                                        <div style={{ fontSize: '16px', fontWeight: '800', color: algo.color }}>{data.distance.toFixed(2)} km</div>
                                    </div>
                                    <div style={{ background: '#f9fafb', padding: '10px', borderRadius: '8px' }}>
                                        <div style={{ fontSize: '10px', color: '#9ca3af', fontWeight: 'bold' }}>DURATION</div>
                                        <div style={{ fontSize: '16px', fontWeight: '800', color: '#374151' }}>~{Math.round(data.distance * 3.2)} min</div>
                                    </div>
                                </div>

                                {data.insights && (
                                    <div style={{ flex: 1, background: '#f3f4f6', borderRadius: '10px', padding: '12px', fontSize: '12px' }}>
                                        <div style={{ fontWeight: 'bold', color: '#4b5563', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                                            <Info size={14} /> AI Insights
                                        </div>
                                        <div style={{ color: '#374151', lineHeight: '1.4' }}>
                                            {data.insights.trafficAvoided > 0 && <div style={{ color: '#059669' }}>✅ Avoided {data.insights.trafficAvoided} High-Traffic nodes.</div>}
                                            {data.insights.scenicRoutesChosen > 0 && <div style={{ color: '#0284c7' }}>🌿 Prioritized {data.insights.scenicRoutesChosen} scenic segments.</div>}
                                            {data.insights.floodAreasAvoided > 0 && <div style={{ color: '#dc2626' }}>🌊 Safe: Avoided {data.floodAreasAvoided} wet zones.</div>}
                                            {algo.id === 'bfs' && <div>Optimized for minimum road segments.</div>}
                                            {algo.id === 'dfs' && <div>Exploratory route logic applied.</div>}
                                        </div>
                                    </div>
                                )}
                            </motion.div>
                        );
                    })}
                </div>
            </motion.div>
        </AnimatePresence>
    );
};

export default ComparisonPanel;
