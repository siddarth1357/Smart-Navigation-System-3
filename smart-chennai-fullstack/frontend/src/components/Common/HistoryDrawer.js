import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Clock, Star, Trash2, RotateCcw } from 'lucide-react';

const HistoryDrawer = ({
    isOpen,
    onClose,
    history,
    favorites,
    onToggleFavorite,
    onDelete,
    onClearAll,
    onReuse,
    activeTab,
    setActiveTab
}) => {
    const displayList = activeTab === 'history' ? history : favorites;

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        style={{
                            position: 'fixed',
                            top: 0,
                            left: 0,
                            right: 0,
                            bottom: 0,
                            background: 'rgba(0,0,0,0.5)',
                            zIndex: 2000
                        }}
                    />
                    <motion.div
                        initial={{ x: '100%' }}
                        animate={{ x: 0 }}
                        exit={{ x: '100%' }}
                        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                        className="glass"
                        style={{
                            position: 'fixed',
                            top: 0,
                            right: 0,
                            width: '350px',
                            height: '100%',
                            zIndex: 2001,
                            display: 'flex',
                            flexDirection: 'column',
                            boxShadow: '-10px 0 30px rgba(0,0,0,0.2)'
                        }}
                    >
                        <div style={{ padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--primary)', color: 'white' }}>
                            <h2 style={{ fontSize: '18px', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <Clock size={20} /> Route History
                            </h2>
                            <X size={24} onClick={onClose} style={{ cursor: 'pointer' }} />
                        </div>

                        <div style={{ display: 'flex', padding: '10px', gap: '10px', borderBottom: '1px solid var(--glass-border)' }}>
                            <button
                                onClick={() => setActiveTab('history')}
                                className="glass"
                                style={{ flex: 1, padding: '10px', borderRadius: '8px', background: activeTab === 'history' ? 'var(--primary)' : 'transparent', color: activeTab === 'history' ? 'white' : 'var(--text)', border: 'none', fontWeight: '600' }}
                            >
                                Recent
                            </button>
                            <button
                                onClick={() => setActiveTab('favorites')}
                                className="glass"
                                style={{ flex: 1, padding: '10px', borderRadius: '8px', background: activeTab === 'favorites' ? 'var(--secondary)' : 'transparent', color: activeTab === 'favorites' ? 'white' : 'var(--text)', border: 'none', fontWeight: '600' }}
                            >
                                ★ Favorites
                            </button>
                        </div>

                        <div style={{ flex: 1, overflowY: 'auto', padding: '15px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            {displayList.length === 0 ? (
                                <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-muted)' }}>
                                    {activeTab === 'history' ? 'No recent routes yet.' : 'No favorites saved.'}
                                </div>
                            ) : (
                                displayList.map((item) => (
                                    <div key={item.id} className="glass" style={{ padding: '15px', borderRadius: '12px', border: '1px solid var(--glass-border)' }}>
                                        <div style={{ marginBottom: '8px' }}>
                                            <div style={{ fontSize: '14px', fontWeight: '700', color: 'var(--primary)' }}>{item.startName} → {item.endName}</div>
                                            <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{new Date(item.timestamp).toLocaleString()}</div>
                                        </div>

                                        <div style={{ fontSize: '12px', display: 'flex', gap: '10px', marginBottom: '10px' }}>
                                            <span>Algo: <strong>{item.algorithm.toUpperCase()}</strong></span>
                                            <span>Dist: <strong>{item.distance.toFixed(2)} km</strong></span>
                                        </div>

                                        <div style={{ display: 'flex', gap: '8px' }}>
                                            <button
                                                onClick={() => onReuse(item)}
                                                style={{ flex: 1, padding: '6px', borderRadius: '6px', background: 'var(--surface-light)', color: 'white', border: 'none', fontSize: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', cursor: 'pointer' }}
                                            >
                                                <RotateCcw size={12} /> Reuse
                                            </button>
                                            <button
                                                onClick={() => onToggleFavorite(item)}
                                                style={{ padding: '6px', borderRadius: '6px', background: favorites.some(f => f.id === item.id) ? 'var(--secondary)' : 'var(--surface-light)', color: 'white', border: 'none', cursor: 'pointer' }}
                                            >
                                                <Star size={14} fill={favorites.some(f => f.id === item.id) ? 'currentColor' : 'none'} />
                                            </button>
                                            <button
                                                onClick={() => onDelete(item.id)}
                                                style={{ padding: '6px', borderRadius: '6px', background: 'rgba(239, 68, 68, 0.2)', color: 'var(--danger)', border: 'none', cursor: 'pointer' }}
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>

                        <div style={{ padding: '15px', borderTop: '1px solid var(--glass-border)' }}>
                            <button
                                onClick={onClearAll}
                                style={{ width: '100%', padding: '12px', borderRadius: '8px', background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)', border: '1px solid var(--danger)', fontWeight: '600', cursor: 'pointer' }}
                            >
                                Clear All Data
                            </button>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};

export default HistoryDrawer;
