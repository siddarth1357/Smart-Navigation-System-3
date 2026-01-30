class GeocodingService {
    constructor() {
        // Using OpenStreetMap Nominatim API for geocoding
        this.baseURL = 'https://nominatim.openstreetmap.org';
    }

    async geocode(address, bounds = null) {
        try {
            const params = new URLSearchParams({
                q: address,
                format: 'json',
                limit: 1,
                addressdetails: 1
            });

            if (bounds) {
                params.append('viewbox', `${bounds[0]},${bounds[1]},${bounds[2]},${bounds[3]}`);
                params.append('bounded', 1);
            }

            const response = await fetch(`${this.baseURL}/search?${params}`);

            if (!response.ok) {
                throw new Error(`Geocoding API error: ${response.status}`);
            }

            const data = await response.json();

            if (data && data.length > 0) {
                return {
                    latitude: parseFloat(data[0].lat),
                    longitude: parseFloat(data[0].lon),
                    displayName: data[0].display_name,
                    address: data[0].address,
                    boundingbox: data[0].boundingbox
                };
            } else {
                throw new Error('Location not found');
            }
        } catch (error) {
            console.error('Geocoding error:', error);
            throw error;
        }
    }

    async reverseGeocode(latitude, longitude) {
        try {
            const params = new URLSearchParams({
                lat: latitude.toString(),
                lon: longitude.toString(),
                format: 'json',
                addressdetails: 1
            });

            const response = await fetch(`${this.baseURL}/reverse?${params}`);

            if (!response.ok) {
                throw new Error(`Reverse geocoding API error: ${response.status}`);
            }

            const data = await response.json();

            if (data && data.address) {
                return {
                    latitude,
                    longitude,
                    displayName: data.display_name,
                    address: data.address
                };
            } else {
                throw new Error('Address not found');
            }
        } catch (error) {
            console.error('Reverse geocoding error:', error);
            throw error;
        }
    }

    // Calculate distance between two coordinates using Haversine formula
    static calculateDistance(lat1, lon1, lat2, lon2) {
        const R = 6371; // Earth's radius in kilometers
        const dLat = this.deg2rad(lat2 - lat1);
        const dLon = this.deg2rad(lon2 - lon1);
        const a =
            Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(this.deg2rad(lat1)) * Math.cos(this.deg2rad(lat2)) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c; // Distance in kilometers
    }

    // Convert degrees to radians
    static deg2rad(deg) {
        return deg * (Math.PI / 180);
    }

    // Convert radians to degrees
    static rad2deg(rad) {
        return rad * (180 / Math.PI);
    }

    // Format coordinates for display
    static formatCoordinates(lat, lon) {
        const latDir = lat >= 0 ? 'N' : 'S';
        const lonDir = lon >= 0 ? 'E' : 'W';
        return `${Math.abs(lat).toFixed(6)}° ${latDir}, ${Math.abs(lon).toFixed(6)}° ${lonDir}`;
    }

    // Validate if coordinates are within bounds
    static validateCoordinates(lat, lon, bounds) {
        if (!bounds) return true;

        const [minLat, minLon, maxLat, maxLon] = bounds;
        return lat >= minLat && lat <= maxLat && lon >= minLon && lon <= maxLon;
    }

    // Get bounding box from coordinates and radius (in kilometers)
    static getBoundsFromCenter(lat, lon, radiusKm) {
        const latChange = radiusKm / 111.2; // Approximate degrees per km for latitude
        const lonChange = radiusKm / (111.2 * Math.cos(this.deg2rad(lat))); // Adjust for longitude

        return [
            lat - latChange, // minLat
            lon - lonChange, // minLon
            lat + latChange, // maxLat
            lon + lonChange  // maxLon
        ];
    }
}

export const geocodingService = new GeocodingService();
export default geocodingService;