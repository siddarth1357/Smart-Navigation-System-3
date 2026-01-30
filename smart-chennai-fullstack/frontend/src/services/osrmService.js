class OSRMService {
    constructor() {
        // OSRM API endpoint - using public OSRM server for demo
        this.baseURL = 'https://router.project-osrm.org';
    }

    async getRoute(coordinates, profile = 'driving') {
        try {
            // OSRM expects coordinates in format: longitude,latitude
            const coords = coordinates.map(coord => `${coord[1]},${coord[0]}`).join(';');
            const url = `${this.baseURL}/route/v1/${profile}/${coords}?overview=full&geometries=geojson&steps=true`;

            const response = await fetch(url);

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
            const url = `${this.baseURL}/nearest/v1/${profile}/${coordinates[1]},${coordinates[0]}?number=1`;

            const response = await fetch(url);

            if (!response.ok) {
                throw new Error(`OSRM Nearest API error: ${response.status}`);
            }

            const data = await response.json();

            if (data.code === 'Ok' && data.waypoints.length > 0) {
                return {
                    coordinates: [data.waypoints[0].location[1], data.waypoints[0].location[0]],
                    name: data.waypoints[0].name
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
            const coords = coordinates.map(coord => `${coord[1]},${coord[0]}`).join(';');
            const url = `${this.baseURL}/trip/v1/${profile}/${coords}?overview=full&geometries=geojson`;

            const response = await fetch(url);

            if (!response.ok) {
                throw new Error(`OSRM Trip API error: ${response.status}`);
            }

            const data = await response.json();

            if (data.code === 'Ok' && data.trips.length > 0) {
                return {
                    coordinates: data.trips[0].geometry.coordinates,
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