import React, { useEffect, useState } from 'react';
import { apiJson, apiFetch } from '../utils/api';

interface Event {
  id: string;
  name: string;
  status: string;
  customerCode: string;
  eventCode: string;
  totalPrice: number;
  paymentConfirmed: boolean;
}

const ReceptionistEventManagement: React.FC = () => {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [rooms, setRooms] = useState<any[]>([]);
  const [selectedRoomId, setSelectedRoomId] = useState<number | null>(null);
  const [roomCodeResult, setRoomCodeResult] = useState<string>('');
  const [roomCodeError, setRoomCodeError] = useState<string>('');

  useEffect(() => {
    apiJson('/api/events')
      .then(data => setEvents(data))
      .catch(() => setError('Failed to load events'))
      .finally(() => setLoading(false));

    // Fetch available rooms
    apiJson('/api/rooms')
      .then(data => setRooms(data))
      .catch(() => {});
  }, []);
  // Room customer code generation
  const handleGenerateRoomCode = async () => {
    setRoomCodeError('');
    setRoomCodeResult('');
    if (!selectedRoomId) {
      setRoomCodeError('Please select a room.');
      return;
    }
    try {
      const res = await apiFetch('/api/rooms/generate-customer-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ roomIds: [selectedRoomId] })
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          setRoomCodeResult(`ROOM (${data[0].id}), Customer Code: ${data[0].customerCode || 'N/A'}`);
        } else {
          setRoomCodeError('No customer code generated.');
        }
      } else {
        const errorText = await res.text();
        setRoomCodeError(`Failed to generate room customer code. ${errorText}`);
      }
    } catch (err) {
      setRoomCodeError('Error generating room customer code.');
    }
  };

  const handleConfirmPayment = async (eventId: string) => {
    const res = await apiFetch(`/api/events/${eventId}/payment`, { method: 'PATCH' });
    if (res.ok) {
      setEvents(events => events.map(e => e.id === eventId ? { ...e, paymentConfirmed: true } : e));
      alert('Payment confirmed!');
    } else {
      alert('Failed to confirm payment.');
    }
  };

  const handleComplete = async (eventId: string) => {
    const res = await apiFetch(`/api/events/${eventId}/complete`, { method: 'PATCH' });
    if (res.ok) {
      setEvents(events => events.map(e => e.id === eventId ? { ...e, status: 'completed' } : e));
      alert('Event marked as complete!');
    } else {
      alert('Failed to complete event.');
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Receptionist Event Management</h1>

      {/* Room customer code generation UI */}
      <div className="mb-6 p-4 border rounded bg-gray-50">
        <h2 className="text-lg font-semibold mb-2">Generate Room Customer Code</h2>
        <div className="flex items-center gap-2 mb-2">
          <select
            className="border px-2 py-1 rounded"
            aria-label="Select Room"
            value={selectedRoomId ?? ''}
            onChange={e => {
              const val = e.target.value;
              setSelectedRoomId(val ? parseInt(val) : null);
            }}
          >
            <option value="">Select Room</option>
            {rooms.filter(room => room.status === 'available').map(room => (
              <option key={room.id} value={room.id}>
                {`ROOM (${room.id})`}
              </option>
            ))}
          </select>
          <button
            className="px-3 py-1 bg-blue-600 text-white rounded"
            aria-label="Generate Room Customer Code"
            onClick={handleGenerateRoomCode}
          >
            Generate Code
          </button>
        </div>
        {roomCodeResult && (
          <div className="text-green-700 font-semibold">{roomCodeResult}</div>
        )}
        {roomCodeError && (
          <div className="text-red-600">{roomCodeError}</div>
        )}
      </div>

      {/* Existing event management table */}
      {loading ? (
        <p>Loading events...</p>
      ) : error ? (
        <p className="text-red-600">{error}</p>
      ) : (
        <table className="min-w-full bg-white border rounded-lg">
          <thead>
            <tr>
              <th className="px-4 py-2 border">Event Name</th>
              <th className="px-4 py-2 border">Customer Code</th>
              <th className="px-4 py-2 border">Event Code</th>
              <th className="px-4 py-2 border">Total Price</th>
              <th className="px-4 py-2 border">Payment</th>
              <th className="px-4 py-2 border">Status</th>
              <th className="px-4 py-2 border">Actions</th>
            </tr>
          </thead>
          <tbody>
            {events.map(event => (
              <tr key={event.id}>
                <td className="px-4 py-2 border">{event.name}</td>
                <td className="px-4 py-2 border">{event.customerCode}</td>
                <td className="px-4 py-2 border">{event.eventCode}</td>
                <td className="px-4 py-2 border">${event.totalPrice}</td>
                <td className="px-4 py-2 border">
                  {event.paymentConfirmed ? (
                    <span className="text-green-600 font-semibold">Confirmed</span>
                  ) : (
                    <button
                      className="px-3 py-1 bg-blue-600 text-white rounded"
                      aria-label="Confirm Payment"
                      onClick={() => handleConfirmPayment(event.id)}
                    >
                      Confirm Payment
                    </button>
                  )}
                </td>
                <td className="px-4 py-2 border">{event.status}</td>
                <td className="px-4 py-2 border">
                  {event.status !== 'completed' && (
                    <button
                      className="px-3 py-1 bg-green-600 text-white rounded"
                      aria-label="Mark Complete"
                      onClick={() => handleComplete(event.id)}
                    >
                      Mark Complete
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default ReceptionistEventManagement;
