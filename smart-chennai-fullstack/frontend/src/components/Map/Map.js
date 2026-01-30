import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, GeoJSON, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default marker icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

function ChangeView({ bounds, center }) {
    const map = useMap();
    useEffect(() => {
        if (bounds && bounds.length > 0) {
            map.fitBounds(bounds, { padding: [100, 100], animate: true });
        } else if (center) {
            map.setView(center, 18);
        }
    }, [bounds, center, map]);
    return null;
}

function MapEvents({ onMapClick }) {
    useMapEvents({
        click(e) {
            onMapClick(e.latlng);
        },
    });
    return null;
}

const MapComponent = ({ nodes = [], path, osmRoute, algorithm, startName, endName, onMapClick, startPoint, endPoint, tempPoint, onSetStart, onSetEnd, onCloseTemp }) => {
    const polylineCoords = path ? path.map(node => [node.lat, node.lng]) : [];

    const getRouteStyle = (algo) => {
        const styles = {
            'bfs': { color: '#FF4444', weight: 8, opacity: 0.9, dashArray: '5, 10' },
            'dfs': { color: '#FFA500', weight: 6, opacity: 0.8, dashArray: '10, 10' },
            'dijkstra': { color: '#3366FF', weight: 9, opacity: 1.0 },
            'smart': { color: '#00CC66', weight: 7, opacity: 0.95 }
        };
        return styles[algo] || styles.dijkstra;
    };

    const style = getRouteStyle(algorithm);

    const startIcon = L.divIcon({
        className: 'custom-marker',
        html: '<div style="background-color: #4CAF50; width: 20px; height: 20px; border-radius: 50%; border: 4px solid white; box-shadow: 0 0 10px rgba(0,0,0,0.5);"></div>',
        iconSize: [28, 28],
        iconAnchor: [14, 14],
        popupAnchor: [0, -14]
    });

    const endIcon = L.divIcon({
        className: 'custom-marker',
        html: '<div style="background-color: #F44336; width: 20px; height: 20px; border-radius: 50%; border: 4px solid white; box-shadow: 0 0 10px rgba(0,0,0,0.5);"></div>',
        iconSize: [28, 28],
        iconAnchor: [14, 14],
        popupAnchor: [0, -14]
    });

    // Unique marker for AI
    const aiMarkerIcon = L.divIcon({
        className: 'ai-marker',
        html: '<div style="background: #00CC66; color: white; width: 24px; height: 24px; border-radius: 50%; border: 3px solid white; display: flex; align-items: center; justify-content: center; box-shadow: 0 0 10px rgba(0,0,0,0.3);">🤖</div>',
        iconSize: [30, 30],
        iconAnchor: [15, 15]
    });

    const osmRouteGeom = osmRoute?.geometry || null;
    const osmStartCoords = osmRouteGeom ? [osmRouteGeom.coordinates[0][1], osmRouteGeom.coordinates[0][0]] : null;
    const osmEndCoords = osmRouteGeom ? [osmRouteGeom.coordinates[osmRouteGeom.coordinates.length - 1][1], osmRouteGeom.coordinates[osmRouteGeom.coordinates.length - 1][0]] : null;

    return (
        <MapContainer
            center={[13.0827, 80.2707]}
            zoom={13}
            maxZoom={22}
            style={{ height: '100%', width: '100%', background: '#e0f2fe' }}
            zoomControl={true}
        >
            <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                maxZoom={22}
                maxNativeZoom={19}
            />

            {/* Local Graph Route Markers */}
            {polylineCoords.length > 0 && (
                <>
                    <Marker position={polylineCoords[0]} icon={startIcon}><Popup><strong>Start:</strong> {path[0].name}</Popup></Marker>
                    <Marker position={polylineCoords[polylineCoords.length - 1]} icon={endIcon}><Popup><strong>End:</strong> {path[path.length - 1].name}</Popup></Marker>

                    <Polyline
                        positions={polylineCoords}
                        color={style.color}
                        weight={style.weight}
                        opacity={style.opacity}
                        dashArray={style.dashArray}
                        lineCap="round"
                        className={algorithm === 'smart' ? 'ai-smart-route' : ''}
                    />

                    {algorithm === 'smart' && (
                        <Marker position={polylineCoords[Math.floor(polylineCoords.length / 2)]} icon={aiMarkerIcon} />
                    )}

                    <ChangeView bounds={polylineCoords} />
                </>
            )}

            {/* OSM Route Markers */}
            {osmRoute && osmRouteGeom && (
                <>
                    <Marker position={osmStartCoords} icon={startIcon} riseOnHover={true}>
                        <Popup>
                            <strong>Start:</strong> {startName || "Origin"}<br />
                            <small>{osmStartCoords[0].toFixed(5)}, {osmStartCoords[1].toFixed(5)}</small>
                        </Popup>
                    </Marker>
                    <Marker position={osmEndCoords} icon={endIcon} riseOnHover={true}>
                        <Popup>
                            <strong>Destination:</strong> {endName || "Destination"}<br />
                            <small>{osmEndCoords[0].toFixed(5)}, {osmEndCoords[1].toFixed(5)}</small>
                        </Popup>
                    </Marker>
                    <GeoJSON
                        key={JSON.stringify(osmRouteGeom)}
                        data={osmRouteGeom}
                        style={{
                            color: style.color,
                            weight: style.weight + 2,
                            opacity: 0.9,
                            dashArray: algorithm === 'osm' ? '' : style.dashArray
                        }}
                        className="osm-route-line"
                    />
                    <ChangeView bounds={L.geoJSON(osmRouteGeom).getBounds()} />
                </>
            )}

            {/* Markers for selected points before routing */}
            {startPoint && !path && !osmRoute && (
                <Marker position={[startPoint.lat, startPoint.lon || startPoint.lng]} icon={startIcon}>
                    <Popup><strong>Start Location:</strong><br />{startName || "Selected Point"}</Popup>
                </Marker>
            )}
            {endPoint && !path && !osmRoute && (
                <Marker position={[endPoint.lat, endPoint.lon || endPoint.lng]} icon={endIcon}>
                    <Popup><strong>Destination:</strong><br />{endName || "Selected Point"}</Popup>
                </Marker>
            )}

            {/* Temporary Selection Marker */}
            {tempPoint && (
                <Marker position={[tempPoint.lat, tempPoint.lon || tempPoint.lng]}>
                    <Popup onClose={onCloseTemp}>
                        <div style={{ minWidth: '180px', padding: '5px' }}>
                            <strong style={{ display: 'block', marginBottom: '8px', color: '#1e40af' }}>
                                {tempPoint.display_name?.split(',')[0]}
                            </strong>
                            <div style={{ display: 'flex', gap: '8px' }}>
                                <button
                                    onClick={(e) => { e.stopPropagation(); onSetStart(); }}
                                    style={{ flex: 1, padding: '8px', background: '#4CAF50', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '11px', fontWeight: 'bold' }}
                                >
                                    Set Start
                                </button>
                                <button
                                    onClick={(e) => { e.stopPropagation(); onSetEnd(); }}
                                    style={{ flex: 1, padding: '8px', background: '#F44336', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '11px', fontWeight: 'bold' }}
                                >
                                    Set End
                                </button>
                            </div>
                        </div>
                    </Popup>
                </Marker>
            )}

            <MapEvents onMapClick={onMapClick} />
        </MapContainer>
    );
};

export default MapComponent;
