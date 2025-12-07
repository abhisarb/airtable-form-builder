import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import api from './utils/api';
import Login from './components/Login';
import OAuthCallback from './components/OAuthCallback';
import Dashboard from './components/Dashboard';
import FormBuilder from './components/FormBuilder';
import FormViewer from './components/FormViewer';
import ResponseList from './components/ResponseList';
import './App.css';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const response = await api.get('/auth/me');
      setUser(response.data.user);
    } catch (error) {
      console.log('Not authenticated');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/callback" element={<OAuthCallback setUser={setUser} />} />

        {/* Protected routes */}
        <Route
          path="/dashboard"
          element={user ? <Dashboard user={user} /> : <Navigate to="/login" />}
        />
        <Route
          path="/forms/new"
          element={user ? <FormBuilder /> : <Navigate to="/login" />}
        />
        <Route
          path="/forms/:id/edit"
          element={user ? <FormBuilder /> : <Navigate to="/login" />}
        />
        <Route
          path="/forms/:id/responses"
          element={user ? <ResponseList /> : <Navigate to="/login" />}
        />

        {/* Public form viewer */}
        <Route path="/form/:id" element={<FormViewer />} />

        {/* Default redirect */}
        <Route path="/" element={<Navigate to={user ? "/dashboard" : "/login"} />} />
      </Routes>
    </Router>
  );
}

export default App;
