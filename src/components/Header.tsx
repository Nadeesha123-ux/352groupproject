import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Menu, X, User, LogOut, ShoppingCart, Calendar, Star } from 'lucide-react';

function Header() {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setIsMenuOpen(false);
  };

  const getDashboardPath = () => {
    if (!user) return '/';
    
    switch (user.role) {
      case 'customer': return '/customer';
      case 'receptionist': return '/receptionist';
      case 'chef': return '/chef';
      case 'admin': return '/admin';
      default: return '/';
    }
  };

  const isActivePath = (path: string) => location.pathname === path;

  return (
    <header className="bg-white shadow-lg border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2 group">
            <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-emerald-600 rounded-lg flex items-center justify-center group-hover:scale-105 transition-transform">
              <span className="text-white font-bold text-lg">R</span>
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-emerald-600 bg-clip-text text-transparent">
              RestaurantHub
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            <Link 
              to="/" 
              className={`font-medium transition-colors hover:text-blue-600 ${
                isActivePath('/') ? 'text-blue-600' : 'text-gray-700'
              }`}
            >
              Home
            </Link>
            <Link 
              to="/menu" 
              className={`font-medium transition-colors hover:text-blue-600 ${
                isActivePath('/menu') ? 'text-blue-600' : 'text-gray-700'
              }`}
            >
              Menu
            </Link>
            
            {isAuthenticated && user?.role === 'customer' && (
              <>
                <Link 
                  to="/reservations" 
                  className={`font-medium transition-colors hover:text-blue-600 flex items-center space-x-1 ${
                    isActivePath('/reservations') ? 'text-blue-600' : 'text-gray-700'
                  }`}
                >
                  <Calendar className="w-4 h-4" />
                  <span>Reservations</span>
                </Link>
                <Link 
                  to="/events" 
                  className={`font-medium transition-colors hover:text-blue-600 ${
                    isActivePath('/events') ? 'text-blue-600' : 'text-gray-700'
                  }`}
                >
                  Events
                </Link>
                <Link 
                  to="/feedback" 
                  className={`font-medium transition-colors hover:text-blue-600 flex items-center space-x-1 ${
                    isActivePath('/feedback') ? 'text-blue-600' : 'text-gray-700'
                  }`}
                >
                  <Star className="w-4 h-4" />
                  <span>Feedback</span>
                </Link>
              </>
            )}
          </nav>

          {/* Right side actions */}
          <div className="hidden md:flex items-center space-x-4">
            <Link 
              to="/order" 
              className="flex items-center space-x-1 px-3 py-2 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors"
            >
              <ShoppingCart className="w-4 h-4" />
              <span>Order Now</span>
            </Link>
            
            {isAuthenticated ? (
              <div className="flex items-center space-x-3">
                <Link 
                  to={getDashboardPath()}
                  className="flex items-center space-x-2 px-3 py-2 rounded-lg border border-gray-300 hover:border-gray-400 transition-colors"
                >
                  <User className="w-4 h-4" />
                  <span>{user?.name}</span>
                </Link>
                {/* Admin quick links */}
                {user?.role === 'admin' && (
                  <>
                    <Link to="/admin/tables" className="px-3 py-2 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition-colors">Manage Tables</Link>
                    <Link to="/admin/rooms" className="px-3 py-2 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors">Manage Rooms</Link>
                  </>
                )}
                <button
                  onClick={handleLogout}
                  className="flex items-center space-x-1 px-3 py-2 rounded-lg text-red-600 hover:bg-red-50 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <Link 
                  to="/login" 
                  className="px-4 py-2 text-blue-600 hover:text-blue-700 font-medium"
                >
                  Login
                </Link>
                <Link 
                  to="/register" 
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            className="md:hidden p-2"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? (
              <X className="w-6 h-6 text-gray-600" />
            ) : (
              <Menu className="w-6 h-6 text-gray-600" />
            )}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden py-4 border-t border-gray-200">
            <div className="flex flex-col space-y-3">
              <Link 
                to="/" 
                className="px-3 py-2 text-gray-700 hover:text-blue-600"
                onClick={() => setIsMenuOpen(false)}
              >
                Home
              </Link>
              <Link 
                to="/menu" 
                className="px-3 py-2 text-gray-700 hover:text-blue-600"
                onClick={() => setIsMenuOpen(false)}
              >
                Menu
              </Link>
              
              {isAuthenticated && user?.role === 'admin' && (
                <>
                  <Link to="/admin/tables" className="px-3 py-2 text-gray-700 hover:text-emerald-600" onClick={() => setIsMenuOpen(false)}>Manage Tables</Link>
                  <Link to="/admin/rooms" className="px-3 py-2 text-gray-700 hover:text-blue-600" onClick={() => setIsMenuOpen(false)}>Manage Rooms</Link>
                </>
              )}
              {isAuthenticated && user?.role === 'customer' && (
                <>
                  <Link 
                    to="/reservations" 
                    className="px-3 py-2 text-gray-700 hover:text-blue-600"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Reservations
                  </Link>
                  <Link 
                    to="/events" 
                    className="px-3 py-2 text-gray-700 hover:text-blue-600"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Events
                  </Link>
                  <Link 
                    to="/feedback" 
                    className="px-3 py-2 text-gray-700 hover:text-blue-600"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Feedback
                  </Link>
                </>
              )}
              
              <Link 
                to="/order" 
                className="px-3 py-2 bg-blue-600 text-white rounded-lg mx-3"
                onClick={() => setIsMenuOpen(false)}
              >
                Order Now
              </Link>
              
              {isAuthenticated ? (
                <>
                  <Link 
                    to={getDashboardPath()}
                    className="px-3 py-2 text-gray-700 hover:text-blue-600"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Dashboard - {user?.name}
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="px-3 py-2 text-red-600 hover:text-red-700 text-left"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link 
                    to="/login" 
                    className="px-3 py-2 text-gray-700 hover:text-blue-600"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Login
                  </Link>
                  <Link 
                    to="/register" 
                    className="px-3 py-2 bg-blue-600 text-white rounded-lg mx-3"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Sign Up
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}

export default Header;