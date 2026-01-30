import React, { createContext, useContext, useReducer } from 'react';

const RouteContext = createContext();

const initialState = {
    routes: [],
    currentRoute: null,
    isLoading: false,
    error: null,
    history: []
};

function routeReducer(state, action) {
    switch (action.type) {
        case 'SET_LOADING':
            return { ...state, isLoading: action.payload };

        case 'SET_ERROR':
            return { ...state, error: action.payload, isLoading: false };

        case 'SET_CURRENT_ROUTE':
            return {
                ...state,
                currentRoute: action.payload,
                isLoading: false,
                error: null
            };

        case 'ADD_ROUTE':
            return {
                ...state,
                routes: [...state.routes, action.payload],
                isLoading: false,
                error: null
            };

        case 'CLEAR_ROUTES':
            return { ...state, routes: [], currentRoute: null };

        case 'ADD_TO_HISTORY':
            return {
                ...state,
                history: [action.payload, ...state.history]
            };

        case 'CLEAR_HISTORY':
            return { ...state, history: [] };

        default:
            return state;
    }
}

export const RouteProvider = ({ children }) => {
    const [state, dispatch] = useReducer(routeReducer, initialState);

    const calculateRoute = async (start, end, algorithm = 'dijkstra') => {
        dispatch({ type: 'SET_LOADING', payload: true });
        dispatch({ type: 'SET_ERROR', payload: null });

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

            if (!response.ok) {
                throw new Error('Failed to calculate route');
            }

            const routeData = await response.json();

            dispatch({ type: 'SET_CURRENT_ROUTE', payload: routeData });
            dispatch({
                type: 'ADD_TO_HISTORY',
                payload: {
                    start,
                    end,
                    algorithm,
                    timestamp: new Date().toISOString()
                }
            });

            return routeData;
        } catch (error) {
            dispatch({ type: 'SET_ERROR', payload: error.message });
            throw error;
        }
    };

    const compareRoutes = async (start, end, algorithms) => {
        dispatch({ type: 'SET_LOADING', payload: true });
        dispatch({ type: 'SET_ERROR', payload: null });

        try {
            const response = await fetch('/api/routes/compare', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    start,
                    end,
                    algorithms
                })
            });

            if (!response.ok) {
                throw new Error('Failed to compare routes');
            }

            const comparisonData = await response.json();
            dispatch({ type: 'SET_LOADING', payload: false });

            return comparisonData;
        } catch (error) {
            dispatch({ type: 'SET_ERROR', payload: error.message });
            throw error;
        }
    };

    const clearRoutes = () => {
        dispatch({ type: 'CLEAR_ROUTES' });
    };

    const clearHistory = () => {
        dispatch({ type: 'CLEAR_HISTORY' });
    };

    const value = {
        ...state,
        calculateRoute,
        compareRoutes,
        clearRoutes,
        clearHistory
    };

    return (
        <RouteContext.Provider value={value}>
            {children}
        </RouteContext.Provider>
    );
};

export const useRouteContext = () => {
    const context = useContext(RouteContext);
    if (!context) {
        throw new Error('useRouteContext must be used within a RouteProvider');
    }
    return context;
};