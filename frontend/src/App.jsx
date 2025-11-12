import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import ErrorBoundary from './components/ErrorBoundary';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import BusinessList from './components/BusinessList';
import BusinessDetail from './components/BusinessDetail';
import BusinessForm from './components/BusinessForm';
import BusinessMetrics from './components/BusinessMetrics';
import BusinessMap from './components/BusinessMap';
import MyBusinesses from './components/MyBusinesses';
import Profile from './components/Profile';
import Notifications from './components/Notifications';
import AdminPanel from './components/AdminPanel';
import Login from './components/Login';
import ForgotPassword from './components/ForgotPassword';
import ResetPassword from './components/ResetPassword';
import Register from './components/Register';
import Contact from './components/Contact';
import Payment from './components/Payment';
import PaymentSuccess from './components/PaymentSuccess';
import Favorites from './components/Favorites';
import './assets/travel-template.css';

const AppContent = () => {
  const { loading } = useAuth();

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ height: '100vh', flexDirection: 'column' }}>
        <div className="spinner-border text-primary" role="status" style={{ width: '3rem', height: '3rem' }}>
          <span className="sr-only">Cargando...</span>
        </div>
        <p className="mt-3">Cargando...</p>
      </div>
    );
  }

  return (
    <Router>
      <div>
        <Navbar />
        <Routes>
          <Route path="/" element={<BusinessList />} />
          <Route path="/businesses/:id" element={<BusinessDetail />} />
          <Route path="/map" element={<BusinessMap />} />
          <Route path="/login" element={<Login />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/register" element={<Register />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/payment" element={
            <ProtectedRoute requireRole="entrepreneur">
              <Payment />
            </ProtectedRoute>
          } />
          <Route path="/payment-success" element={
            <ProtectedRoute>
              <PaymentSuccess />
            </ProtectedRoute>
          } />
          <Route path="/businesses/new" element={
            <ProtectedRoute requireRole="entrepreneur">
              <BusinessForm />
            </ProtectedRoute>
          } />
          <Route path="/businesses/:id/edit" element={
            <ProtectedRoute>
              <BusinessForm />
            </ProtectedRoute>
          } />
          <Route path="/businesses/:id/metrics" element={
            <ProtectedRoute>
              <BusinessMetrics />
            </ProtectedRoute>
          } />
          <Route path="/my-businesses" element={
            <ProtectedRoute requireRole="entrepreneur">
              <MyBusinesses />
            </ProtectedRoute>
          } />
          <Route path="/profile" element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          } />
          <Route path="/notifications" element={
            <ProtectedRoute>
              <Notifications />
            </ProtectedRoute>
          } />
          <Route path="/favorites" element={
            <ProtectedRoute requireRole="client">
              <Favorites />
            </ProtectedRoute>
          } />
          <Route path="/admin" element={
            <ProtectedRoute requireRole="admin">
              <AdminPanel />
            </ProtectedRoute>
          } />
          <Route path="*" element={
            <div className="container-fluid py-5">
              <div className="container text-center">
                <h1 className="display-1 text-primary">404</h1>
                <p className="lead">Página no encontrada</p>
              </div>
            </div>
          } />
        </Routes>
      </div>
    </Router>
  );
};

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;
