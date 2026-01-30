import { useState, useCallback } from 'react';

export const useAlgorithmComparison = () => {
    const [comparisons, setComparisons] = useState([]);
    const [isComparing, setIsComparing] = useState(false);

    const compareAlgorithms = useCallback(async (start, end, algorithms) => {
        setIsComparing(true);
        const results = [];

        try {
            for (const algorithm of algorithms) {
                const startTime = performance.now();

                // Simulate API call to backend for route calculation
                const response = await fetch('/api/routes/compare', {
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
                const endTime = performance.now();

                results.push({
                    algorithm,
                    route: data.route,
                    time: endTime - startTime,
                    distance: data.distance,
                    duration: data.duration
                });
            }

            setComparisons(results);
        } catch (error) {
            console.error('Error comparing algorithms:', error);
        } finally {
            setIsComparing(false);
        }
    }, []);

    const clearComparisons = useCallback(() => {
        setComparisons([]);
    }, []);

    return {
        comparisons,
        isComparing,
        compareAlgorithms,
        clearComparisons
    };
};