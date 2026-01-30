import { useState, useEffect } from 'react';

export const useRouteHistory = () => {
    const [history, setHistory] = useState([]);

    useEffect(() => {
        // Load history from localStorage
        const savedHistory = localStorage.getItem('routeHistory');
        if (savedHistory) {
            setHistory(JSON.parse(savedHistory));
        }
    }, []);

    const addToHistory = (route) => {
        const newHistory = [route, ...history];
        setHistory(newHistory);
        localStorage.setItem('routeHistory', JSON.stringify(newHistory));
    };

    const clearHistory = () => {
        setHistory([]);
        localStorage.removeItem('routeHistory');
    };

    const removeFromHistory = (index) => {
        const newHistory = history.filter((_, i) => i !== index);
        setHistory(newHistory);
        localStorage.setItem('routeHistory', JSON.stringify(newHistory));
    };

    return {
        history,
        addToHistory,
        clearHistory,
        removeFromHistory
    };
};