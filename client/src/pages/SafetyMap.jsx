import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import api from '../services/api';
import { ArrowLeft, AlertTriangle } from 'lucide-react';
import { Link } from 'react-router-dom';

// Fix Leaflet's default icon path issues with Vite/Webpack
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
});

L.Marker.prototype.options.icon = DefaultIcon;

// Component to recenter map when viewState changes
const RecenterMap = ({ lat, lng, zoom }) => {
  const map = useMap();
  useEffect(() => {
    map.setView([lat, lng], zoom);
  }, [lat, lng, zoom, map]);
  return null;
};

const SafetyMap = () => {
  const [viewState, setViewState] = useState({
    latitude: 40.7128,
    longitude: -74.0060,
    zoom: 13
  });
  const [reports, setReports] = useState([]);
  const [riskLevel, setRiskLevel] = useState('Low');
  
  useEffect(() => {
    fetchReports();
    // Try to get user location
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition((pos) => {
            setViewState({
                latitude: pos.coords.latitude,
                longitude: pos.coords.longitude,
                zoom: 14
            });
        });
    }
  }, []);

  const fetchReports = async () => {
    try {
      const res = await api.get('/reports');
      if (res.data.reports) {
          setReports(res.data.reports);
          setRiskLevel(res.data.meta?.riskLevel || 'Low');
      } else {
          setReports(res.data);
      }
    } catch (error) {
      console.error('Error fetching reports:', error);
    }
  };

  const getRiskColor = (level) => {
      switch(level) {
          case 'High': return 'bg-red-100 text-red-800 border-red-200';
          case 'Medium': return 'bg-orange-100 text-orange-800 border-orange-200';
          default: return 'bg-green-100 text-green-800 border-green-200';
      }
  };

  return (
    <div className="h-screen w-full relative z-0">
      <div className="absolute top-4 left-4 z-[1000] flex flex-col gap-2">
        <Link to="/" className="bg-white p-2 rounded shadow text-gray-600 flex items-center justify-center w-10 h-10 hover:bg-gray-50">
            <ArrowLeft size={20} />
        </Link>
        
        {/* Risk Indicator */}
        <div className={`p-3 rounded shadow border flex items-center gap-2 ${getRiskColor(riskLevel)}`}>
            <AlertTriangle size={18} />
            <div>
                <p className="text-xs font-bold uppercase">Area Risk</p>
                <p className="text-sm font-semibold">{riskLevel}</p>
            </div>
        </div>
      </div>

      <MapContainer 
        center={[viewState.latitude, viewState.longitude]} 
        zoom={viewState.zoom} 
        style={{ height: "100%", width: "100%" }}
        zoomControl={false}
      >
        <RecenterMap lat={viewState.latitude} lng={viewState.longitude} zoom={viewState.zoom} />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        {/* User Location Marker (Optional: Different Color) */}
        {/* We could add a specific marker for "You are here" if needed, but for now we just center */}

        {reports.map(report => (
          <Marker 
            key={report._id} 
            position={[report.location.lat, report.location.lng]}
          >
            <Popup>
              <div className="p-1 min-w-[200px]">
                <div className="flex justify-between items-start mb-1">
                    <span className={`text-xs font-bold uppercase px-2 py-0.5 rounded ${
                        report.severity === 'high' ? 'bg-red-100 text-red-800' : 
                        report.severity === 'medium' ? 'bg-orange-100 text-orange-800' : 'bg-yellow-100 text-yellow-800'
                    }`}>
                        {report.severity} Severity
                    </span>
                    <span className="text-xs text-gray-500">{new Date(report.createdAt).toLocaleDateString()}</span>
                </div>
                <p className="text-sm text-gray-800 font-medium">{report.description}</p>
                {report.location.address && (
                    <p className="text-xs text-gray-500 mt-1">{report.location.address}</p>
                )}
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
};

export default SafetyMap;
