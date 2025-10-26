import React, { useState } from 'react';
import { apiFetch, buildImageUrl } from '../../utils/api';
import { Users, Calendar, Home, ShoppingCart, DollarSign, Star, TrendingUp, BarChart3, Plus, Edit, Trash2, UserPlus } from 'lucide-react';

function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<'overview' | 'staff' | 'reports'>('overview');
  const [showAddStaff, setShowAddStaff] = useState(false);
  const [newStaff, setNewStaff] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    nic: '',
    role: '',
    salary: '',
    password: ''
  });

  // Mock data - replace with API calls
  const stats = {
    reservationsToday: {
      tables: 15,
      rooms: 8
    },
    runningEvents: 3,
    activeOrders: 12,
    dailyRevenue: 4250.00,
    customerRating: 4.8
  };

  const staffMembers = [
    {
      id: 'REC001',
      name: 'Alice Johnson',
      role: 'receptionist',
      email: 'alice@restaurant.com',
      phone: '+1234567890',
      address: '123 Main St',
      nic: 'NIC123456789',
      salary: 3500,
      enrollDate: '2023-01-15',
      status: 'active',
      profileImage: 'https://images.pexels.com/photos/1181686/pexels-photo-1181686.jpeg?auto=compress&cs=tinysrgb&w=100&h=100&dpr=2'
    },
    {
      id: 'CHF001',
      name: 'Bob Smith',
      role: 'chef',
      email: 'bob@restaurant.com',
      phone: '+1234567891',
      address: '456 Oak Ave',
      nic: 'NIC123456790',
      salary: 4500,
      enrollDate: '2023-02-01',
      status: 'active',
      profileImage: 'https://images.pexels.com/photos/1043471/pexels-photo-1043471.jpeg?auto=compress&cs=tinysrgb&w=100&h=100&dpr=2'
    },
    {
      id: 'REC002',
      name: 'Carol Davis',
      role: 'receptionist',
      email: 'carol@restaurant.com',
      phone: '+1234567892',
      address: '789 Pine St',
      nic: 'NIC123456791',
      salary: 3200,
      enrollDate: '2023-03-10',
      status: 'resigned',
      resignDate: '2023-12-15',
      profileImage: 'https://images.pexels.com/photos/1181424/pexels-photo-1181424.jpeg?auto=compress&cs=tinysrgb&w=100&h=100&dpr=2'
    }
  ];

  const recentActivity = [
    { type: 'order', message: 'New order received from Table 5', time: '2 minutes ago' },
    { type: 'reservation', message: 'Table reservation confirmed for tonight', time: '5 minutes ago' },
    { type: 'staff', message: 'Alice Johnson clocked in', time: '1 hour ago' },
    { type: 'event', message: 'Gold Package event confirmed for next week', time: '2 hours ago' }
  ];

  const monthlyStats = {
    revenue: [3200, 3800, 4100, 4250, 3900, 4500, 4800],
    orders: [45, 52, 48, 61, 55, 67, 72],
    customers: [120, 135, 142, 158, 149, 167, 178]
  };

  const handleAddStaff = async () => {
    if (!newStaff.name || !newStaff.email || !newStaff.role || !newStaff.password) {
      alert('Please fill in all required fields');
      return;
    }

    const staffId = `${newStaff.role.toUpperCase().slice(0, 3)}${String(Date.now()).slice(-3)}`;
    const staffData = {
      staffId,
      name: newStaff.name,
      email: newStaff.email,
      phone: newStaff.phone,
      address: newStaff.address,
      nic: newStaff.nic,
      role: newStaff.role,
      salary: parseFloat(newStaff.salary) || 0,
      password: newStaff.password,
      enrollDate: new Date().toISOString().split('T')[0],
      resignDate: '',
      profileImage: ''
    };
    try {
      const res = await apiFetch('/api/auth/register-staff', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'role': 'admin'
        },
        body: JSON.stringify(staffData)
      });
      if (!res.ok) {
        const error = await res.text();
        throw new Error(error || 'Failed to add staff member');
      }
      const result = await res.json();
      alert(`Staff member added successfully!\nStaff ID: ${staffId}`);
      setNewStaff({
        name: '',
        email: '',
        phone: '',
        address: '',
        nic: '',
        role: '',
        salary: '',
        password: ''
      });
      setShowAddStaff(false);
    } catch (err: any) {
      alert(err.message || 'Failed to add staff member');
    }
  };

  const handleEditStaff = (staffId: string) => {
    alert(`Edit staff member ${staffId}`);
  };

  const handleRemoveStaff = (staffId: string) => {
    if (confirm('Are you sure you want to remove this staff member?')) {
      alert(`Staff member ${staffId} removed`);
    }
  };

  const handleResignStaff = (staffId: string) => {
    const resignDate = prompt('Enter resignation date (YYYY-MM-DD):');
    if (resignDate) {
      alert(`Staff member ${staffId} marked as resigned on ${resignDate}`);
    }
  };

  const generateReport = (type: 'weekly' | 'monthly') => {
    alert(`Generating ${type} report...`);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Admin Dashboard</h1>
          <p className="text-gray-600">Manage restaurant operations and staff</p>
        </div>

        {/* Navigation Tabs */}
        <div className="flex space-x-1 bg-white rounded-lg p-1 shadow-md mb-8">
          {[
            { key: 'overview', label: 'Overview' },
            { key: 'staff', label: 'Staff Management' },
            { key: 'reports', label: 'Reports' }
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as any)}
              className={`px-6 py-3 rounded-md font-medium transition-colors ${
                activeTab === tab.key
                  ? 'bg-purple-600 text-white'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            {/* Stats Cards */}
            <div className="grid md:grid-cols-2 lg:grid-cols-6 gap-6">
              <div className="bg-white rounded-xl shadow-md p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Tables Today</p>
                    <p className="text-2xl font-bold text-blue-600">{stats.reservationsToday.tables}</p>
                  </div>
                  <Calendar className="w-8 h-8 text-blue-600" />
                </div>
              </div>
              
              <div className="bg-white rounded-xl shadow-md p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Rooms Today</p>
                    <p className="text-2xl font-bold text-emerald-600">{stats.reservationsToday.rooms}</p>
                  </div>
                  <Home className="w-8 h-8 text-emerald-600" />
                </div>
              </div>
              
              <div className="bg-white rounded-xl shadow-md p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Running Events</p>
                    <p className="text-2xl font-bold text-orange-600">{stats.runningEvents}</p>
                  </div>
                  <Users className="w-8 h-8 text-orange-600" />
                </div>
              </div>
              
              <div className="bg-white rounded-xl shadow-md p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Active Orders</p>
                    <p className="text-2xl font-bold text-purple-600">{stats.activeOrders}</p>
                  </div>
                  <ShoppingCart className="w-8 h-8 text-purple-600" />
                </div>
              </div>
              
              <div className="bg-white rounded-xl shadow-md p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Daily Revenue</p>
                    <p className="text-2xl font-bold text-green-600">${stats.dailyRevenue}</p>
                  </div>
                  <DollarSign className="w-8 h-8 text-green-600" />
                </div>
              </div>
              
              <div className="bg-white rounded-xl shadow-md p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Customer Rating</p>
                    <p className="text-2xl font-bold text-yellow-600">{stats.customerRating}</p>
                  </div>
                  <Star className="w-8 h-8 text-yellow-600" />
                </div>
              </div>
            </div>

            {/* Charts and Activity */}
            <div className="grid lg:grid-cols-2 gap-8">
              {/* Revenue Chart */}
              <div className="bg-white rounded-xl shadow-md p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">Weekly Revenue</h3>
                  <TrendingUp className="w-5 h-5 text-green-600" />
                </div>
                <div className="h-64 flex items-end justify-between space-x-2">
                  {monthlyStats.revenue.map((value, index) => (
                    <div key={index} className="flex flex-col items-center">
                      <div 
                        className="bg-blue-600 rounded-t-lg w-8 transition-all hover:bg-blue-700"
                        style={{ height: `${(value / Math.max(...monthlyStats.revenue)) * 200}px` }}
                      ></div>
                      <span className="text-xs text-gray-600 mt-2">Day {index + 1}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recent Activity */}
              <div className="bg-white rounded-xl shadow-md p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
                <div className="space-y-4">
                  {recentActivity.map((activity, index) => (
                    <div key={index} className="flex items-start space-x-3">
                      <div className={`w-2 h-2 rounded-full mt-2 ${
                        activity.type === 'order' ? 'bg-blue-500' :
                        activity.type === 'reservation' ? 'bg-green-500' :
                        activity.type === 'staff' ? 'bg-orange-500' :
                        'bg-purple-500'
                      }`}></div>
                      <div>
                        <p className="text-sm text-gray-900">{activity.message}</p>
                        <p className="text-xs text-gray-500">{activity.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'staff' && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-md p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-900">Staff Members</h3>
                <button
                  onClick={() => setShowAddStaff(true)}
                  className="flex items-center space-x-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Add Staff</span>
                </button>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Staff</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Staff ID</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Role</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Contact</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Salary</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Status</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {staffMembers.map((staff) => (
                      <tr key={staff.id} className="border-b border-gray-100">
                        <td className="py-3 px-4">
                          <div className="flex items-center space-x-3">
                            <img 
                              src={buildImageUrl(staff.profileImage)} 
                              alt={staff.name}
                              className="w-10 h-10 rounded-full object-cover"
                            />
                            <div>
                              <p className="font-medium text-gray-900">{staff.name}</p>
                              <p className="text-sm text-gray-600">{staff.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4 font-mono text-sm text-gray-600">{staff.id}</td>
                        <td className="py-3 px-4">
                          <span className="capitalize text-gray-900">{staff.role}</span>
                        </td>
                        <td className="py-3 px-4 text-gray-600">{staff.phone}</td>
                        <td className="py-3 px-4 font-semibold text-gray-900">${staff.salary}</td>
                        <td className="py-3 px-4">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            staff.status === 'active' 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-red-100 text-red-800'
                          }`}>
                            {staff.status}
                          </span>
                          {staff.status === 'resigned' && staff.resignDate && (
                            <p className="text-xs text-gray-500 mt-1">Resigned: {staff.resignDate}</p>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex space-x-2">
                            <button
                              onClick={() => handleEditStaff(staff.id)}
                              className="text-blue-600 hover:text-blue-700"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            {staff.status === 'active' && (
                              <button
                                onClick={() => handleResignStaff(staff.id)}
                                className="text-orange-600 hover:text-orange-700"
                              >
                                Resign
                              </button>
                            )}
                            <button
                              onClick={() => handleRemoveStaff(staff.id)}
                              className="text-red-600 hover:text-red-700"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Add Staff Modal */}
            {showAddStaff && (
              <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-xl font-semibold text-gray-900">Add New Staff Member</h3>
                    <button
                      onClick={() => setShowAddStaff(false)}
                      className="text-gray-500 hover:text-gray-700"
                    >
                      ×
                    </button>
                  </div>
                  
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Full Name *</label>
                      <input
                        type="text"
                        value={newStaff.name}
                        onChange={(e) => setNewStaff(prev => ({ ...prev, name: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Email *</label>
                      <input
                        type="email"
                        value={newStaff.email}
                        onChange={(e) => setNewStaff(prev => ({ ...prev, email: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Phone</label>
                      <input
                        type="tel"
                        value={newStaff.phone}
                        onChange={(e) => setNewStaff(prev => ({ ...prev, phone: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">NIC Number</label>
                      <input
                        type="text"
                        value={newStaff.nic}
                        onChange={(e) => setNewStaff(prev => ({ ...prev, nic: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Role *</label>
                      <select
                        value={newStaff.role}
                        onChange={(e) => setNewStaff(prev => ({ ...prev, role: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      >
                        <option value="">Select role</option>
                        <option value="receptionist">Receptionist</option>
                        <option value="chef">Chef</option>
                        <option value="admin">Admin/Manager</option>
                        <option value="event coordinator">Event Coordinator</option>
                      </select>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Salary</label>
                      <input
                        type="number"
                        value={newStaff.salary}
                        onChange={(e) => setNewStaff(prev => ({ ...prev, salary: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      />
                    </div>
                    
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-2">Address</label>
                      <textarea
                        value={newStaff.address}
                        onChange={(e) => setNewStaff(prev => ({ ...prev, address: e.target.value }))}
                        rows={2}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      />
                    </div>
                    
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-2">Password *</label>
                      <input
                        type="password"
                        value={newStaff.password}
                        onChange={(e) => setNewStaff(prev => ({ ...prev, password: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      />
                    </div>
                  </div>
                  
                  <div className="flex gap-3 mt-6">
                    <button
                      onClick={() => setShowAddStaff(false)}
                      className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:border-gray-400 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleAddStaff}
                      className="flex-1 px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                    >
                      Add Staff Member
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'reports' && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-md p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-6">Generate Reports</h3>
              <div className="grid md:grid-cols-2 gap-6">
                <div className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center space-x-3 mb-4">
                    <BarChart3 className="w-8 h-8 text-blue-600" />
                    <div>
                      <h4 className="font-semibold text-gray-900">Weekly Report</h4>
                      <p className="text-sm text-gray-600">Feedback, menu performance, and revenue</p>
                    </div>
                  </div>
                  <button
                    onClick={() => generateReport('weekly')}
                    className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Generate Weekly Report
                  </button>
                </div>
                
                <div className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center space-x-3 mb-4">
                    <BarChart3 className="w-8 h-8 text-emerald-600" />
                    <div>
                      <h4 className="font-semibold text-gray-900">Monthly Report</h4>
                      <p className="text-sm text-gray-600">Comprehensive business analytics</p>
                    </div>
                  </div>
                  <button
                    onClick={() => generateReport('monthly')}
                    className="w-full px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors"
                  >
                    Generate Monthly Report
                  </button>
                </div>
              </div>
            </div>

            {/* Sample Analytics */}
            <div className="grid lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-xl shadow-md p-6">
                <h4 className="font-semibold text-gray-900 mb-4">Popular Menu Items</h4>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-700">Grilled Salmon</span>
                    <span className="font-semibold text-blue-600">156 orders</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-700">Ribeye Steak</span>
                    <span className="font-semibold text-blue-600">142 orders</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-700">Caesar Salad</span>
                    <span className="font-semibold text-blue-600">98 orders</span>
                  </div>
                </div>
              </div>
              
              <div className="bg-white rounded-xl shadow-md p-6">
                <h4 className="font-semibold text-gray-900 mb-4">Room Performance</h4>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-700">Deluxe Room</span>
                    <span className="font-semibold text-emerald-600">$4,500</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-700">Family Suite</span>
                    <span className="font-semibold text-emerald-600">$3,750</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-700">Presidential Suite</span>
                    <span className="font-semibold text-emerald-600">$2,400</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminDashboard;