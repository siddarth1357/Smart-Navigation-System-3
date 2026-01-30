import React, { createContext, useContext, useReducer, useRef } from 'react';

const MapContext = createContext();

const initialState = {
    map: null,
    markers: [],
    routes: [],
    isLoading: false,
    error: null,
    center: [13.0827, 80.2707],
    zoom: 12
};

function mapReducer(state, action) {
    switch (action.type) {
        case 'SET_MAP':
            return { ...state, map: action.payload };

        case 'SET_LOADING':
            return { ...state, isLoading: action.payload };

        case 'SET_ERROR':
            return { ...state, error: action.payload, isLoading: false };

        case 'ADD_MARKER':
            return { ...state, markers: [...state.markers, action.payload] };

        case 'REMOVE_MARKER':
            return {
                ...state,
                markers: state.markers.filter(marker => marker !== action.payload)
            };

        case 'CLEAR_MARKERS':
            return { ...state, markers: [] };

        case 'ADD_ROUTE':
            return { ...state, routes: [...state.routes, action.payload] };

        case 'REMOVE_ROUTE':
            return {
                ...state,
                routes: state.routes.filter(route => route !== action.payload)
            };

        case 'CLEAR_ROUTES':
            return { ...state, routes: [] };

        case 'SET_VIEW':
            return {
                ...state,
                center: action.payload.center,
                zoom: action.payload.zoom
            };

        default:
            return state;
    }
}

export const MapProvider = ({ children }) => {
    const [state, dispatch] = useReducer(mapReducer, initialState);
    const mapRef = useRef(null);

    const initializeMap = (containerId, options = {}) => {
        if (typeof window !== 'undefined' && window.L && !state.map) {
            const map = window.L.map(containerId).setView(
                options.center || state.center,
                options.zoom || state.zoom
            );

            window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                attribution: '© OpenStreetMap contributors'
            }).addTo(map);

            dispatch({ type: 'SET_MAP', payload: map });
            return map;
        }
        return state.map;
    };

    const addMarker = (position, options = {}) => {
        if (!state.map) return null;

        const marker = window.L.marker(position, options).addTo(state.map);
        dispatch({ type: 'ADD_MARKER', payload: marker });

        if (options.fitBounds) {
            state.map.fitBounds([position]);
        }

        return marker;
    };

    const removeMarker = (marker) => {
        if (state.map && marker) {
            state.map.removeLayer(marker);
            dispatch({ type: 'REMOVE_MARKER', payload: marker });
        }
    };

    const clearMarkers = () => {
        if (state.map) {
            state.markers.forEach(marker => state.map.removeLayer(marker));
            dispatch({ type: 'CLEAR_MARKERS' });
        }
    };

    const drawRoute = (coordinates, options = {}) => {
        if (!state.map) return null;

        const route = window.L.polyline(coordinates, {
            color: options.color || '#3388ff',
            weight: options.weight || 5,
            opacity: options.opacity || 0.7
        }).addTo(state.map);

        dispatch({ type: 'ADD_ROUTE', payload: route });

        if (options.fitBounds !== false) {
            state.map.fitBounds(route.getBounds());
        }

        return route;
    };

    const removeRoute = (route) => {
        if (state.map && route) {
            state.map.removeLayer(route);
            dispatch({ type: 'REMOVE_ROUTE', payload: route });
        }
    };

    const clearRoutes = () => {
        if (state.map) {
            state.routes.forEach(route => state.map.removeLayer(route));
            dispatch({ type: 'CLEAR_ROUTES' });
        }
    };

    const setView = (center, zoom) => {
        if (state.map) {
            state.map.setView(center, zoom);
            dispatch({
                type: 'SET_VIEW',
                payload: { center, zoom }
            });
        }
    };

    const fitBounds = (bounds) => {
        if (state.map) {
            state.map.fitBounds(bounds);
        }
    };

    const getMapBounds = () => {
        if (state.map) {
            return state.map.getBounds();
        }
        return null;
    };

    const value = {
        ...state,
        mapRef,
        initializeMap,
        addMarker,
        removeMarker,
        clearMarkers,
        drawRoute,
        removeRoute,
        clearRoutes,
        setView,
        fitBounds,
        getMapBounds
    };

    return (
        <MapContext.Provider value={value}>
            {children}
        </MapContext.Provider>
    );
};

export const useMapContext = () => {
    const context = useContext(MapContext);
    if (!context) {
        throw new Error('useMapContext must be used within a MapProvider');
    }
    return context;
};