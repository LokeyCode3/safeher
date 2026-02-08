import React, { useState, useEffect } from 'react';
import Map, { Marker, Popup, NavigationControl, GeolocateControl } from 'react-map-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import api from '../services/api';
import { ArrowLeft, MapPin, AlertTriangle } from 'lucide-react';
import { Link } from 'react-router-dom';

const SafetyMap = () => {
  const [viewState, setViewState] = useState({
    latitude: 40.7128,
    longitude: -74.0060,
    zoom: 12
  });
  const [reports, setReports] = useState([]);
  const [riskLevel, setRiskLevel] = useState('Low');
  const [selectedReport, setSelectedReport] = useState(null);
  
  // You can get a free token from Mapbox.com
  const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_TOKEN;

  useEffect(() => {
    fetchReports();
    // Try to get user location
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition((pos) => {
            setViewState({
                ...viewState,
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
      // Handle new response format { reports, meta }
      if (res.data.reports) {
          setReports(res.data.reports);
          setRiskLevel(res.data.meta?.riskLevel || 'Low');
      } else {
          // Fallback for array format
          setReports(res.data);
      }
    } catch (error) {
      console.error('Error fetching reports:', error);
    }
  };

  const getSeverityColor = (severity) => {
      switch(severity) {
          case 'high': return 'text-red-600';
          case 'medium': return 'text-orange-500';
          case 'low': return 'text-yellow-500';
          default: return 'text-blue-500';
      }
  };

  const getRiskColor = (level) => {
      switch(level) {
          case 'High': return 'bg-red-100 text-red-800 border-red-200';
          case 'Medium': return 'bg-orange-100 text-orange-800 border-orange-200';
          default: return 'bg-green-100 text-green-800 border-green-200';
      }
  };

  if (!MAPBOX_TOKEN) {
      return (
          <div className="min-h-screen flex flex-col items-center justify-center p-4 text-center">
              <Link to="/" className="absolute top-4 left-4 text-gray-600"><ArrowLeft /></Link>
              <h2 className="text-xl font-bold mb-2">Mapbox Token Missing</h2>
              <p className="max-w-md text-gray-600">
                  To view the Safety Map, please add your Mapbox Access Token to the <code className="bg-gray-200 p-1 rounded">.env.local</code> file in the client directory as <code className="bg-gray-200 p-1 rounded">VITE_MAPBOX_TOKEN=your_token_here</code>.
              </p>
              <div className="mt-8 w-full max-w-md bg-gray-100 p-4 rounded text-left">
                  <h3 className="font-bold mb-2">Recent Reports (List View):</h3>
                  {reports.length === 0 ? <p>No reports found.</p> : (
                      <ul className="space-y-2">
                          {reports.map(r => (
                              <li key={r._id} className="bg-white p-2 rounded shadow">
                                  <span className={`font-bold uppercase text-xs ${getSeverityColor(r.severity)}`}>{r.severity}</span>
                                  <p className="text-sm">{r.description}</p>
                              </li>
                          ))}
                      </ul>
                  )}
              </div>
          </div>
      );
  }

  return (
    <div className="h-screen w-full relative">
      <div className="absolute top-4 left-4 z-10 flex flex-col gap-2">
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

      <Map
        {...viewState}
        onMove={evt => setViewState(evt.viewState)}
        style={{width: '100%', height: '100%'}}
        mapStyle="mapbox://styles/mapbox/streets-v11"
        mapboxAccessToken={MAPBOX_TOKEN}
      >
        <GeolocateControl position="top-right" />
        <NavigationControl position="top-right" />

        {reports.map(report => (
          <Marker
            key={report._id}
            latitude={report.location.lat}
            longitude={report.location.lng}
            anchor="bottom"
            onClick={e => {
              e.originalEvent.stopPropagation();
              setSelectedReport(report);
            }}
          >
            <MapPin className={`${getSeverityColor(report.severity)} filter drop-shadow-md cursor-pointer hover:scale-110 transition-transform`} size={30} fill="currentColor" />
          </Marker>
        ))}

        {selectedReport && (
          <Popup
            latitude={selectedReport.location.lat}
            longitude={selectedReport.location.lng}
            anchor="top"
            onClose={() => setSelectedReport(null)}
            closeOnClick={false}
          >
            <div className="p-1 min-w-[200px]">
              <div className="flex justify-between items-start mb-1">
                  <span className={`text-xs font-bold uppercase px-2 py-0.5 rounded ${
                      selectedReport.severity === 'high' ? 'bg-red-100 text-red-800' : 
                      selectedReport.severity === 'medium' ? 'bg-orange-100 text-orange-800' : 'bg-yellow-100 text-yellow-800'
                  }`}>
                      {selectedReport.severity} Severity
                  </span>
                  <span className="text-xs text-gray-500">{new Date(selectedReport.createdAt).toLocaleDateString()}</span>
              </div>
              <p className="text-sm text-gray-800 font-medium">{selectedReport.description}</p>
              {selectedReport.location.address && (
                  <p className="text-xs text-gray-500 mt-1">{selectedReport.location.address}</p>
              )}
            </div>
          </Popup>
        )}
      </Map>
    </div>
  );
};

export default SafetyMap;
