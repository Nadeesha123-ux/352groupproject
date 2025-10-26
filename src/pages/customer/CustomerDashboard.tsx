import React, { useState, useEffect } from 'react';
import { apiFetch, apiJson } from '../../utils/api';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Calendar, ShoppingCart, Users, Star, Clock, CreditCard, User, Phone, Mail } from 'lucide-react';

function CustomerDashboard() {
  const { user } = useAuth();
  const [recentOrders, setRecentOrders] = useState<any[]>([]);
  const [upcomingReservations, setUpcomingReservations] = useState<any[]>([]);
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [editProfileData, setEditProfileData] = useState<any>(null);
  const [availableTables, setAvailableTables] = useState<any[]>([]);

  useEffect(() => {
    if (user?.id) {
  apiJson(`/api/orders/customer/${user.id}`)
        .then(data => setRecentOrders(Array.isArray(data) ? data : []))
        .catch(() => setRecentOrders([]));
    apiJson(`/api/reservations/customer/${user.id}`)
        .then(data => setUpcomingReservations(Array.isArray(data) ? data : []))
        .catch(() => setUpcomingReservations([]));
    }
    // Fetch available tables
  apiJson('/api/tables')
      .then(data => {
        if (Array.isArray(data)) {
          setAvailableTables(data.filter((t) => t.status === 'available'));
        } else {
          setAvailableTables([]);
        }
      })
      .catch(() => setAvailableTables([]));
  }, [user]);
  // Quick Actions array
  const quickActions = [
    {
      title: 'Book a Table',
      description: 'Reserve your favorite spot',
      icon: <Calendar className="w-6 h-6" />,
      link: '/reservations',
      color: 'blue',
    },
    {
      title: 'Order Food',
      description: 'Browse and order from our menu',
      icon: <ShoppingCart className="w-6 h-6" />,
      link: '/menu',
      color: 'emerald',
    },
    {
      title: 'Book Event',
      description: 'Plan a special event',
      icon: <Star className="w-6 h-6" />,
      link: '/events',
      color: 'orange',
    },
    {
      title: 'Give Feedback',
      description: 'Share your experience',
      icon: <CreditCard className="w-6 h-6" />,
      link: '/feedback',
      color: 'purple',
    },
  ];

  // recentOrders and upcomingReservations now come from backend

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      {/* Available Tables Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-8">
        <div className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Available Tables</h2>
          {availableTables.length === 0 ? (
            <p className="text-gray-500">No tables are currently available.</p>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {availableTables.map((table) => (
                <div key={table.id} className="border border-emerald-200 rounded-lg p-4 flex flex-col items-center">
                  <span className="text-lg font-semibold text-emerald-700">Table {table.tableNumber || table.table_number || table.id}</span>
                  <span className="text-xs text-gray-500 mt-1">Seats: {table.seats || 'N/A'}</span>
                  <button
                    className="mt-3 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
                    onClick={async () => {
                      try {
                        const res = await apiFetch(`/api/tables/${table.tableNumber}/generate-code`, {
                          method: 'POST',
                        });
                        if (!res.ok) throw new Error('Failed to book table');
                        alert('Table booked successfully!');
                        // Refresh available tables
                        apiFetch('/api/tables')
                          .then(res => res.json())
                          .then(data => {
                            if (Array.isArray(data)) {
                              setAvailableTables(data.filter((t) => t.status === 'available'));
                            } else {
                              setAvailableTables([]);
                            }
                          })
                          .catch(() => setAvailableTables([]));
                      } catch (err) {
                        alert('Failed to book table');
                      }
                    }}
                  >Book</button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <div className="bg-gradient-to-r from-blue-600 to-emerald-600 rounded-xl p-8 text-white">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                <User className="w-8 h-8" />
              </div>
              <div>
                <h1 className="text-3xl font-bold">Welcome back, {user?.name}!</h1>
                <p className="text-blue-100 mt-1">Ready to enjoy another great experience?</p>
              </div>
            </div>
          </div>
        </div>
        {/* Quick Actions */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Quick Actions</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {quickActions.map((action, index) => (
              <Link
                key={index}
                to={action.link}
                className="bg-white rounded-xl shadow-md hover:shadow-xl transition-shadow p-6 group"
              >
                <div className={`inline-flex items-center justify-center w-16 h-16 rounded-lg mb-4 group-hover:scale-110 transition-transform ${
                  action.color === 'blue' ? 'bg-blue-50 text-blue-600' :
                  action.color === 'emerald' ? 'bg-emerald-50 text-emerald-600' :
                  action.color === 'orange' ? 'bg-orange-50 text-orange-600' :
                  'bg-purple-50 text-purple-600'
                }`}>
                  {action.icon}
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{action.title}</h3>
                <p className="text-gray-600 text-sm">{action.description}</p>
              </Link>
            ))}
          </div>
        </div>
                        <div className="lg:col-span-1">
                          <div className="bg-white rounded-xl shadow-md p-6">
                            <h3 className="text-lg font-semibold text-gray-900 mb-4">Profile Information</h3>
                            <div className="space-y-4">
                              <div className="flex items-center space-x-3">
                                <User className="w-5 h-5 text-gray-400" />
                                <div>
                                  <p className="text-sm text-gray-500">Name</p>
                                  <p className="font-medium text-gray-900">{user?.name}</p>
                                </div>
                              </div>
                              <div className="flex items-center space-x-3">
                                <Mail className="w-5 h-5 text-gray-400" />
                                <div>
                                  <p className="text-sm text-gray-500">Email</p>
                                  <p className="font-medium text-gray-900">{user?.email}</p>
                                </div>
                              </div>
                              <div className="flex items-center space-x-3">
                                <Phone className="w-5 h-5 text-gray-400" />
                                <div>
                                  <p className="text-sm text-gray-500">Phone</p>
                                  <p className="font-medium text-gray-900">{user?.phone || 'Not provided'}</p>
                                </div>
                              </div>
                            </div>
                            <button className="w-full mt-6 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors" onClick={() => { setEditProfileData(user); setShowEditProfile(true); }}>
                              Edit Profile
                            </button>
                            {/* Edit Profile Modal */}
                            {showEditProfile && editProfileData && (
                              <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                                <div className="bg-white rounded-xl max-w-lg w-full p-6">
                                  <h3 className="text-xl font-semibold text-gray-900 mb-4">Edit Profile</h3>
                                  <div className="space-y-4">
                                    <div>
                                      <label className="block text-sm font-medium text-gray-700 mb-2">Name</label>
                                      <input type="text" value={editProfileData.name} onChange={e => setEditProfileData((prev: any) => ({ ...prev, name: e.target.value }))} className="w-full px-3 py-2 border border-gray-300 rounded-lg" />
                                    </div>
                                    <div>
                                      <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                                      <input type="email" value={editProfileData.email} onChange={e => setEditProfileData((prev: any) => ({ ...prev, email: e.target.value }))} className="w-full px-3 py-2 border border-gray-300 rounded-lg" />
                                    </div>
                                    <div>
                                      <label className="block text-sm font-medium text-gray-700 mb-2">Phone</label>
                                      <input type="tel" value={editProfileData.phone || ''} onChange={e => setEditProfileData((prev: any) => ({ ...prev, phone: e.target.value }))} className="w-full px-3 py-2 border border-gray-300 rounded-lg" />
                                    </div>
                                  </div>
                                  <div className="mt-6 flex gap-3 justify-end">
                                    <button className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:border-gray-400" onClick={() => setShowEditProfile(false)}>Cancel</button>
                                    <button className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700" onClick={async () => {
                                      try {
                                        const res = await apiFetch(`/api/customers/${user?.id}`, {
                                          method: 'PATCH',
                                          headers: { 'Content-Type': 'application/json' },
                                          body: JSON.stringify(editProfileData)
                                        });
                                        if (!res.ok) throw new Error('Failed to update profile');
                                        alert('Profile updated successfully!');
                                        setShowEditProfile(false);
                                      } catch (err) {
                                        alert('Failed to update profile');
                                      }
                                    }}>Save Changes</button>
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Recent Activity */}
                        <div className="lg:col-span-2 space-y-6">
                          {/* Recent Orders */}
                          <div className="bg-white rounded-xl shadow-md p-6">
                            <div className="flex items-center justify-between mb-4">
                              <h3 className="text-lg font-semibold text-gray-900">Recent Orders</h3>
                              <Link to="/menu" className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                                View All
                              </Link>
                            </div>
                            <div className="space-y-4">
                              {recentOrders.map((order) => (
                                <div key={order.id} className="border border-gray-200 rounded-lg p-4">
                                  <div className="flex items-center justify-between mb-2">
                                    <span className="font-medium text-gray-900">{order.id}</span>
                                    <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs font-medium">
                                      {order.status}
                                    </span>
                                  </div>
                                  <p className="text-sm text-gray-600 mb-2">
                                    {order.items.join(', ')}
                                  </p>
                                  <div className="flex items-center justify-between text-sm">
                                    <span className="text-gray-500">{order.date}</span>
                                    <span className="font-semibold text-gray-900">${order.total}</span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Upcoming Reservations */}
                          <div className="bg-white rounded-xl shadow-md p-6">
                            <div className="flex items-center justify-between mb-4">
                              <h3 className="text-lg font-semibold text-gray-900">Upcoming Reservations</h3>
                              <Link to="/reservations" className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                                View All
                              </Link>
                            </div>
                            <div className="space-y-4">
                              {upcomingReservations.map((reservation) => (
                                <div key={reservation.id} className="border border-gray-200 rounded-lg p-4">
                                  <div className="flex items-center justify-between mb-2">
                                    <span className="font-medium text-gray-900">{reservation.type} Reservation</span>
                                    <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs font-medium">
                                      {reservation.status}
                                    </span>
                                  </div>
                                  <div className="flex items-center space-x-4 text-sm text-gray-600">
                                    <div className="flex items-center space-x-1">
                                      <Calendar className="w-4 h-4" />
                                      <span>{reservation.date}</span>
                                    </div>
                                    <div className="flex items-center space-x-1">
                                      <Clock className="w-4 h-4" />
                                      <span>{reservation.time}</span>
                                    </div>
                                    <div className="flex items-center space-x-1">
                                      <Users className="w-4 h-4" />
                                      <span>{reservation.guests} guests</span>
                                    </div>
                                  </div>
                                  {/* Release Table button for table reservations only */}
                                  {reservation.type === 'table' && reservation.tableNumber && (
                                    <button
                                      className="mt-3 px-4 py-2 bg-emerald-600 text-white rounded hover:bg-emerald-700 transition-colors"
                                      onClick={async () => {
                                        try {
                                          const res = await apiFetch(`/api/tables/${reservation.tableNumber}/invalidate-code`, {
                                            method: 'POST',
                                          });
                                          if (!res.ok) throw new Error('Failed to release table');
                                          alert('Table released successfully!');
                                          // Optionally refresh reservations and available tables
                                          if (user?.id) {
                                            apiFetch(`/api/reservations/customer/${user.id}`)
                                              .then(res => res.json())
                                              .then(data => setUpcomingReservations(Array.isArray(data) ? data : []))
                                              .catch(() => setUpcomingReservations([]));
                                          }
                                          apiFetch('/api/tables')
                                            .then(res => res.json())
                                            .then(data => {
                                              if (Array.isArray(data)) {
                                                setAvailableTables(data.filter((t) => t.status === 'available'));
                                              } else {
                                                setAvailableTables([]);
                                              }
                                            })
                                            .catch(() => setAvailableTables([]));
                                        } catch (err) {
                                          alert('Failed to release table');
                                        }
                                      }}
                                    >Release Table</button>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
    </div>
  );
}

export default CustomerDashboard;