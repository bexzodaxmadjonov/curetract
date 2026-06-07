import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Doctors from './pages/Doctors';
import Patients from './pages/Patients';
import PatientProfile from './pages/PatientProfile';
import Diseases from './pages/Diseases';
import './index.css';

function PrivateRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'100vh', color:'#64748b', fontFamily:'Inter,sans-serif' }}>Loading…</div>;
  return user ? children : <Navigate to="/login" replace />;
}

function AdminRoute({ children }) {
  const { user, isAdmin, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (!isAdmin) return <Navigate to="/dashboard" replace />;
  return children;
}

// Admin or Receptionist
function AdminOrReceptionistRoute({ children }) {
  const { user, isAdmin, isReceptionist, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (!isAdmin && !isReceptionist) return <Navigate to="/dashboard" replace />;
  return children;
}

// Admin or Clinician (clinical staff only)
function ClinicalRoute({ children }) {
  const { user, isClinical, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (!isClinical) return <Navigate to="/dashboard" replace />;
  return children;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route path="/dashboard" element={
        <PrivateRoute><Layout><Dashboard /></Layout></PrivateRoute>
      } />

      {/* Doctors: Admin can fully manage; Receptionist can view to assign patients */}
      <Route path="/doctors" element={
        <AdminOrReceptionistRoute><Layout><Doctors /></Layout></AdminOrReceptionistRoute>
      } />

      {/* Patients: all roles can view; receptionist can register; clinician/admin can edit */}
      <Route path="/patients" element={
        <PrivateRoute><Layout><Patients /></Layout></PrivateRoute>
      } />

      <Route path="/patients/:id" element={
        <PrivateRoute><Layout><PatientProfile /></Layout></PrivateRoute>
      } />

      {/* Diagnoses: clinical staff only (admin + clinician) */}
      <Route path="/diseases" element={
        <ClinicalRoute><Layout><Diseases /></Layout></ClinicalRoute>
      } />

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}
