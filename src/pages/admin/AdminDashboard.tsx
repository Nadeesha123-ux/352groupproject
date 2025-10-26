import React, { useEffect, useState } from 'react';
import { apiJson } from '../../utils/api';

interface DashboardStats {
  reservationsTodayTables: number;
  reservationsTodayRooms: number;
  currentEvents: number;
  activeOrders: number;
  dailyRevenue: number;
  customerRating: number;
}

const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentActivity, setRecentActivity] = useState<any[]>([]);
  const [weeklyRevenue, setWeeklyRevenue] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      apiJson('/api/admin/dashboard'),
      apiJson('/api/admin/recent-activity'),
      apiJson('/api/admin/weekly-revenue'),
    ])
      .then(([dashboardData, activityData, revenueData]) => {
        setStats(dashboardData as DashboardStats);
        setRecentActivity(Array.isArray(activityData) ? activityData : []);
        setWeeklyRevenue(Array.isArray(revenueData) ? revenueData : []);
      })
      .catch(() => setError('Failed to load dashboard data'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Admin Dashboard</h1>
      {/* Tab bar for admin navigation */}
      <div className="flex gap-2 mb-6">
        <button className="px-4 py-2 rounded-lg bg-blue-600 text-white font-semibold">Overview</button>
        <button className="px-4 py-2 rounded-lg bg-gray-100 text-gray-700 font-semibold">Staff Management</button>
        <button className="px-4 py-2 rounded-lg bg-gray-100 text-gray-700 font-semibold">Reports</button>
        <a href="/admin/tables" className="px-4 py-2 rounded-lg bg-emerald-100 text-emerald-700 font-semibold">Manage Tables</a>
        <a href="/admin/rooms" className="px-4 py-2 rounded-lg bg-blue-100 text-blue-700 font-semibold">Manage Rooms</a>
      </div>
      {loading ? <p>Loading dashboard...</p> : error ? <p className="text-red-600">{error}</p> : stats && (
        <>
          <div className="grid md:grid-cols-3 gap-6 mb-6">
            <div className="bg-white rounded-xl shadow-md p-6">
              <h2 className="text-lg font-bold mb-2">Reservations Today (Tables)</h2>
              <p className="text-3xl font-bold text-blue-600">{stats.reservationsTodayTables}</p>
            </div>
            <div className="bg-white rounded-xl shadow-md p-6">
              <h2 className="text-lg font-bold mb-2">Reservations Today (Rooms)</h2>
              <p className="text-3xl font-bold text-blue-600">{stats.reservationsTodayRooms}</p>
            </div>
            <div className="bg-white rounded-xl shadow-md p-6">
              <h2 className="text-lg font-bold mb-2">Current Events</h2>
              <p className="text-3xl font-bold text-orange-600">{stats.currentEvents}</p>
            </div>
            <div className="bg-white rounded-xl shadow-md p-6">
              <h2 className="text-lg font-bold mb-2">Active Orders</h2>
              <p className="text-3xl font-bold text-green-600">{stats.activeOrders}</p>
            </div>
            <div className="bg-white rounded-xl shadow-md p-6">
              <h2 className="text-lg font-bold mb-2">Daily Revenue</h2>
              <p className="text-3xl font-bold text-emerald-600">${stats.dailyRevenue}</p>
            </div>
            <div className="bg-white rounded-xl shadow-md p-6">
              <h2 className="text-lg font-bold mb-2">Customer Rating</h2>
              <p className="text-3xl font-bold text-yellow-600">{stats.customerRating} / 5</p>
            </div>
          </div>
          <div className="flex gap-6">
            <div className="bg-white rounded-lg p-4 flex-1">
              <div className="font-semibold mb-2">Weekly Revenue</div>
              <div className="flex items-end gap-2 h-32">
                {weeklyRevenue.map((rev, idx) => (
                  <div key={idx} className="flex flex-col items-center">
                    <div className="bg-blue-500 w-8" style={{ height: `${rev / 100}px` }}></div>
                    <div className="text-xs mt-1">Day {idx + 1}</div>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-white rounded-lg p-4 flex-1">
              <div className="font-semibold mb-2">Recent Activity</div>
              <ul>
                {recentActivity.map((activity, idx) => (
                  <li key={idx} className="mb-2">
                    <span className={
                      activity.type === 'order' ? 'text-blue-600' :
                      activity.type === 'reservation' ? 'text-green-600' :
                      activity.type === 'staff' ? 'text-orange-600' :
                      'text-yellow-700'
                    }>
                      ●
                    </span>
                    <span className="ml-2">{activity.text}</span>
                    <span className="ml-2 text-xs text-gray-500">{activity.time}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default AdminDashboard;
