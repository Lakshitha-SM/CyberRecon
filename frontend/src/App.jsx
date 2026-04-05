import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import { ShieldAlert } from 'lucide-react';

// Pages
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Register from './pages/Register';
import ScanPage from './pages/ScanPage';
import Reports from './pages/Reports';
import OsintDatabase from './pages/OsintDatabase';
import ThreatIntelligence from './pages/ThreatIntelligence';
import ConnectedDevices from './pages/ConnectedDevices';
import IoTSecurityMonitor from './pages/IoTSecurityMonitor';
import UserManagement from './pages/UserManagement';
import GlobalThreatMap from './pages/GlobalThreatMap';
import SecuritySimulationLab from './pages/SecuritySimulationLab';
import CyberConsole from './pages/CyberConsole';
import PhishingScanner from './pages/PhishingScanner';
import CybercrimeAssistant from './pages/CybercrimeAssistant';
import PoliceLocator from './pages/PoliceLocator';
import ViewerDashboard from './pages/ViewerDashboard';
import AdminDashboard from './pages/AdminDashboard';

// Role-based redirect destinations
const ROLE_HOME = {
  admin: '/admin-dashboard',
  analyst: '/',
  viewer: '/viewer-dashboard',
};

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // ── Protected Route ──────────────────────────────────────────────────────
  const ProtectedRoute = ({ children, allowedRoles }) => {
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');
    const user = userStr ? JSON.parse(userStr) : {};
    const role = user.role || 'viewer';

    if (!token) return <Navigate to="/login" replace />;

    if (allowedRoles && !allowedRoles.includes(role)) {
      // Redirect to their proper home instead of showing a dead end
      return <Navigate to={ROLE_HOME[role] || '/login'} replace />;
    }

    return children;
  };

  // ── Root redirect based on role ──────────────────────────────────────────
  const RoleHome = () => {
    const userStr = localStorage.getItem('user');
    const token = localStorage.getItem('token');
    const user = userStr ? JSON.parse(userStr) : {};
    const role = user.role || 'viewer';
    if (!token) return <Navigate to="/login" replace />;
    if (role === 'viewer') return <Navigate to="/viewer-dashboard" replace />;
    if (role === 'admin') return <Navigate to="/admin-dashboard" replace />;
    return <Dashboard />;
  };

  return (
    <Router>
      <div className="min-h-screen bg-slate-950 text-cyan-400 font-sans selection:bg-cyan-500 selection:text-slate-950">
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Protected app shell */}
          <Route
            path="/*"
            element={
              <div className="flex min-h-screen h-screen">
                {/* Sidebar — receives toggle state */}
                <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

                {/* Mobile overlay */}
                {sidebarOpen && (
                  <div
                    className="fixed inset-0 bg-black/60 z-30 lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                  />
                )}

                <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
                  <Navbar onHamburger={() => setSidebarOpen(prev => !prev)} />
                  <main className="flex-1 overflow-y-auto min-h-0 p-4 md:p-6">
                    <Routes>
                      {/* Root — redirects by role */}
                      <Route path="/" element={<ProtectedRoute allowedRoles={['admin', 'analyst', 'viewer']}><RoleHome /></ProtectedRoute>} />

                      {/* Analyst dashboard (default for analyst) */}
                      <Route path="/analyst-dashboard" element={<ProtectedRoute allowedRoles={['admin', 'analyst']}><Dashboard /></ProtectedRoute>} />

                      {/* Viewer dashboard */}
                      <Route path="/viewer-dashboard" element={<ProtectedRoute allowedRoles={['admin', 'analyst', 'viewer']}><ViewerDashboard /></ProtectedRoute>} />

                      {/* Admin dashboard */}
                      <Route path="/admin-dashboard" element={<ProtectedRoute allowedRoles={['admin']}><AdminDashboard /></ProtectedRoute>} />

                      {/* Analyst + Admin routes */}
                      <Route path="/scan" element={<ProtectedRoute allowedRoles={['admin', 'analyst']}><ScanPage /></ProtectedRoute>} />
                      <Route path="/reports" element={<ProtectedRoute allowedRoles={['admin', 'analyst']}><Reports /></ProtectedRoute>} />
                      <Route path="/osint" element={<ProtectedRoute allowedRoles={['admin', 'analyst']}><OsintDatabase /></ProtectedRoute>} />
                      <Route path="/threats" element={<ProtectedRoute allowedRoles={['admin', 'analyst']}><ThreatIntelligence /></ProtectedRoute>} />
                      <Route path="/devices" element={<ProtectedRoute allowedRoles={['admin', 'analyst']}><ConnectedDevices /></ProtectedRoute>} />
                      <Route path="/iot-monitor" element={<ProtectedRoute allowedRoles={['admin', 'analyst']}><IoTSecurityMonitor /></ProtectedRoute>} />
                      <Route path="/security-simulation" element={<ProtectedRoute allowedRoles={['admin', 'analyst']}><SecuritySimulationLab /></ProtectedRoute>} />
                      <Route path="/cyber-assistant" element={<ProtectedRoute allowedRoles={['admin', 'analyst']}><CybercrimeAssistant /></ProtectedRoute>} />

                      {/* All roles */}
                      <Route path="/threat-map" element={<ProtectedRoute allowedRoles={['admin', 'analyst', 'viewer']}><GlobalThreatMap /></ProtectedRoute>} />
                      <Route path="/cyber-console" element={<ProtectedRoute allowedRoles={['admin', 'analyst', 'viewer']}><CyberConsole /></ProtectedRoute>} />
                      <Route path="/phishing-scanner" element={<ProtectedRoute allowedRoles={['admin', 'analyst', 'viewer']}><PhishingScanner /></ProtectedRoute>} />
                      <Route path="/police-locator" element={<ProtectedRoute allowedRoles={['admin', 'analyst', 'viewer']}><PoliceLocator /></ProtectedRoute>} />

                      {/* Admin only */}
                      <Route path="/users" element={<ProtectedRoute allowedRoles={['admin']}><UserManagement /></ProtectedRoute>} />

                      {/* Catch-all — redirect to role home */}
                      <Route path="*" element={<Navigate to="/" replace />} />
                    </Routes>
                  </main>
                </div>
              </div>
            }
          />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
