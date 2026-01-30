# Smart Navigation System

A comprehensive navigation system built with React frontend and Node.js backend, featuring multiple routing algorithms and OSM integration.

## Features

- **Multiple Routing Algorithms**: BFS, DFS, Dijkstra, and Smart routing
- **OSM Integration**: Real-time routing via OpenStreetMap and OSRM
- **Algorithm Comparison**: Compare different routing algorithms side-by-side
- **Interactive Map**: Leaflet-based map interface with routing visualization
- **Route History**: Save and manage routing history and favorites
- **Smart Preferences**: Traffic avoidance, scenic routes, and flood zone detection

## Tech Stack

### Frontend
- React 18
- Leaflet for mapping
- Lucide React for icons
- Framer Motion for animations
- React Router for navigation

### Backend
- Node.js with Express
- MongoDB (with Mongoose)
- Axios for HTTP requests
- CORS for cross-origin requests

## Installation

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Backend Setup
```bash
cd smart-chennai-fullstack/backend
npm install
npm run dev
```

### Frontend Setup
```bash
cd smart-chennai-fullstack/frontend
npm install
npm start
```

## Quick Start

1. **Clone the repository**
   ```bash
   git clone https://github.com/siddarth1357/Smart-Navigation-System-3.git
   cd Smart-Navigation-System-3
   ```

2. **Install dependencies**
   ```bash
   # Install backend dependencies
   cd smart-chennai-fullstack/backend
   npm install
   
   # Install frontend dependencies
   cd ../frontend
   npm install
   ```

3. **Start the application**
   ```bash
   # Option 1: Use the batch file (Windows)
   ./Start_Project.bat
   
   # Option 2: Start manually
   # Terminal 1: Start backend
   cd smart-chennai-fullstack/backend
   npm run dev
   
   # Terminal 2: Start frontend
   cd smart-chennai-fullstack/frontend
   npm start
   ```

4. **Access the application**
   - Frontend: http://localhost:3001
   - Backend API: http://localhost:5002

## Project Structure

```
smart-chennai-fullstack/
├── backend/
│   ├── src/
│   │   ├── app.js              # Main server file
│   │   ├── controllers/        # Route controllers
│   │   ├── routes/            # API route definitions
│   │   ├── services/          # Business logic
│   │   └── models/            # Data models
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── App.js             # Main React component
│   │   ├── components/        # React components
│   │   ├── services/          # API service calls
│   │   └── utils/             # Utility functions
│   ├── public/
│   └── package.json
└── Start_Project.bat          # Windows launcher script
```

## API Endpoints

### Backend API (Port 5002)

- `GET /health` - Health check
- `GET /api/routes/nodes` - Get all nodes
- `POST /api/routes/calculate` - Calculate route using local graph
- `POST /api/routes/osm` - Calculate route using OSM
- `POST /api/routes/compare` - Compare all algorithms

### Frontend Proxy (Port 3001)

The frontend proxies API requests to the backend:
- `/api/*` → `http://localhost:5002/*`

## Usage

1. **Open the application** in your browser at http://localhost:3001
2. **Set start and end points** by clicking on the map or using the search input
3. **Select routing algorithm** (BFS, DFS, Dijkstra, Smart)
4. **Configure preferences** (avoid traffic, scenic routes, flood zones)
5. **Calculate route** and view the results on the map
6. **Compare algorithms** to see different route options
7. **Save routes** to history and favorites for future

## Screenshots

[Add screenshots here when you upload]

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

[Add your license information here]

## Contact

For support or questions, please open an issue in the repository.