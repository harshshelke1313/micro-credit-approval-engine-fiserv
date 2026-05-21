import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute';
import AdminRoute from './components/AdminRoute';
import Layout from './layouts/Layout';

// Public pages
import Login from './pages/Login';
import Register from './pages/Register';

// Protected pages
import Dashboard from './pages/Dashboard';
import LoanEvaluator from './pages/LoanEvaluator';
import History from './pages/History';
import Portfolio from './pages/Portfolio';
import Profile from './pages/Profile';

// Admin pages
import AdminDashboard from './pages/AdminDashboard';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public auth routes */}
          <Route path="/login"    element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Protected routes (all under sidebar Layout) */}
          <Route element={<PrivateRoute><Layout /></PrivateRoute>}>
            <Route path="/"          element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/evaluate"  element={<LoanEvaluator />} />
            <Route path="/history"   element={<History />} />
            <Route path="/portfolio" element={<Portfolio />} />
            <Route path="/profile"   element={<Profile />} />

            {/* Admin-only route */}
            <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
