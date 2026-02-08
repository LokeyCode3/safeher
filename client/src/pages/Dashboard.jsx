import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldAlert, MapPin, Users, FileWarning, LogOut } from 'lucide-react';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-white shadow p-4 flex justify-between items-center">
        <h1 className="text-xl font-bold text-primary">SafeHer</h1>
        <div className="flex items-center gap-4">
          <span className="text-gray-700 hidden sm:block">Welcome, {user?.name}</span>
          <button onClick={handleLogout} className="text-gray-500 hover:text-red-500">
            <LogOut size={20} />
          </button>
        </div>
      </header>

      <main className="flex-1 p-4 flex flex-col items-center gap-6">
        <div className="w-full max-w-md">
            <Link to="/sos" className="block">
                <button className="w-full bg-red-600 text-white rounded-full py-12 shadow-lg animate-pulse hover:bg-red-700 transition flex flex-col items-center justify-center gap-2">
                    <ShieldAlert size={48} />
                    <span className="text-3xl font-bold">SOS</span>
                    <span className="text-sm">Tap for Help</span>
                </button>
            </Link>
        </div>

        <div className="grid grid-cols-2 gap-4 w-full max-w-md">
          <Link to="/map" className="bg-white p-6 rounded-lg shadow hover:shadow-md transition flex flex-col items-center gap-2 text-center">
            <MapPin size={32} className="text-blue-500" />
            <span className="font-semibold text-gray-700">Safety Map</span>
          </Link>
          <Link to="/contacts" className="bg-white p-6 rounded-lg shadow hover:shadow-md transition flex flex-col items-center gap-2 text-center">
            <Users size={32} className="text-green-500" />
            <span className="font-semibold text-gray-700">Contacts</span>
          </Link>
          <Link to="/report" className="bg-white p-6 rounded-lg shadow hover:shadow-md transition flex flex-col items-center gap-2 text-center">
            <FileWarning size={32} className="text-orange-500" />
            <span className="font-semibold text-gray-700">Report Incident</span>
          </Link>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
