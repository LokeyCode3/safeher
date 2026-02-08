import React, { useState, useEffect, useRef } from 'react';
import api from '../services/api';
import { ArrowLeft, ShieldCheck, AlertTriangle } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import io from 'socket.io-client';

const SOS = () => {
  const [isActive, setIsActive] = useState(false);
  const [sosId, setSosId] = useState(null);
  const [location, setLocation] = useState(null);
  const [error, setError] = useState(null);
  const socketRef = useRef();
  const watchIdRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    // Initialize Socket
    socketRef.current = io('http://localhost:5001');
    
    // Check for active SOS on mount
    checkActiveSOS();

    return () => {
      if (socketRef.current) socketRef.current.disconnect();
      if (watchIdRef.current) navigator.geolocation.clearWatch(watchIdRef.current);
    };
  }, []);

  const checkActiveSOS = async () => {
    try {
      const res = await api.get('/sos/active');
      if (res.data) {
        setSosId(res.data._id);
        setIsActive(true);
        startTracking(res.data._id);
      }
    } catch (error) {
      console.error('Error checking active SOS:', error);
    }
  };

  const startTracking = (currentSosId) => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported');
      return;
    }

    // Join the socket room
    socketRef.current.emit('join_sos', currentSosId);

    watchIdRef.current = navigator.geolocation.watchPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        setLocation({ lat: latitude, lng: longitude });

        // Emit to socket
        socketRef.current.emit('send_location', {
          sosId: currentSosId,
          location: { lat: latitude, lng: longitude },
          timestamp: new Date()
        });

        // Update backend (throttled in a real app, but here we do it)
        // To avoid flooding the API, we might want to do this less frequently than the socket
        // For MVP, let's just do it. Or maybe only socket for realtime and API every 10s?
        // Let's stick to simple implementation: update backend on every significant move or interval.
        // For simplicity, I'll update backend here too, but normally you'd throttle this.
        try {
            await api.put('/sos/location', { sosId: currentSosId, lat: latitude, lng: longitude });
        } catch (err) {
            console.error("Failed to update location to DB", err);
        }
      },
      (err) => setError(err.message),
      { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
    );
  };

  const handleStartSOS = async () => {
    console.log("SOS Button Clicked");
    setError(null);
    if (!navigator.geolocation) {
        console.error("Geolocation not supported");
        setError("Geolocation not supported");
        return;
    }

    console.log("Requesting geolocation...");
    
    // Helper to get position with promise
    const getPosition = (options) => {
        return new Promise((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(resolve, reject, options);
        });
    };

    try {
        let position;
        let lat = null;
        let lng = null;

        try {
            // Try high accuracy first
            console.log("Trying high accuracy geolocation...");
            position = await getPosition({ enableHighAccuracy: true, timeout: 5000, maximumAge: 0 });
        } catch (highAccuracyErr) {
            console.warn("High accuracy geolocation failed, trying low accuracy...", highAccuracyErr);
            try {
                 // Fallback to low accuracy
                 position = await getPosition({ enableHighAccuracy: false, timeout: 10000, maximumAge: 0 });
            } catch (lowAccuracyErr) {
                 console.warn("Low accuracy geolocation failed", lowAccuracyErr);
                 // Proceed without location
            }
        }

        if (position && position.coords) {
             console.log("Location obtained:", position.coords);
             lat = position.coords.latitude;
             lng = position.coords.longitude;
        } else {
             console.warn("Proceeding with SOS without location.");
        }
        
        console.log("Sending SOS request...");
        const res = await api.post('/sos', { lat, lng });
        console.log("SOS created:", res.data);
        
        setSosId(res.data._id);
        setIsActive(true);
        if (lat && lng) {
            startTracking(res.data._id);
        }
        
    } catch (err) {
        console.error("SOS Start Error:", err);
        
        if (err.code === 1) { // PERMISSION_DENIED
            setError("Location permission denied. Please enable location services in your browser settings.");
        } else if (err.code === 2) { // POSITION_UNAVAILABLE
            setError("Location unavailable. Please check your GPS signal.");
        } else if (err.code === 3) { // TIMEOUT
            setError("Location request timed out. Please try again.");
        } else {
            // API Error or other
             setError(err.response?.data?.message || err.message || 'Failed to start SOS');
        }
    }
  };

  const handleStopSOS = async () => {
    if (!sosId) return;
    try {
      await api.put('/sos/resolve', { sosId });
      setIsActive(false);
      setSosId(null);
      if (watchIdRef.current) navigator.geolocation.clearWatch(watchIdRef.current);
      navigate('/');
    } catch (err) {
      setError('Failed to stop SOS');
    }
  };

  return (
    <div className={`min-h-screen flex flex-col items-center justify-center p-4 transition-colors duration-500 ${isActive ? 'bg-red-600' : 'bg-gray-100'}`}>
      {!isActive && (
        <div className="absolute top-4 left-4">
             <Link to="/" className="text-gray-600"><ArrowLeft /></Link>
        </div>
      )}

      {error && (
          <div className="absolute top-16 bg-white p-4 rounded shadow text-red-500 mb-4 max-w-xs text-center">
              {error}
          </div>
      )}

      {isActive ? (
        <div className="text-center text-white space-y-8 animate-pulse">
          <AlertTriangle size={80} className="mx-auto" />
          <h1 className="text-4xl font-bold">SOS ACTIVE</h1>
          <p className="text-xl">Sharing live location with contacts...</p>
          {location && (
              <p className="text-sm opacity-80">Lat: {location.lat.toFixed(5)}, Lng: {location.lng.toFixed(5)}</p>
          )}
          <button
            onClick={handleStopSOS}
            className="bg-white text-red-600 px-8 py-4 rounded-full font-bold text-xl shadow-lg hover:bg-gray-100 transition transform hover:scale-105"
          >
            I AM SAFE
          </button>
        </div>
      ) : (
        <div className="text-center space-y-8">
          <h1 className="text-3xl font-bold text-gray-800">Emergency Help</h1>
          <p className="text-gray-600 max-w-xs mx-auto">
            Press the button below to instantly alert your trusted contacts and share your live location.
          </p>
          <button
            onClick={handleStartSOS}
            className="w-64 h-64 bg-red-600 rounded-full shadow-2xl flex flex-col items-center justify-center text-white hover:bg-red-700 transition transform active:scale-95 border-8 border-red-200"
          >
            <span className="text-5xl font-bold mb-2">SOS</span>
            <span className="text-lg uppercase tracking-wider">Tap to Activate</span>
          </button>
        </div>
      )}
    </div>
  );
};

export default SOS;
