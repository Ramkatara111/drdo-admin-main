import React, { useState, useEffect } from 'react';
import { Users, Briefcase, Award, Mail, Phone, Clock, LogOut, KeyRound, X } from 'lucide-react';

const API_BASE_URL = "https://drdo-backend-davj.onrender.com";

// New Component: A modal for changing the password
const ChangePasswordModal = ({ token, show, onClose }) => {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (newPassword !== confirmPassword) {
      return setError("New passwords do not match.");
    }
    if (newPassword.length < 6) {
      return setError("New password must be at least 6 characters long.");
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/change-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Failed to change password.");
      
      setSuccess("Password changed successfully! Closing...");
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setTimeout(onClose, 2000);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!show) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl p-6 sm:p-8 w-full max-w-md">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">Change Password</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X size={24} /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && <p className="text-red-600 text-sm text-center bg-red-100 p-3 rounded-md">{error}</p>}
          {success && <p className="text-green-600 text-sm text-center bg-green-100 p-3 rounded-md">{success}</p>}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Current Password</label>
            <input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} required className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">New Password</label>
            <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Confirm New Password</label>
            <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500" />
          </div>
          <button type="submit" disabled={loading} className="w-full py-2 px-4 bg-blue-900 text-white font-semibold rounded-md hover:bg-blue-800 disabled:bg-blue-400 transition-colors">
            {loading ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      </div>
    </div>
  );
};

// A small, reusable component for stat cards
const StatCard = ({ title, value, icon, details }) => (
  <div className="bg-white p-6 rounded-lg shadow">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-sm font-medium text-gray-500">{title}</p>
        <p className="text-3xl font-bold text-gray-800">{value}</p>
      </div>
      <div className="bg-blue-100 p-3 rounded-full">
        {icon}
      </div>
    </div>
    {details && (
      <div className="mt-4 text-xs text-gray-600 space-y-1">
        {details.map(detail => (
          <div key={detail._id || detail.toString()} className="flex justify-between">
            <span>{detail._id || 'N/A'}</span>
            <span className="font-semibold">{detail.count}</span>
          </div>
        ))}
      </div>
    )}
  </div>
);


const AdminDashboard = ({ token, onLogout }) => {
  const [stats, setStats] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showPasswordModal, setShowPasswordModal] = useState(false); // State for modal

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError('');
        const headers = { 'Authorization': `Bearer ${token}` };

        const [statsRes, appsRes] = await Promise.all([
          fetch(`${API_BASE_URL}/api/admin/stats`, { headers }),
          fetch(`${API_BASE_URL}/api/admin/applications`, { headers })
        ]);

        if (!statsRes.ok || !appsRes.ok) {
          throw new Error('Failed to fetch dashboard data. Your session might have expired.');
        }

        const statsData = await statsRes.json();
        const appsData = await appsRes.json();

        setStats(statsData.data);
        setApplications(appsData.data);

      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [token]);

  if (loading) return <div className="flex items-center justify-center h-screen font-semibold">Loading Dashboard...</div>;
  if (error) return <div className="flex items-center justify-center h-screen text-red-600">Error: {error}</div>;

  return (
    <>
      <ChangePasswordModal show={showPasswordModal} onClose={() => setShowPasswordModal(false)} token={token} />
      <div className="min-h-screen bg-gray-50/50 p-4 sm:p-8">
        <header className="flex flex-wrap gap-4 justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800">Admin Dashboard</h1>
          <div className="flex items-center gap-2 sm:gap-4">
            <button onClick={() => setShowPasswordModal(true)} className="flex items-center px-3 sm:px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-100">
              <KeyRound className="w-4 h-4 mr-2" />
              Change Password
            </button>
            <button onClick={onLogout} className="flex items-center px-3 sm:px-4 py-2 text-sm font-medium text-red-700 bg-red-100 rounded-lg hover:bg-red-200">
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </button>
          </div>
        </header>
        
        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            <StatCard 
            title="Total Applicants" 
            value={stats.totalApplicants} 
            icon={<Users className="h-6 w-6 text-blue-600" />}
            />
            <StatCard 
            title="By Position" 
            value={stats.applicationsByPosition.length} 
            icon={<Briefcase className="h-6 w-6 text-blue-600" />}
            details={stats.applicationsByPosition}
            />
            <StatCard 
            title="By Qualification" 
            value={stats.applicationsByQualification.length} 
            icon={<Award className="h-6 w-6 text-blue-600" />}
            details={stats.applicationsByQualification}
            />
        </div>

        {/* Applications List */}
        <div className="bg-white rounded-lg shadow">
            <h2 className="p-6 text-xl font-bold text-gray-700 border-b">All Applications</h2>
            <div className="space-y-4 p-4">
            {applications.map(app => (
                <div key={app._id} className="bg-white border rounded-lg p-4 transition hover:shadow-md">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                    <div className="md:col-span-1 flex justify-center">
                    <img src={app.photographUrl} alt={app.fullName} className="w-16 h-16 rounded-full object-cover border-2 border-gray-200"/>
                    </div>
                    <div className="md:col-span-4 text-center md:text-left">
                    <p className="font-bold text-lg text-gray-800">{app.fullName}</p>
                    <p className="text-sm text-gray-500">{app.positionAppliedFor}</p>
                    </div>
                    <div className="md:col-span-3 text-sm text-gray-600 space-y-1 text-center md:text-left">
                    <p className="flex items-center justify-center md:justify-start">
                        <Mail className="w-4 h-4 mr-2 text-gray-400"/> {app.email}
                    </p>
                    <p className="flex items-center justify-center md:justify-start">
                        <Phone className="w-4 h-4 mr-2 text-gray-400"/> {app.mobile}
                    </p>
                    </div>
                    <div className="md:col-span-2 text-sm text-gray-600 space-y-1 text-center md:text-left">
                    <p><strong>Qual:</strong> {app.highestQualification}</p>
                    <p><strong>Category:</strong> {app.casteCategory}</p>
                    </div>
                    <div className="md:col-span-2 text-xs text-gray-500 flex items-center justify-center md:justify-end text-center md:text-right">
                        <Clock className="w-3 h-3 mr-1"/>
                        <span>{new Date(app.createdAt).toLocaleString()}</span>
                    </div>
                </div>
                </div>
            ))}
            </div>
        </div>
      </div>
    </>
  );
};

export default AdminDashboard;
