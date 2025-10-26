import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { OrderProvider } from './contexts/OrderContext';
import Header from './components/Header';
import HomePage from './pages/HomePage';
import MenuPage from './pages/MenuPage';
import OrderPage from './pages/OrderPage';
import OrderStatusPage from './pages/OrderStatusPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import CustomerDashboard from './pages/customer/CustomerDashboard';
import ReservationPage from './pages/customer/ReservationPage';
import EventBookingPage from './pages/customer/EventBookingPage';
import FeedbackPage from './pages/customer/FeedbackPage';
import ReceptionistDashboard from './pages/staff/ReceptionistDashboard';
import ChefDashboard from './pages/staff/ChefDashboard';
import EventCoordinatorDashboard from './pages/staff/EventCoordinatorDashboard';
import AdminDashboard from './pages/staff/AdminDashboard';
import TablesPage from './pages/admin/TablesPage';
import RoomsPage from './pages/admin/RoomsPage';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  return (
    <AuthProvider>
      <OrderProvider>
        <Router>
          <div className="min-h-screen bg-gray-50">
            <Header />
            <main>
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<HomePage />} />
                <Route path="/menu" element={<MenuPage />} />
                <Route path="/order" element={<OrderPage />} />
                <Route path="/order-status" element={<OrderStatusPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                
                {/* Customer Routes */}
                <Route path="/customer" element={
                  <ProtectedRoute allowedRoles={['customer']}>
                    <CustomerDashboard />
                  </ProtectedRoute>
                } />
                <Route path="/reservations" element={
                  <ProtectedRoute allowedRoles={['customer']}>
                    <ReservationPage />
                  </ProtectedRoute>
                } />
                <Route path="/events" element={
                  <ProtectedRoute allowedRoles={['customer']}>
                    <EventBookingPage />
                  </ProtectedRoute>
                } />
                <Route path="/feedback" element={
                  <ProtectedRoute allowedRoles={['customer']}>
                    <FeedbackPage />
                  </ProtectedRoute>
                } />
                
                {/* Staff Routes */}
                <Route path="/receptionist" element={
                  <ProtectedRoute allowedRoles={['receptionist', 'admin']}>
                    <ReceptionistDashboard />
                  </ProtectedRoute>
                } />
                <Route path="/chef" element={
                  <ProtectedRoute allowedRoles={['chef', 'admin']}>
                    <ChefDashboard />
                  </ProtectedRoute>
                } />
                <Route path="/event-coordinator" element={
                  <ProtectedRoute allowedRoles={['event coordinator','admin']}>
                    <EventCoordinatorDashboard />
                  </ProtectedRoute>
                } />
                <Route path="/admin" element={<AdminDashboard />} />
                <Route path="/admin/tables" element={<TablesPage />} />
                <Route path="/admin/rooms" element={<RoomsPage />} />
                
                {/* Redirect */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>
          </div>
        </Router>
      </OrderProvider>
    </AuthProvider>
  );
}

export default App;