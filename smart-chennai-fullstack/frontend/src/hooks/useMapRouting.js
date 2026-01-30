import { useState, useEffect, useRef } from 'react';

export const useMapRouting = () => {
    const [map, setMap] = useState(null);
    const [markers, setMarkers] = useState([]);
    const [routes, setRoutes] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const mapRef = useRef(null);

    const initializeMap = (containerId, center = [13.0827, 80.2707], zoom = 12) => {
        if (typeof window !== 'undefined' && window.L) {
            const newMap = window.L.map(containerId).setView(center, zoom);

            window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                attribution: '© OpenStreetMap contributors'
            }).addTo(newMap);

            setMap(newMap);
            return newMap;
        }
    };

    const addMarker = (position, options = {}) => {
        if (!map) return null;

        const marker = window.L.marker(position, options).addTo(map);
        setMarkers(prev => [...prev, marker]);

        if (options.fitBounds) {
            map.fitBounds([position]);
        }

        return marker;
    };

    const removeMarker = (marker) => {
        if (map && marker) {
            map.removeLayer(marker);
            setMarkers(prev => prev.filter(m => m !== marker));
        }
    };

    const clearMarkers = () => {
        if (map) {
            markers.forEach(marker => map.removeLayer(marker));
            setMarkers([]);
        }
    };

    const drawRoute = (coordinates, options = {}) => {
        if (!map) return null;

        const route = window.L.polyline(coordinates, {
            color: options.color || '#3388ff',
            weight: options.weight || 5,
            opacity: options.opacity || 0.7
        }).addTo(map);

        setRoutes(prev => [...prev, route]);

        if (options.fitBounds !== false) {
            map.fitBounds(route.getBounds());
        }

        return route;
    };

    const clearRoutes = () => {
        if (map) {
            routes.forEach(route => map.removeLayer(route));
            setRoutes([]);
        }
    };

    const calculateRoute = async (start, end, algorithm = 'dijkstra') => {
        if (!start || !end) return;

        setIsLoading(true);
        try {
            const response = await fetch('/api/routes/calculate', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    start,
                    end,
                    algorithm
                })
            });

            const data = await response.json();

            if (data.route) {
                clearRoutes();
                drawRoute(data.route.coordinates, {
                    color: '#ff3333',
                    weight: 6
                });
            }

            return data;
        } catch (error) {
            console.error('Error calculating route:', error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        return () => {
            if (map) {
                map.remove();
            }
        };
    }, [map]);

    return {
        map,
        mapRef,
        markers,
        routes,
        isLoading,
        initializeMap,
        addMarker,
        removeMarker,
        clearMarkers,
        drawRoute,
        clearRoutes,
        calculateRoute
    };
};