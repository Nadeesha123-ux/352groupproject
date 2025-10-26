import React, { useEffect, useState } from 'react';
import { apiJson, apiFetch, buildImageUrl } from '../../utils/api';

interface Room {
  id: string;
  name: string;
  image: string;
  price: number;
  capacity: number;
  facilities: string[];
  available: boolean;
  description: string;
}

const RoomReservationPage: React.FC = () => {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [booking, setBooking] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [bookingSuccess, setBookingSuccess] = useState<string | null>(null);

  useEffect(() => {
    apiJson('/api/rooms')
      .then(data => setRooms(data))
      .catch(() => setRooms([]))
      .finally(() => setLoading(false));
  }, []);

  const handleBookRoom = async () => {
    if (!selectedRoom || !checkIn || !checkOut) {
      setBookingError('Please select a room and dates.');
      return;
    }
    setBooking(true);
    setBookingError(null);
    setBookingSuccess(null);
    try {
      const res = await apiFetch('/api/reservations/rooms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roomId: selectedRoom.id,
          checkIn,
          checkOut
        })
      });
      if (!res.ok) throw new Error('Booking failed');
      const data = await res.json();
      setBookingSuccess(`Room booked! Reservation ID: ${data.reservationId}`);
      setSelectedRoom(null);
      setCheckIn('');
      setCheckOut('');
    } catch (err) {
      setBookingError('Failed to book room.');
    } finally {
      setBooking(false);
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Room Reservation</h1>
      {loading ? <p>Loading rooms...</p> : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {rooms.filter(r => r.available).map(room => (
            <div key={room.id} className="bg-white rounded-xl shadow-md p-4">
              <img src={buildImageUrl(room.image)} alt={room.name} className="w-full h-32 object-cover rounded-lg mb-4" />
              <h3 className="text-lg font-bold mb-2">{room.name}</h3>
              <p className="text-gray-600 mb-2">Capacity: {room.capacity}</p>
              <p className="text-gray-600 mb-2">Price: ${room.price}</p>
              <button
                className="px-4 py-2 bg-blue-600 text-white rounded-lg"
                onClick={() => setSelectedRoom(room)}
              >
                View Details
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Room Details & Booking Modal */}
      {selectedRoom && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-lg w-full p-6">
            <h2 className="text-xl font-bold mb-2">{selectedRoom.name}</h2>
            <img src={selectedRoom.image} alt={selectedRoom.name} className="w-full h-32 object-cover rounded-lg mb-4" />
            <p className="mb-2">{selectedRoom.description}</p>
            <p className="mb-2">Capacity: {selectedRoom.capacity}</p>
            <p className="mb-2">Price: ${selectedRoom.price}</p>
            <div className="mb-2">Facilities: {selectedRoom.facilities.join(', ')}</div>
            <div className="mb-4">
              <label className="block text-sm font-medium mb-1">Check-In Date</label>
              <input type="date" value={checkIn} onChange={e => setCheckIn(e.target.value)} className="w-full px-3 py-2 border rounded-lg" />
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium mb-1">Check-Out Date</label>
              <input type="date" value={checkOut} onChange={e => setCheckOut(e.target.value)} className="w-full px-3 py-2 border rounded-lg" />
            </div>
            <button
              className="px-6 py-3 bg-green-600 text-white rounded-lg font-semibold"
              onClick={handleBookRoom}
              disabled={booking}
            >
              {booking ? 'Booking...' : 'Book Room'}
            </button>
            {bookingError && <p className="text-red-600 mt-2">{bookingError}</p>}
            {bookingSuccess && <p className="text-green-600 mt-2">{bookingSuccess}</p>}
            <button
              className="mt-4 px-4 py-2 border rounded-lg"
              onClick={() => setSelectedRoom(null)}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default RoomReservationPage;
