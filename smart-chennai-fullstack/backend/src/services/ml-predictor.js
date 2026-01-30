class MLWeightPredictor {
    constructor() {
        this.trafficPatterns = this.loadTrafficPatterns();
        this.floodProneZones = this.loadFloodProneZones();
        this.scenicRoutes = this.loadScenicRoutes();
        this.roadConditions = this.loadRoadConditions();
        this.weatherData = null;

        // Initialize with current time
        this.currentTime = new Date();
        this.currentHour = this.currentTime.getHours();
        this.currentDay = this.currentTime.getDay(); // 0 = Sunday, 6 = Saturday
    }

    loadTrafficPatterns() {
        return {
            weekday: {
                peakMorning: [7, 8, 9, 10],
                moderateDay: [11, 12, 13, 14, 15, 16],
                peakEvening: [17, 18, 19, 20],
                lightNight: [21, 22, 23, 0, 1, 2, 3, 4, 5, 6]
            },
            weekend: {
                moderateMorning: [8, 9, 10, 11],
                peakAfternoon: [12, 13, 14, 15, 16, 17],
                moderateEvening: [18, 19, 20],
                lightNight: [21, 22, 23, 0, 1, 2, 3, 4, 5, 6, 7]
            },
            heavyTrafficAreas: ['Anna Salai', 'Mount Road', 'Poonamallee High Road', 'Kathipara Junction', 'Guindy Junction', 'T Nagar', 'Parrys Corner', 'Washermanpet'],
            educationalZones: ['IIT Madras', 'Loyola College', 'Nandanam', 'Saidapet', 'Egmore']
        };
    }

    loadFloodProneZones() {
        return {
            highRisk: [
                { name: 'Kotturpuram', area: 'kt1-kt3', risk: 0.9 },
                { name: 'Velachery', area: 'vc1-vc3', risk: 0.8 },
                { name: 'Adyar River Bank', area: 'ad1-ad5', risk: 0.7 },
                { name: 'Mylapore Tank', area: 'ml2', risk: 0.6 },
                { name: 'Perungudi', area: 'pm1-pm2', risk: 0.5 }
            ],
            mediumRisk: [
                { name: 'Thiruvanmiyur', area: 'tj1-tj3', risk: 0.4 },
                { name: 'Besant Nagar', area: 'be1-be3', risk: 0.3 },
                { name: 'Mandaveli', area: 'mnr1-mnr2', risk: 0.3 }
            ],
            monthlyRisk: {
                10: 0.6, 11: 0.8, 12: 0.7, 1: 0.3, 2: 0.2, 3: 0.1, 4: 0.1, 5: 0.2, 6: 0.3, 7: 0.4, 8: 0.5, 9: 0.4
            }
        };
    }

    loadScenicRoutes() {
        return {
            coastalRoutes: ['Kamraj Salai', 'COASTAL SCENIC DRIVE', 'Beach Road', 'COASTAL HERITAGE ROUTE', 'Elliot\'s Beach Road'],
            parkRoutes: ['Guindy National Park', 'Panagal Park', 'KK Nagar Park', 'Race Course Road'],
            heritageRoutes: ['Santhome High Road', 'Fort St George', 'Cathedral Road', 'Mylapore Temple Streets'],
            scenicKeywords: ['beach', 'park', 'garden', 'lake', 'river', 'coastal', 'scenic', 'heritage', 'view']
        };
    }

    loadRoadConditions() {
        return {
            expressways: { names: ['EXPRESS', 'HIGHWAY', 'BYPASS', 'FLYOVER', 'ECR', 'OMR'], speedFactor: 0.7, reliability: 0.9 },
            arterialRoads: { names: ['Anna Salai', 'Mount Road', 'Poonamallee', 'Rajaji Salai', 'GST Road'], speedFactor: 1.0, reliability: 0.8 },
            commercialStreets: { names: ['Pondy Bazaar', 'Usman Road', 'Ranganathan Street', 'Parrys'], speedFactor: 1.3, reliability: 0.7 },
            residentialStreets: { names: ['Church Road', 'Tank Road', 'Colony', 'Nagar'], speedFactor: 1.1, reliability: 0.85 },
            poorConditionRoads: ['Triplicane', 'Royapuram', 'Washermanpet', 'Tondiarpet', 'Perungudi Interior']
        };
    }

    predictWeight(edge, currentTime = new Date(), userPreferences = {}) {
        const baseWeight = edge.weight || 1.0;
        const hour = currentTime.getHours();
        const day = currentTime.getDay();
        const month = currentTime.getMonth() + 1;

        let trafficFactor = 1.0;
        let scenicFactor = 1.0;
        let floodFactor = 1.0;
        let roadConditionFactor = 1.0;
        let weatherFactor = 1.0;

        const isWeekday = day >= 1 && day <= 5;
        const trafficPattern = isWeekday ? this.trafficPatterns.weekday : this.trafficPatterns.weekend;

        if (trafficPattern.peakMorning.includes(hour)) trafficFactor = 1.8;
        else if (trafficPattern.peakEvening.includes(hour)) trafficFactor = 1.7;
        else if (trafficPattern.moderateDay.includes(hour)) trafficFactor = 1.3;
        else trafficFactor = 0.9;

        const roadName = edge.road_name || '';
        if (this.trafficPatterns.heavyTrafficAreas.some(area => roadName.includes(area))) trafficFactor *= 1.2;

        if (this.isScenicRoute(roadName, edge.road_type)) scenicFactor = 0.7;

        const floodRisk = this.calculateFloodRisk(edge, month);
        if (floodRisk > 0.3) floodFactor = 1.0 + (floodRisk * 2);

        roadConditionFactor = this.analyzeRoadCondition(roadName);

        if (userPreferences.avoidTraffic && trafficFactor > 1.2) trafficFactor *= 1.3;
        if (userPreferences.preferScenic && scenicFactor < 1.0) scenicFactor *= 0.8;
        if (userPreferences.avoidFloodZones && floodRisk > 0.2) floodFactor *= 1.5;

        let finalWeight = baseWeight * trafficFactor * scenicFactor * floodFactor * roadConditionFactor * weatherFactor;
        finalWeight = Math.max(finalWeight, 0.1);

        return {
            value: finalWeight,
            factors: { traffic: trafficFactor, scenic: scenicFactor, flood: floodFactor, roadCondition: roadConditionFactor, weather: weatherFactor, finalMultiplier: finalWeight / baseWeight }
        };
    }

    isScenicRoute(roadName, roadType) {
        const name = roadName || '';
        const type = roadType || '';
        const hasScenicName = this.scenicRoutes.scenicKeywords.some(keyword => name.toLowerCase().includes(keyword.toLowerCase()));
        const isCoastalRoute = this.scenicRoutes.coastalRoutes.some(route => name.includes(route));
        const isParkRoute = this.scenicRoutes.parkRoutes.some(route => name.includes(route));
        const isHeritageRoute = this.scenicRoutes.heritageRoutes.some(route => name.includes(route));
        const isScenicType = type === 'scenic' || type === 'beach_road' || type === 'heritage';
        return hasScenicName || isCoastalRoute || isParkRoute || isHeritageRoute || isScenicType;
    }

    calculateFloodRisk(edge, currentMonth) {
        const roadName = edge.road_name || '';
        const roadType = edge.road_type || '';
        const fromNode = edge.from || '';
        const toNode = edge.to || '';
        let floodRisk = 0;
        if (roadType === 'flood_prone') floodRisk = edge.flood_risk || 0.7;
        this.floodProneZones.highRisk.forEach(zone => { if (fromNode.includes(zone.area) || toNode.includes(zone.area)) floodRisk = Math.max(floodRisk, zone.risk); });
        const monthlyRisk = this.floodProneZones.monthlyRisk[currentMonth] || 0.1;
        floodRisk *= monthlyRisk;
        return Math.min(floodRisk, 1.0);
    }

    analyzeRoadCondition(roadName) {
        const name = roadName || '';
        if (this.roadConditions.expressways.names.some(expr => name.includes(expr))) return this.roadConditions.expressways.speedFactor;
        if (this.roadConditions.poorConditionRoads.some(poor => name.includes(poor))) return 1.4;
        return 1.0;
    }
}

export default new MLWeightPredictor();