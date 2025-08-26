/*
File: src/App.jsx
This is the main component that controls whether to show the
Login page or the Dashboard. It uses a simple state to manage
the authentication token.
*/
import React, { useState } from 'react';
import AdminLogin from './components/AdminLogin';
import AdminDashboard from './components/AdminDashboard';

function App() {
  // We'll store the auth token in state. We check localStorage for an existing token.
  const [token, setToken] = useState(localStorage.getItem('adminToken'));

  const handleLoginSuccess = (newToken) => {
    localStorage.setItem('adminToken', newToken);
    setToken(newToken);
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    setToken(null);
  };

  return (
    <div>
      {token ? (
        <AdminDashboard token={token} onLogout={handleLogout} />
      ) : (
        <AdminLogin onLoginSuccess={handleLoginSuccess} />
      )}
    </div>
  );
}

export default App;