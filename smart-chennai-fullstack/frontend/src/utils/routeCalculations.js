class RouteCalculations {
    // Calculate total distance of a route
    static calculateTotalDistance(coordinates) {
        if (!coordinates || coordinates.length < 2) {
            return 0;
        }

        let totalDistance = 0;

        for (let i = 0; i < coordinates.length - 1; i++) {
            const [lat1, lon1] = coordinates[i];
            const [lat2, lon2] = coordinates[i + 1];
            totalDistance += this.calculateDistance(lat1, lon1, lat2, lon2);
        }

        return totalDistance;
    }

    // Calculate estimated travel time based on distance and speed
    static calculateTravelTime(distanceKm, averageSpeedKmh = 30) {
        // Return time in minutes
        return (distanceKm / averageSpeedKmh) * 60;
    }

    // Calculate elevation gain/loss from elevation data
    static calculateElevationProfile(elevationData) {
        if (!elevationData || elevationData.length < 2) {
            return { totalGain: 0, totalLoss: 0, maxElevation: 0, minElevation: 0 };
        }

        let totalGain = 0;
        let totalLoss = 0;
        let maxElevation = elevationData[0].elevation;
        let minElevation = elevationData[0].elevation;

        for (let i = 1; i < elevationData.length; i++) {
            const elevationDiff = elevationData[i].elevation - elevationData[i - 1].elevation;

            if (elevationDiff > 0) {
                totalGain += elevationDiff;
            } else {
                totalLoss += Math.abs(elevationDiff);
            }

            maxElevation = Math.max(maxElevation, elevationData[i].elevation);
            minElevation = Math.min(minElevation, elevationData[i].elevation);
        }

        return {
            totalGain: Math.round(totalGain),
            totalLoss: Math.round(totalLoss),
            maxElevation: Math.round(maxElevation),
            minElevation: Math.round(minElevation)
        };
    }

    // Calculate route difficulty based on distance, elevation, and terrain
    static calculateRouteDifficulty(distanceKm, elevationGain, elevationLoss, terrainType = 'urban') {
        const baseDifficulty = distanceKm * 10; // Base difficulty per km
        const elevationFactor = (elevationGain + elevationLoss) / 100; // Elevation factor
        const terrainMultiplier = this.getTerrainMultiplier(terrainType);

        const difficultyScore = (baseDifficulty + elevationFactor) * terrainMultiplier;

        return {
            score: Math.round(difficultyScore),
            level: this.getDifficultyLevel(difficultyScore),
            factors: {
                distance: baseDifficulty,
                elevation: elevationFactor,
                terrain: terrainMultiplier
            }
        };
    }

    // Get terrain multiplier for difficulty calculation
    static getTerrainMultiplier(terrainType) {
        const multipliers = {
            'urban': 1.0,
            'suburban': 1.2,
            'rural': 1.5,
            'hilly': 2.0,
            'mountain': 3.0,
            'offroad': 2.5
        };

        return multipliers[terrainType.toLowerCase()] || 1.0;
    }

    // Get difficulty level based on score
    static getDifficultyLevel(score) {
        if (score < 50) return 'Easy';
        if (score < 100) return 'Moderate';
        if (score < 200) return 'Hard';
        return 'Expert';
    }

    // Calculate fuel consumption estimate
    static calculateFuelConsumption(distanceKm, fuelEfficiency = 12, trafficFactor = 1.0) {
        // fuelEfficiency in km/liter
        const adjustedEfficiency = fuelEfficiency / trafficFactor;
        const fuelNeeded = distanceKm / adjustedEfficiency;

        return {
            liters: Math.round(fuelNeeded * 100) / 100,
            cost: Math.round(fuelNeeded * 80 * 100) / 100, // Assuming ₹80 per liter
            efficiency: adjustedEfficiency
        };
    }

    // Calculate CO2 emissions estimate
    static calculateCO2Emissions(distanceKm, vehicleType = 'car') {
        const emissionFactors = {
            'car': 0.12,      // kg CO2 per km
            'motorcycle': 0.05,
            'bus': 0.03,
            'electric': 0.02   // Lower emissions for electric vehicles
        };

        const factor = emissionFactors[vehicleType.toLowerCase()] || 0.12;
        const co2Emissions = distanceKm * factor;

        return {
            kg: Math.round(co2Emissions * 100) / 100,
            gramsPerKm: Math.round(factor * 1000)
        };
    }

    // Optimize route by removing unnecessary waypoints
    static optimizeRoute(coordinates, tolerance = 0.0001) {
        if (!coordinates || coordinates.length < 3) {
            return coordinates;
        }

        // Simplified Douglas-Peucker algorithm implementation
        const simplified = [coordinates[0]];

        for (let i = 1; i < coordinates.length - 1; i++) {
            const prev = coordinates[i - 1];
            const curr = coordinates[i];
            const next = coordinates[i + 1];

            // Calculate distance from current point to line between prev and next
            const distance = this.pointToLineDistance(curr, prev, next);

            if (distance > tolerance) {
                simplified.push(curr);
            }
        }

        simplified.push(coordinates[coordinates.length - 1]);
        return simplified;
    }

    // Calculate distance from point to line segment
    static pointToLineDistance(point, lineStart, lineEnd) {
        const [px, py] = point;
        const [x1, y1] = lineStart;
        const [x2, y2] = lineEnd;

        const A = px - x1;
        const B = py - y1;
        const C = x2 - x1;
        const D = y2 - y1;

        const dot = A * C + B * D;
        const lenSq = C * C + D * D;

        if (lenSq === 0) return Math.sqrt(A * A + B * B);

        const param = dot / lenSq;

        let xx, yy;

        if (param < 0) {
            xx = x1;
            yy = y1;
        } else if (param > 1) {
            xx = x2;
            yy = y2;
        } else {
            xx = x1 + param * C;
            yy = y1 + param * D;
        }

        const dx = px - xx;
        const dy = py - yy;

        return Math.sqrt(dx * dx + dy * dy);
    }

    // Calculate route statistics
    static calculateRouteStats(coordinates, elevationData = null) {
        const distance = this.calculateTotalDistance(coordinates);
        const time = this.calculateTravelTime(distance);

        let elevationProfile = null;
        if (elevationData) {
            elevationProfile = this.calculateElevationProfile(elevationData);
        }

        const difficulty = this.calculateRouteDifficulty(
            distance,
            elevationProfile?.totalGain || 0,
            elevationProfile?.totalLoss || 0
        );

        const fuel = this.calculateFuelConsumption(distance);
        const co2 = this.calculateCO2Emissions(distance);

        return {
            distance: Math.round(distance * 100) / 100,
            time: Math.round(time),
            elevation: elevationProfile,
            difficulty,
            fuel,
            co2,
            waypoints: coordinates.length
        };
    }

    // Generate route summary
    static generateRouteSummary(routeData) {
        const stats = this.calculateRouteStats(routeData.coordinates, routeData.elevationData);

        return {
            summary: `${stats.distance} km route taking approximately ${stats.time} minutes`,
            difficulty: `Difficulty: ${stats.difficulty.level} (${stats.difficulty.score}/200)`,
            elevation: elevationProfile ?
                `Elevation: +${elevationProfile.totalGain}m / -${elevationProfile.totalLoss}m` :
                'Elevation data not available',
            fuel: `Fuel needed: ${stats.fuel.liters}L (≈ ₹${stats.fuel.cost})`,
            co2: `CO2 emissions: ${stats.co2.kg}kg`,
            waypoints: `Waypoints: ${stats.waypoints}`
        };
    }
}

export const routeCalculations = new RouteCalculations();
export default RouteCalculations;