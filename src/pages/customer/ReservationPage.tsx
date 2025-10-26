import React, { useState } from 'react';
import { apiJson, apiFetch, buildImageUrl } from '../../utils/api';
import { Calendar, Clock, Users, MapPin, Star, Eye, Plus } from 'lucide-react';
import { useNotifications } from '../../contexts/NotificationContext';
import { useAuth } from '../../contexts/AuthContext';

function ReservationPage() {
  const [activeTab, setActiveTab] = useState<'tables' | 'rooms'>('tables');
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [guestCount, setGuestCount] = useState(2);
  const [checkInDate, setCheckInDate] = useState('');
  const [checkOutDate, setCheckOutDate] = useState('');
  const [tables, setTables] = useState<any[]>([]);
  const [rooms, setRooms] = useState<any[]>([]);
  const [pastReservations, setPastReservations] = useState<any[]>([]);

  // Prefer using Auth context's user id; fallback to parsing localStorage 'user'
  const { user } = useAuth();
  let customerId: string | null | undefined = undefined;
  if (user && user.id) customerId = String(user.id);
  else {
    const stored = localStorage.getItem('user');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (parsed && parsed.id) customerId = String(parsed.id);
      } catch (e) {
        // ignore parse errors
      }
    }
  }
  const { push } = useNotifications();

  React.useEffect(() => {
    apiJson('/api/tables/available')
      .then(data => setTables(data))
      .catch(() => setTables([]));
    apiJson('/api/rooms')
      .then(data => setRooms(data))
      .catch(() => setRooms([]));
    if (customerId) {
      apiJson(`/api/reservations/customer/${encodeURIComponent(customerId)}`)
        .then(data => {
          // Show only completed or confirmed reservations
          const filtered = Array.isArray(data)
            ? data.filter(r => r.status === 'completed' || r.status === 'confirmed')
            : [];
          // Sort by date descending (latest first)
          filtered.sort((a, b) => {
            const dateA = new Date(a.date || a.createdAt || 0).getTime();
            const dateB = new Date(b.date || b.createdAt || 0).getTime();
            return dateB - dateA;
          });
          setPastReservations(filtered.slice(0, 10));
        })
        .catch(() => setPastReservations([]));
    } else {
      setPastReservations([]);
    }
  }, [customerId]);

  const calculateRoomPrice = (basePrice: number) => {
    if (!checkInDate || !checkOutDate) return basePrice;
    
    const checkIn = new Date(checkInDate);
    const checkOut = new Date(checkOutDate);
    const nights = Math.ceil((checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24));
    
    return basePrice * Math.max(1, nights);
  };

  const handleTableReservation = async (table: any) => {
    if (!selectedDate || !selectedTime) {
      push('Please select date and time', 'error');
      return;
    }
    if (!customerId) {
      push('You must be logged in to make a reservation.', 'error');
      return;
    }
    try {
      const payload = {
        userId: customerId ? (isNaN(Number(customerId)) ? customerId : Number(customerId)) : null,
        type: 'table',
        tableNumber: table.tableNumber ?? table.number ?? table.id,
        date: selectedDate,
        time: selectedTime,
        guests: guestCount,
        status: 'confirmed'
      };
      const res = await apiFetch('/api/reservations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error('Booking failed');
      const data = await res.json();
      push(`Table booked! Reservation ID: ${data.id ?? data.reservationId}`, 'success');
      // Refresh available tables
      apiJson('/api/tables/available').then(setTables).catch(() => setTables([]));
      // Clear selection
      setSelectedDate('');
      setSelectedTime('');
      setGuestCount(2);
    } catch (err) {
      console.error('Table booking failed', err);
      push('Failed to book table.', 'error');
    }
  };

  const handleRoomReservation = async (room: any) => {
    if (!checkInDate || !checkOutDate) {
      push('Please select check-in and check-out dates', 'error');
      return;
    }
    if (!customerId) {
      push('You must be logged in to make a reservation.', 'error');
      return;
    }
    try {
      const totalPrice = calculateRoomPrice(room.price);
      const payload = {
        userId: customerId ? (isNaN(Number(customerId)) ? customerId : Number(customerId)) : null,
        type: 'room',
        tableNumber: room.number ?? room.id, // backend uses tableNumber for both
        date: checkInDate,
        time: '',
        guests: guestCount,
        status: 'confirmed',
        total: totalPrice
      };
      const res = await apiFetch('/api/reservations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error('Booking failed');
      const data = await res.json();
      push(`Room booked! Reservation ID: ${data.id ?? data.reservationId}`, 'success');
      // Refresh rooms list
      apiJson('/api/rooms').then(setRooms).catch(() => setRooms([]));
      setCheckInDate('');
      setCheckOutDate('');
    } catch (err) {
      console.error('Room booking failed', err);
      push('Failed to book room.', 'error');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Reservations</h1>
          <p className="text-gray-600">Book tables or rooms for your perfect experience</p>
        </div>

        {/* Tabs */}
        <div className="flex justify-center mb-8">
          <div className="bg-white rounded-lg p-1 shadow-md flex">
            <button
              type="button"
              className={`px-6 py-2 rounded-lg font-medium text-sm transition-colors ${activeTab === 'tables' ? 'bg-blue-600 text-white' : 'text-gray-700 hover:bg-gray-100'}`}
              aria-label="Table Reservations"
              title="Table Reservations"
              onClick={() => setActiveTab('tables')}
            >
              Table Reservations
            </button>
            <button
              type="button"
              className={`px-6 py-2 rounded-lg font-medium text-sm transition-colors ${activeTab === 'rooms' ? 'bg-blue-600 text-white' : 'text-gray-700 hover:bg-gray-100'}`}
              aria-label="Room Bookings"
              title="Room Bookings"
              onClick={() => setActiveTab('rooms')}
            >
              Room Bookings
            </button>
          </div>
        </div>

        <div className="grid lg:grid-cols-4 gap-8">
          {/* Reservation Form */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-md p-6 sticky top-8">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                {activeTab === 'tables' ? 'Table Reservation' : 'Room Booking'}
              </h3>
              
              {activeTab === 'tables' ? (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Date</label>
                    <input
                      type="date"
                      value={selectedDate}
                      onChange={(e) => setSelectedDate(e.target.value)}
                      min={new Date().toISOString().split('T')[0]}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      aria-label="Reservation Date"
                      title="Reservation Date"
                      autoComplete="off"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Time</label>
                    <select
                      value={selectedTime}
                      onChange={(e) => setSelectedTime(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      aria-label="Reservation Time"
                      title="Reservation Time"
                      autoComplete="off"
                    >
                      <option value="">Select time</option>
                      <option value="12:00 PM">12:00 PM</option>
                      <option value="1:00 PM">1:00 PM</option>
                      <option value="2:00 PM">2:00 PM</option>
                      <option value="6:00 PM">6:00 PM</option>
                      <option value="7:00 PM">7:00 PM</option>
                      <option value="8:00 PM">8:00 PM</option>
                      <option value="9:00 PM">9:00 PM</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Guests</label>
                    <div className="flex items-center space-x-3">
                      <button
                        onClick={() => setGuestCount(Math.max(1, guestCount - 1))}
                        className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                        aria-label="Decrease Guest Count"
                        title="Decrease Guest Count"
                      >
                        -
                      </button>
                      <span className="px-4 py-2 text-center font-medium">{guestCount}</span>
                      <button
                        onClick={() => setGuestCount(guestCount + 1)}
                        className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                        aria-label="Increase Guest Count"
                        title="Increase Guest Count"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Check-in Date</label>
                    <input
                      type="date"
                      value={checkInDate}
                      onChange={(e) => setCheckInDate(e.target.value)}
                      min={new Date().toISOString().split('T')[0]}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      aria-label="Check-in Date"
                      title="Check-in Date"
                      autoComplete="off"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Check-out Date</label>
                    <input
                      type="date"
                      value={checkOutDate}
                      onChange={(e) => setCheckOutDate(e.target.value)}
                      min={checkInDate || new Date().toISOString().split('T')[0]}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      aria-label="Check-out Date"
                      title="Check-out Date"
                      autoComplete="off"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Available Items */}
          <div className="lg:col-span-3">
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">
                Available {activeTab === 'tables' ? 'Tables' : 'Rooms'}
              </h2>
              
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {(activeTab === 'tables' ? tables : rooms).map((item) => (
                  <div key={item.id} className="bg-white rounded-xl shadow-md hover:shadow-xl transition-shadow overflow-hidden">
                    <div className="relative">
                      <img 
                        src={buildImageUrl(item.image)} 
                        alt={activeTab === 'tables' 
                          ? (item.tableNumber ? `Table ${item.tableNumber}` : `Table ${item.id}`)
                          : (item.number ? `Room ${item.number}` : `Room ${item.id}`)}
                        className="w-full h-48 object-cover"
                      />
                      <div className="absolute top-4 right-4">
                        <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium">
                          Available
                        </span>
                      </div>
                    </div>
                    
                    <div className="p-6">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="text-xl font-bold text-gray-900">
                          {activeTab === 'tables' ? `Table ${item.tableNumber ?? item.id}` : `Room ${item.number ?? item.id}`}
                        </h3>
                        <div className="flex items-center space-x-1 text-yellow-400">
                          {[...Array(5)].map((_, i) => (
                            <Star key={i} className="w-4 h-4 fill-current" />
                          ))}
                        </div>
                      </div>
                      
                      <p className="text-gray-600 mb-4">{item.type}</p>
                      
                      <div className="flex items-center space-x-4 mb-4 text-sm text-gray-600">
                        <div className="flex items-center space-x-1">
                          <Users className="w-4 h-4" />
                          <span>{activeTab === 'tables' ? `${item.seats} seats` : `${item.capacity} guests`}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <MapPin className="w-4 h-4" />
                          <span>{item.type}</span>
                        </div>
                      </div>
                      
                      <div className="mb-4">
                        <span className="text-2xl font-bold text-blue-600">
                          ${activeTab === 'rooms' ? calculateRoomPrice(item.price) : item.price}
                        </span>
                        <span className="text-gray-500 ml-1">
                          {activeTab === 'tables' ? 'per reservation' : 'total'}
                        </span>
                      </div>
                      
                      <div className="flex gap-2">
                        <button className="flex-1 flex items-center justify-center space-x-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:border-blue-300 transition-colors" aria-label="View Details" title="View Details">
                          <Eye className="w-4 h-4" />
                          <span>Details</span>
                        </button>
                        <button
                          onClick={() => activeTab === 'tables' ? handleTableReservation(item) : handleRoomReservation(item)}
                          className="flex-1 flex items-center justify-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                          aria-label="Book Reservation"
                          title="Book Reservation"
                        >
                          <Plus className="w-4 h-4" />
                          <span>Book</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Past Reservations */}
            <div className="bg-white rounded-xl shadow-md p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Past Reservations</h3>
              <div className="space-y-4">
                {pastReservations.length === 0 ? (
                  <p className="text-gray-500">No past reservations found.</p>
                ) : (
                  pastReservations.map((reservation) => (
                    <div key={reservation.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium text-gray-900">
                          {reservation.type === 'table' && reservation.tableNumber ? `Table ${reservation.tableNumber}` : reservation.type ? `${reservation.type} ${reservation.number}` : `Reservation ${reservation.id}`}
                        </span>
                        <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs font-medium">
                          {reservation.status}
                        </span>
                      </div>
                      <div className="flex items-center space-x-4 text-sm text-gray-600 mb-2">
                        <div className="flex items-center space-x-1">
                          <Calendar className="w-4 h-4" />
                          <span>{reservation.date ? new Date(reservation.date).toLocaleString() : ''}</span>
                        </div>
                        {reservation.time && (
                          <div className="flex items-center space-x-1">
                            <Clock className="w-4 h-4" />
                            <span>{reservation.time}</span>
                          </div>
                        )}
                        {reservation.guests && (
                          <div className="flex items-center space-x-1">
                            <Users className="w-4 h-4" />
                            <span>{reservation.guests} guests</span>
                          </div>
                        )}
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-500">ID: {reservation.id}</span>
                        {reservation.total && (
                          <span className="font-semibold text-gray-900">${reservation.total}</span>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ReservationPage;