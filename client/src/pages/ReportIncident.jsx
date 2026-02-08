import React, { useState } from 'react';
import api from '../services/api';
import { ArrowLeft, MapPin } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

const ReportIncident = () => {
  const [formData, setFormData] = useState({
    severity: 'medium',
    description: '',
    address: ''
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    if (!navigator.geolocation) {
        alert("Geolocation is not supported by your browser");
        setLoading(false);
        return;
    }

    navigator.geolocation.getCurrentPosition(async (position) => {
        try {
            const { latitude, longitude } = position.coords;
            await api.post('/reports', {
                lat: latitude,
                lng: longitude,
                ...formData
            });
            alert('Report submitted successfully');
            navigate('/');
        } catch (error) {
            console.error('Error submitting report:', error);
            alert('Failed to submit report');
        } finally {
            setLoading(false);
        }
    }, (error) => {
        console.error("Error getting location", error);
        alert("Unable to retrieve your location");
        setLoading(false);
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-md mx-auto">
        <header className="flex items-center gap-4 mb-6">
            <Link to="/" className="text-gray-600"><ArrowLeft /></Link>
            <h1 className="text-xl font-bold text-gray-800">Report Incident</h1>
        </header>

        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow space-y-4">
          <div>
            <label className="block text-gray-700 font-semibold mb-2">Severity</label>
            <select
              className="w-full p-2 border rounded"
              value={formData.severity}
              onChange={(e) => setFormData({ ...formData, severity: e.target.value })}
            >
              <option value="low">Low (e.g., Poor lighting)</option>
              <option value="medium">Medium (e.g., Harassment)</option>
              <option value="high">High (e.g., Assault, Danger)</option>
            </select>
          </div>

          <div>
            <label className="block text-gray-700 font-semibold mb-2">Description</label>
            <textarea
              className="w-full p-2 border rounded h-32"
              placeholder="Describe what happened..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              required
            ></textarea>
          </div>
          
          <div>
             <label className="block text-gray-700 font-semibold mb-2">Address (Optional)</label>
             <input
                type="text"
                className="w-full p-2 border rounded"
                placeholder="Approximate address"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
             />
          </div>

          <div className="bg-blue-50 p-3 rounded text-sm text-blue-700 flex items-start gap-2">
            <MapPin size={16} className="mt-1" />
            <p>Your current location will be automatically attached to this report.</p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-3 rounded text-white font-bold ${loading ? 'bg-gray-400' : 'bg-orange-500 hover:bg-orange-600'}`}
          >
            {loading ? 'Submitting...' : 'Submit Report'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ReportIncident;
