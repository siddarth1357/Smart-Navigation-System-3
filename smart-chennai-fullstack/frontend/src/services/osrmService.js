class OSRMService {
    constructor() {
        // Using backend proxy for OSRM routing
        this.baseURL = 'http://localhost:5002/api/osm';
    }

    async getRoute(coordinates, profile = 'driving') {
        try {
            // OSRM expects coordinates in format: longitude,latitude
            const url = `${this.baseURL}/route`;
            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    coordinates: coordinates.map(coord => [coord[1], coord[0]])
                })
            });

            if (!response.ok) {
                throw new Error(`OSRM API error: ${response.status}`);
            }

            const data = await response.json();

            if (data.code === 'Ok' && data.routes.length > 0) {
                return {
                    coordinates: data.routes[0].geometry.coordinates,
                    distance: data.routes[0].distance,
                    duration: data.routes[0].duration,
                    steps: data.routes[0].legs[0].steps
                };
            } else {
                throw new Error('No route found');
            }
        } catch (error) {
            console.error('OSRM service error:', error);
            throw error;
        }
    }

    async getNearestPoint(coordinates, profile = 'driving') {
        try {
            const url = `${this.baseURL}/nearest`;
            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    coordinate: [coordinates[1], coordinates[0]] // lng, lat
                })
            });

            if (!response.ok) {
                throw new Error(`OSRM Nearest API error: ${response.status}`);
            }

            const data = await response.json();

            if (data.success) {
                return {
                    coordinates: [data.location[1], data.location[0]],
                    name: data.name || ""
                };
            } else {
                throw new Error('No nearest point found');
            }
        } catch (error) {
            console.error('OSRM nearest service error:', error);
            throw error;
        }
    }

    async getTrip(coordinates, profile = 'driving') {
        try {
            const url = `${this.baseURL}/trip`;
            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    coordinates: coordinates.map(coord => [coord[1], coord[0]])
                })
            });

            if (!response.ok) {
                throw new Error(`OSRM Trip API error: ${response.status}`);
            }

            const data = await response.json();

            if (data.success) {
                return {
                    coordinates: data.trip.coordinates,
                    distance: data.trips[0].distance,
                    duration: data.trips[0].duration
                };
            } else {
                throw new Error('No trip found');
            }
        } catch (error) {
            console.error('OSRM trip service error:', error);
            throw error;
        }
    }
}

export const osrmService = new OSRMService();
export default osrmService;