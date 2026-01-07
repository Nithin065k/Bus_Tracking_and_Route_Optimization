import { MapContainer, TileLayer, Polyline, Marker, Popup, Circle } from "react-leaflet"
import L from "leaflet"
import "leaflet/dist/leaflet.css"
import "./MapView.css"

// Custom marker icon for waypoints
const waypointIcon = L.divIcon({
  className: "custom-waypoint-icon",
  html: '<div class="waypoint-marker"></div>',
  iconSize: [20, 20],
  iconAnchor: [10, 10],
})

const OptimizedMapView = ({ routeData, showShortestPath, showTraffic, trafficCondition, optimizationGoal }) => {
  if (!routeData || !routeData.waypoints || routeData.waypoints.length === 0) {
    return (
      <div className="map-placeholder">
        <p>No route data available. Please select a route with waypoints.</p>
      </div>
    )
  }

  // Sort waypoints by order
  const sortedWaypoints = [...routeData.waypoints].sort((a, b) => a.order - b.order)

  // Create coordinates array for the normal route
  const normalRouteCoords = sortedWaypoints.map((wp) => [wp.lat, wp.lng])

  // Generate optimized/shortest path (simulated optimization)
  const optimizedRouteCoords = generateOptimizedRoute(sortedWaypoints, optimizationGoal)

  // Generate traffic hotspots based on traffic condition
  const trafficHotspots = generateTrafficHotspots(normalRouteCoords, trafficCondition)

  // Calculate center of the map
  const centerLat = sortedWaypoints.reduce((sum, wp) => sum + wp.lat, 0) / sortedWaypoints.length
  const centerLng = sortedWaypoints.reduce((sum, wp) => sum + wp.lng, 0) / sortedWaypoints.length

  return (
    <div className="optimized-map-container">
      <div className="map-legend">
        <div className="legend-item">
          <div className="legend-line normal-route"></div>
          <span>Normal Route</span>
        </div>
        {showShortestPath && (
          <div className="legend-item">
            <div className="legend-line optimized-route"></div>
            <span>Optimized Route</span>
          </div>
        )}
        {showTraffic && (
          <div className="legend-item">
            <div className="legend-circle traffic-indicator"></div>
            <span>Traffic Zones</span>
          </div>
        )}
      </div>

      <MapContainer center={[centerLat, centerLng]} zoom={12} className="route-map-container" scrollWheelZoom={true}>
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="http://osm.org/copyright">OpenStreetMap</a> contributors'
        />

        {/* Traffic overlay circles */}
        {showTraffic &&
          trafficHotspots.map((hotspot, index) => (
            <Circle
              key={`traffic-${index}`}
              center={hotspot.position}
              radius={hotspot.radius}
              pathOptions={{
                color: hotspot.color,
                fillColor: hotspot.color,
                fillOpacity: 0.3,
                weight: 2,
              }}
            >
              <Popup>
                <div className="traffic-popup">
                  <strong>Traffic Zone</strong>
                  <br />
                  Congestion: {hotspot.level}
                  <br />
                  Delay: +{hotspot.delay} min
                </div>
              </Popup>
            </Circle>
          ))}

        {/* Normal route polyline */}
        <Polyline
          positions={normalRouteCoords}
          pathOptions={{
            color: "#3498db",
            weight: 5,
            opacity: showShortestPath ? 0.5 : 0.8,
            dashArray: showShortestPath ? "10, 10" : null,
          }}
        >
          <Popup>
            <div className="route-popup">
              <strong>Normal Route</strong>
              <br />
              Total Stops: {sortedWaypoints.length}
            </div>
          </Popup>
        </Polyline>

        {/* Optimized/shortest route polyline */}
        {showShortestPath && (
          <Polyline
            positions={optimizedRouteCoords}
            pathOptions={{
              color: "#27ae60",
              weight: 6,
              opacity: 0.8,
            }}
          >
            <Popup>
              <div className="route-popup">
                <strong>Optimized Route</strong>
                <br />
                Optimization: {optimizationGoal}
                <br />
                Estimated savings: 15-20%
              </div>
            </Popup>
          </Polyline>
        )}

        {/* Waypoint markers */}
        {sortedWaypoints.map((waypoint, index) => (
          <Marker key={`waypoint-${index}`} position={[waypoint.lat, waypoint.lng]} icon={waypointIcon}>
            <Popup>
              <div className="waypoint-popup">
                <strong>Stop {index + 1}</strong>
                <br />
                {waypoint.name}
                <br />
                <small>
                  Lat: {waypoint.lat.toFixed(4)}, Lng: {waypoint.lng.toFixed(4)}
                </small>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  )
}

// Helper function to generate optimized route
function generateOptimizedRoute(waypoints, optimizationGoal) {
  // Simulate optimization by creating a slightly different path
  // In a real app, this would use a routing API like Google Directions or OSRM
  const optimized = []

  for (let i = 0; i < waypoints.length; i++) {
    const wp = waypoints[i]

    // Add the main waypoint
    optimized.push([wp.lat, wp.lng])

    // Add intermediate optimized points between waypoints
    if (i < waypoints.length - 1) {
      const nextWp = waypoints[i + 1]

      // Create a curved path that simulates route optimization
      const midLat = (wp.lat + nextWp.lat) / 2
      const midLng = (wp.lng + nextWp.lng) / 2

      // Apply optimization offset based on goal
      const offset = optimizationGoal === "distance" ? 0.003 : 0.005

      optimized.push([midLat + offset, midLng - offset])
    }
  }

  return optimized
}

// Helper function to generate traffic hotspots
function generateTrafficHotspots(routeCoords, trafficCondition) {
  const hotspots = []

  // Determine number of hotspots based on traffic condition
  const hotspotCount =
    {
      light: 2,
      normal: 4,
      heavy: 6,
    }[trafficCondition] || 3

  // Determine traffic intensity colors
  const trafficColors = {
    light: "#f39c12",
    normal: "#e67e22",
    heavy: "#e74c3c",
  }

  for (let i = 0; i < hotspotCount; i++) {
    const index = Math.floor((routeCoords.length / (hotspotCount + 1)) * (i + 1))

    if (index < routeCoords.length) {
      const position = routeCoords[index]

      hotspots.push({
        position,
        radius: trafficCondition === "heavy" ? 800 : trafficCondition === "normal" ? 500 : 300,
        color: trafficColors[trafficCondition],
        level: trafficCondition.charAt(0).toUpperCase() + trafficCondition.slice(1),
        delay: trafficCondition === "heavy" ? 8 : trafficCondition === "normal" ? 4 : 2,
      })
    }
  }

  return hotspots
}

export default OptimizedMapView
