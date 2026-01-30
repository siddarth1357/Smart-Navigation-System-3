const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

class ApiService {
    constructor() {
        this.baseURL = API_BASE_URL;
    }

    async request(endpoint, options = {}) {
        const url = `${this.baseURL}${endpoint}`;
        const config = {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            },
            ...options
        };

        try {
            const response = await fetch(url, config);

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            return await response.json();
        } catch (error) {
            console.error('API request failed:', error);
            throw error;
        }
    }

    // Route calculation
    async calculateRoute(start, end, algorithm = 'dijkstra') {
        return this.request('/routes/calculate', {
            method: 'POST',
            body: JSON.stringify({
                start,
                end,
                algorithm
            })
        });
    }

    // Route comparison
    async compareRoutes(start, end, algorithms) {
        return this.request('/routes/compare', {
            method: 'POST',
            body: JSON.stringify({
                start,
                end,
                algorithms
            })
        });
    }

    // Get route history
    async getRouteHistory() {
        return this.request('/routes/history');
    }

    // Clear route history
    async clearRouteHistory() {
        return this.request('/routes/history', {
            method: 'DELETE'
        });
    }

    // Get traffic data
    async getTrafficData(bounds) {
        return this.request('/traffic', {
            method: 'POST',
            body: JSON.stringify({ bounds })
        });
    }

    // Get POI data
    async getPOIData(bounds, categories = []) {
        return this.request('/poi', {
            method: 'POST',
            body: JSON.stringify({ bounds, categories })
        });
    }

    // Get weather data
    async getWeatherData(coordinates) {
        return this.request('/weather', {
            method: 'POST',
            body: JSON.stringify({ coordinates })
        });
    }
}

export const apiService = new ApiService();
export default apiService;