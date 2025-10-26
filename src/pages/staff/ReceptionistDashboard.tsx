import { useState, useEffect } from 'react';
import { apiFetch, apiJson } from '../../utils/api';
import AvailableTablesModal from './AvailableTablesModal';
import AvailableRoomsModal from './AvailableRoomsModal';
import { Users, Calendar, Home, ShoppingCart, Clock, CheckCircle, DollarSign, Search } from 'lucide-react';

interface Order {
  id: string;
  customerCode: string;
  tableNumber: string;
  items: string[];
  total: number;
  status: string;
  time: string;
}

interface Reservation {
  id: number;
  user_id?: number;
  type?: string;
  number?: string;
  date?: string;
  time?: string;
  guests?: number;
  status?: string;
  table_number?: string;
  customerCode?: string;
  customerName?: string;
  tableNumber?: string;
  total?: number;
}

interface RoomBooking {
  id: string;
  customerCode: string;
  customerName: string;
  roomNumber: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  status: string;
  total: number;
}

interface EventBooking {
  id: string;
  customerCode: string;
  customerName: string;
  eventCode: string;
  package?: string;
  date?: string;
  time?: string;
  guests?: number;
  status?: string;
  total?: number;
  advance?: number;
  remaining?: number;
  // optional fields some backends return
  name?: string;
  location?: string;
}

function ReceptionistDashboard() {
  const [payments, setPayments] = useState<any[]>([]);
  // For order selection
  const [selectedOrderIds, setSelectedOrderIds] = useState<string[]>([]);
  // Modal state
  const [showTablesModal, setShowTablesModal] = useState(false);
  const [showRoomsModal, setShowRoomsModal] = useState(false);
  const [availableTables, setAvailableTables] = useState<any[]>([]);
  const [availableRooms, setAvailableRooms] = useState<any[]>([]);
  const [selectedTableIds, setSelectedTableIds] = useState<string[]>([]);
  const [selectedRoomIds, setSelectedRoomIds] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<'overview' | 'orders' | 'reservations' | 'events' | 'payments'>('overview');
  const [filterValue, setFilterValue] = useState('');

  // State for API data
  const [stats, setStats] = useState({
    currentOrders: 0,
    tableReservations: 0,
    roomBookings: 0,
    activeEvents: 0,
    dailyRevenue: 0
  });
  const [currentOrders, setCurrentOrders] = useState<Order[]>([]);
  const [tableReservations, setTableReservations] = useState<Reservation[]>([]);
  const [roomBookings, setRoomBookings] = useState<RoomBooking[]>([]);
  const [events, setEvents] = useState<EventBooking[]>([]);

  useEffect(() => {
    // Fetch payments
    apiJson('/api/payments')
      .then(data => setPayments(data))
      .catch(() => setPayments([]));
        {activeTab === 'payments' && (
          <div className="bg-white rounded-xl shadow-md p-6">
            <h2 className="text-lg font-semibold mb-4">Payments</h2>
            <table className="w-full">
              <thead>
                <tr>
                  <th>Payment ID</th>
                  <th>Order/Reservation ID</th>
                  <th>Customer</th>
                  <th>Amount</th>
                  <th>Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {Array.isArray(payments) && payments.length > 0 ? (
                  payments.map((payment) => (
                    <tr key={payment.id}>
                      <td>{payment.id}</td>
                      <td>{payment.orderId || payment.reservationId}</td>
                      <td>{payment.customerName || payment.customerCode}</td>
                      <td>{payment.amount}</td>
                      <td>{payment.date}</td>
                      <td>{payment.status}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center' }}>No payments found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
    // Fetch available tables (backend exposes /available)
    apiJson('/api/tables/available')
      .then(setAvailableTables)
      .catch(() => setAvailableTables([]));
    // Fetch rooms (backend exposes all rooms; UI will show only available ones)
    apiJson('/api/rooms')
      .then(setAvailableRooms)
      .catch(() => setAvailableRooms([]));
    // Fetch orders
    apiJson('/api/orders')
      .then(data => setCurrentOrders(data))
      .catch(() => setCurrentOrders([]));
    // Fetch reservations
    apiJson('/api/reservations')
      .then(data => setTableReservations(data))
      .catch(() => setTableReservations([]));
    // Fetch room reservations (not all rooms)
    apiJson('/api/reservations?type=room')
      .then(data => setRoomBookings(data))
      .catch(() => setRoomBookings([]));
    // Fetch events
    apiJson('/api/events')
      .then(data => setEvents(data))
      .catch(() => setEvents([]));
    // Optionally, fetch stats from backend
    apiJson('/api/admin/dashboard')
      .then(data => setStats(data))
      .catch(() => {});
  }, []);

  // const generateCustomerCode = (type: 'table' | 'room') => {
  //   if (type === 'table') {
  //     setShowTablesModal(true);
  //   } else {
  //     setShowRoomsModal(true);
  //   }
  // };

  // Table modal handlers
  const handleSelectTable = (id: string) => {
  setSelectedTableIds(prev => prev.includes(id) ? prev.filter(tid => tid !== id) : [...prev, id]);
  };
  const handleGenerateTableCode = async () => {
    // Call backend to generate code and update status
    const res = await apiFetch('/api/tables/generate-customer-code', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tableIds: selectedTableIds }) // selectedTableIds now contains tableNumbers
    });
    if (res.ok) {
      const result = await res.json();
      let msg = '';
      if (Array.isArray(result) && result.length > 0) {
        msg = result.map(t => `Table ${t.tableNumber}: Customer Code ${t.customerCode}`).join('\n');
      } else {
        msg = 'No tables updated.';
      }
      alert(msg);
      setShowTablesModal(false);
      setSelectedTableIds([]);
      // Optionally refresh available tables
      apiJson('/api/tables?status=available')
        .then(setAvailableTables)
        .catch(() => setAvailableTables([]));
    } else {
      alert('Failed to generate customer code.');
    }
  };
  // Room modal handlers
  const handleSelectRoom = (id: string) => {
    setSelectedRoomIds(prev => prev.includes(id) ? prev.filter(rid => rid !== id) : [...prev, id]);
  };
  const handleGenerateRoomCode = async () => {
    // Call backend to generate code and update status
    // Backend expects numeric room IDs (Long). Convert before sending.
    const numericIds = selectedRoomIds.map(id => Number(id));
    const res = await apiFetch('/api/rooms/generate-customer-code', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ roomIds: numericIds })
    });
    if (res.ok) {
      const result = await res.json();
      let msg = '';
      if (Array.isArray(result) && result.length > 0) {
        msg = result.map(r => `Room ${r.number || r.roomNumber}: Customer Code ${r.customerCode}`).join('\n');
      } else {
        msg = 'No rooms updated.';
      }
      alert(msg);
      setShowRoomsModal(false);
      setSelectedRoomIds([]);
      // Optionally refresh available rooms
      apiJson('/api/rooms?status=available')
        .then(setAvailableRooms)
        .catch(() => setAvailableRooms([]));
    } else {
      alert('Failed to generate room customer code.');
    }
  };

  const completeOrder = (orderId: string) => {
    if (confirm('Mark this order as completed?')) {
      apiFetch(`/api/orders/${orderId}/complete`, { method: 'POST' })
        .then(res => {
          if (res.ok) {
            setCurrentOrders(prev => prev.filter(o => o.id !== orderId));
            alert(`Order ${orderId} marked as completed. Payment recorded.`);
          } else {
            alert('Failed to complete order.');
          }
        })
        .catch(() => alert('Error completing order.'));
    }
  };

  // Complete selected orders
  const completeSelectedOrders = async () => {
    if (selectedOrderIds.length === 0) return alert('No orders selected.');
    if (!confirm('Mark selected orders as completed?')) return;
    try {
      const res = await apiFetch('/api/orders/complete-multiple', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderIds: selectedOrderIds })
      });
      if (res.ok) {
        setCurrentOrders(prev => prev.filter(o => !selectedOrderIds.includes(o.id)));
        setSelectedOrderIds([]);
        alert('Selected orders marked as completed. Payments recorded.');
      } else {
        alert('Failed to complete selected orders.');
      }
    } catch {
      alert('Error completing selected orders.');
    }
  };

  const completeReservation = async (reservationId: string) => {
    if (confirm('Complete this reservation and process payment?')) {
      try {
        const res = await apiFetch(`/api/reservations/table/${reservationId}/complete`, { method: 'POST' });
        if (res.ok) {
          setTableReservations(prev => prev.filter(r => String(r.id) !== String(reservationId)));
          // Optionally refresh stats/daily revenue
          apiJson('/api/admin/dashboard')
            .then(data => setStats(stats => ({ ...stats, dailyRevenue: data.dailyRevenue })))
            .catch(() => {});
          alert(`Reservation ${reservationId} completed. Payment processed.`);
        } else {
          alert('Failed to complete reservation.');
        }
      } catch (err) {
        alert('Error completing reservation.');
      }
    }
  };

  // const completeRoomBooking = async (bookingId: string) => {
  //   if (confirm('Complete this room booking and process payment?')) {
  //     try {
  //       const res = await fetch(`/api/reservations/room/${bookingId}/complete`, { method: 'POST' });
  //       if (res.ok) {
  //         setRoomBookings(prev => prev.filter(r => r.id !== bookingId));
  //         // Optionally refresh stats/daily revenue
  //         fetch('/api/admin/dashboard')
  //           .then(res => res.json())
  //           .then(data => setStats(stats => ({ ...stats, dailyRevenue: data.dailyRevenue })))
  //           .catch(() => {});
  //         alert(`Room booking ${bookingId} completed. Payment processed.`);
  //       } else {
  //         alert('Failed to complete room booking.');
  //       }
  //     } catch (err) {
  //       alert('Error completing room booking.');
  //     }
  //   }
  // };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'confirmed': return 'bg-blue-100 text-blue-800';
      case 'cooking': return 'bg-orange-100 text-orange-800';
      case 'ready': return 'bg-green-100 text-green-800';
      case 'checked-in': return 'bg-emerald-100 text-emerald-800';
      case 'completed': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Receptionist Dashboard</h1>
          <p className="text-gray-600">Manage orders, reservations, and customer service</p>
        </div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-5 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Current Orders</p>
                <p className="text-2xl font-bold text-blue-600">{stats.currentOrders}</p>
              </div>
              <ShoppingCart className="w-8 h-8 text-blue-600" />
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Table Reservations</p>
                <p className="text-2xl font-bold text-emerald-600">{stats.tableReservations}</p>
              </div>
              <Calendar className="w-8 h-8 text-emerald-600" />
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Room Bookings</p>
                <p className="text-2xl font-bold text-orange-600">{stats.roomBookings}</p>
              </div>
              <Home className="w-8 h-8 text-orange-600" />
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Active Events</p>
                <p className="text-2xl font-bold text-purple-600">{stats.activeEvents}</p>
              </div>
              <Users className="w-8 h-8 text-purple-600" />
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
        </div>

        {/* Navigation Tabs */}
        <div className="flex space-x-1 bg-white rounded-lg p-1 shadow-md mb-8">
          {[
            { key: 'overview', label: 'Overview' },
            { key: 'orders', label: 'Orders' },
            { key: 'reservations', label: 'Reservations' },
            { key: 'events', label: 'Events' },
            { key: 'payments', label: 'Payments' }
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as any)}
              className={`px-4 py-2 rounded-md font-medium transition-colors ${
                activeTab === tab.key
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content */}
        {activeTab === 'overview' && (
          <>
            <div className="grid lg:grid-cols-2 gap-8">
              {/* Quick Actions */}
              <div className="bg-white rounded-xl shadow-md p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
                <div className="space-y-3">
                  <button
                    onClick={() => setShowTablesModal(true)}
                    className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    <Calendar className="w-5 h-5" />
                    <span>Generate Table Customer Code</span>
                  </button>
                  <button
                    onClick={() => setShowRoomsModal(true)}
                    className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors"
                  >
                    <span>Generate Room Customer Code</span>
                  </button>
                </div>
                {/* Modals for selecting available tables/rooms */}
                {showTablesModal && (
                  <AvailableTablesModal
                    tables={availableTables}
                    selectedTableIds={selectedTableIds}
                    onSelect={handleSelectTable}
                    onClose={() => setShowTablesModal(false)}
                    onGenerateCode={handleGenerateTableCode}
                  />
                )}
                {showRoomsModal && (
                  <AvailableRoomsModal
                    rooms={availableRooms}
                    selectedRoomIds={selectedRoomIds}
                    onSelect={handleSelectRoom}
                    onClose={() => setShowRoomsModal(false)}
                    onGenerateCode={handleGenerateRoomCode}
                  />
                )}
                <div className="flex items-center space-x-3 p-3 bg-orange-50 rounded-lg">
                  <Calendar className="w-5 h-5 text-orange-600" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">New reservation</p>
                    <p className="text-xs text-gray-600">Table 7 • 10 minutes ago</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="card mt-8">
              <h2>Room Bookings</h2>
              <table>
                <thead>
                  <tr>
                    <th>Booking ID</th>
                    <th>Customer Code</th>
                    <th>Customer</th>
                    <th>Room</th>
                    <th>Check-in/out</th>
                    <th>Guests</th>
                    <th>Total</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {roomBookings && roomBookings.length > 0 ? (
                    roomBookings.map((booking) => (
                      <tr key={booking.id}>
                        <td>{booking.id}</td>
                        <td>{booking.customerCode}</td>
                        <td>{booking.customerName}</td>
                        <td>{booking.roomNumber}</td>
                        <td>{booking.checkIn} - {booking.checkOut}</td>
                        <td>{booking.guests}</td>
                        <td>{booking.total}</td>
                        <td>{booking.status}</td>
                        <td>
                          <button>Complete</button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={9} style={{ textAlign: 'center' }}>No room bookings found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}

        {activeTab === 'orders' && (
          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900">Current Orders</h3>
              <div className="flex items-center space-x-3">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="text"
                    placeholder="Search by table or customer code..."
                    value={filterValue}
                    onChange={(e) => setFilterValue(e.target.value)}
                    className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>
            </div>
            
            <div className="mb-4">
              <button
                onClick={completeSelectedOrders}
                className="px-4 py-2 bg-green-700 text-white rounded-lg font-semibold disabled:opacity-50"
                disabled={selectedOrderIds.length === 0}
              >
                Complete Selected
              </button>
            </div>
            <div className="overflow-x-auto">
              {currentOrders.length === 0 ? (
                <div className="p-6 text-center text-gray-500">No ongoing orders found.</div>
              ) : (
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="py-3 px-4"></th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Order ID</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Customer Code</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Table</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Items</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Total</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Status</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Time</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentOrders.map((order) => (
                      <tr key={order.id} className="border-b border-gray-100">
                        <td className="py-3 px-4">
                          <input
                            type="checkbox"
                            checked={selectedOrderIds.includes(order.id)}
                            onChange={e => {
                              setSelectedOrderIds(prev =>
                                e.target.checked
                                  ? [...prev, order.id]
                                  : prev.filter(id => id !== order.id)
                              );
                            }}
                          />
                        </td>
                        <td className="py-3 px-4 font-medium text-gray-900">{order.id ?? '-'}</td>
                        <td className="py-3 px-4 text-gray-600 font-mono text-sm">{order.customerCode ?? '-'}</td>
                        <td className="py-3 px-4 text-gray-900">{order.tableNumber ?? '-'}</td>
                        <td className="py-3 px-4 text-gray-600">{Array.isArray(order.items) ? order.items.join(', ') : '-'}</td>
                        <td className="py-3 px-4 font-semibold text-gray-900">{typeof order.total === 'number' ? `$${order.total}` : '-'}</td>
                        <td className="py-3 px-4">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
                            {order.status ?? '-'}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-gray-600">{order.time ?? '-'}</td>
                        <td className="py-3 px-4">
                          {order.status === 'ready' && (
                            <button
                              onClick={() => completeOrder(order.id)}
                              className="px-3 py-1 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm"
                            >
                              Complete
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}

        {activeTab === 'reservations' && (
          <div className="space-y-6">
            {/* Table Reservations */}
            <div className="bg-white rounded-xl shadow-md p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Table Reservations</h3>
              <div className="overflow-x-auto">
                {tableReservations.length === 0 ? (
                  <div className="p-6 text-center text-gray-500">No reservations found.</div>
                ) : (
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-200">
                        <th className="text-left py-3 px-4 font-medium text-gray-900">Reservation ID</th>
                        <th className="text-left py-3 px-4 font-medium text-gray-900">Customer Code</th>
                        <th className="text-left py-3 px-4 font-medium text-gray-900">Customer</th>
                        <th className="text-left py-3 px-4 font-medium text-gray-900">Table</th>
                        <th className="text-left py-3 px-4 font-medium text-gray-900">Date & Time</th>
                        <th className="text-left py-3 px-4 font-medium text-gray-900">Guests</th>
                        <th className="text-left py-3 px-4 font-medium text-gray-900">Total</th>
                        <th className="text-left py-3 px-4 font-medium text-gray-900">Status</th>
                        <th className="text-left py-3 px-4 font-medium text-gray-900">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {tableReservations.map((reservation) => (
                        <tr key={reservation.id} className="border-b border-gray-100">
                          <td className="py-3 px-4 font-medium text-gray-900">{reservation.id}</td>
                          <td className="py-3 px-4 text-gray-600 font-mono text-sm">{reservation.customerCode || reservation.user_id}</td>
                          <td className="py-3 px-4 text-gray-900">{reservation.customerName}</td>
                          <td className="py-3 px-4 text-gray-900">{reservation.tableNumber || reservation.number}</td>
                          <td className="py-3 px-4 text-gray-600">{reservation.date} {reservation.time}</td>
                          <td className="py-3 px-4 text-gray-900">{reservation.guests}</td>
                          <td className="py-3 px-4 font-semibold text-gray-900">{typeof reservation.total === 'number' ? `$${reservation.total}` : ''}</td>
                          <td className="py-3 px-4">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(reservation.status || "")}`}> 
                              {reservation.status}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <button
                              onClick={() => completeReservation(String(reservation.id))}
                              className="px-3 py-1 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
                            >
                              Complete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>

            {/* Room Bookings */}
            <div className="bg-white rounded-xl shadow-md p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Room Bookings</h3>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Booking ID</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Customer Code</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Customer</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Room</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Check-in/out</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Guests</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Total</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Status</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {roomBookings.map((booking) => (
                      <tr key={booking.id} className="border-b border-gray-100">
                        <td className="py-3 px-4 font-medium text-gray-900">{booking.id}</td>
                        <td className="py-3 px-4 text-gray-600 font-mono text-sm">{booking.customerCode}</td>
                        <td className="py-3 px-4 text-gray-900">{booking.customerName}</td>
                        <td className="py-3 px-4 text-gray-900">{booking.roomNumber}</td>
                        <td className="py-3 px-4 text-gray-600">{booking.checkIn} - {booking.checkOut}</td>
                        <td className="py-3 px-4 text-gray-900">{booking.guests}</td>
                        <td className="py-3 px-4 font-semibold text-gray-900">${booking.total}</td>
                        <td className="py-3 px-4">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(booking.status)}`}>
                            {booking.status}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <button
                            onClick={() => completeReservation(booking.id)}
                            className="px-3 py-1 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
                          >
                            Complete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'events' && (
          <div className="bg-white rounded-xl shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Event Bookings</h3>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Event ID</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Customer Code</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Customer</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Package</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Date & Time</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Guests</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Total</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Advance</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Status</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {Array.isArray(events) && events.length > 0 ? (
                    events.map((event) => (
                      <tr key={event.id} className="border-b border-gray-100">
                        <td className="py-3 px-4 font-medium text-gray-900">{event.id}</td>
                        <td className="py-3 px-4 text-gray-600 font-mono text-sm">{event.customerCode}</td>
                        <td className="py-3 px-4 text-gray-900">{event.customerName}</td>
                        <td className="py-3 px-4 text-gray-900">{event.package || event.eventCode}</td>
                        <td className="py-3 px-4 text-gray-600">{event.date} {event.time}</td>
                        <td className="py-3 px-4 text-gray-900">{event.guests ?? '-'}</td>
                        <td className="py-3 px-4 font-semibold text-gray-900">{typeof event.total === 'number' ? `$${event.total}` : '-'}</td>
                        <td className="py-3 px-4 text-gray-900">{typeof event.advance === 'number' ? `$${event.advance}` : '-'}</td>
                        <td className="py-3 px-4">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(event.status || '')}`}>{event.status || '-'}</span>
                        </td>
                        <td className="py-3 px-4">
                          <button className="px-3 py-1 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm">Details</button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} style={{ textAlign: 'center' }}>No events found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default ReceptionistDashboard;