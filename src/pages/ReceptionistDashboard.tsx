
import React, { useEffect, useState } from 'react';
import { apiFetch } from '../utils/api';

interface Reservation {
  id: number;
  type: string;
  number: string;
  status: string;
  date: string;
  customerCode?: string;
  time?: string;
  guests?: number;
}

const ReceptionistDashboard: React.FC = () => {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [dailyRevenue, setDailyRevenue] = useState<number>(0);

  // Fetch reservations
  const fetchReservations = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiFetch('/api/reservations');
      if (!res.ok) throw new Error('Failed to fetch reservations');
      const data = await res.json();
      setReservations(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Fetch daily revenue
  const fetchDailyRevenue = async () => {
    try {
      const res = await apiFetch('/api/payments');
      if (!res.ok) throw new Error('Failed to fetch payments');
      const payments = await res.json();
      const today = new Date().toISOString().slice(0, 10);
      const revenue = payments
        .filter((p: any) => p.date === today && p.status === 'completed')
        .reduce((sum: number, p: any) => sum + p.amount, 0);
      setDailyRevenue(revenue);
    } catch {
      setDailyRevenue(0);
    }
  };

  useEffect(() => {
    fetchReservations();
    fetchDailyRevenue();
  }, []);

  // Complete reservation (table or room)
  const handleComplete = async (reservation: Reservation) => {
    setError('');
    let endpoint = '';
    if (reservation.type === 'table') {
      endpoint = `/api/reservations/table/${reservation.id}/complete`;
    } else if (reservation.type === 'room') {
      endpoint = `/api/reservations/room/${reservation.id}/complete`;
    } else {
      setError('Unknown reservation type');
      return;
    }
    try {
      const res = await apiFetch(endpoint, { method: 'POST' });
      if (!res.ok) throw new Error('Failed to complete reservation');
      await fetchReservations();
      await fetchDailyRevenue();
      alert(`${reservation.type.charAt(0).toUpperCase() + reservation.type.slice(1)} reservation completed!`);
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Receptionist Dashboard</h1>
      <div className="mb-4">
        <span className="font-semibold">Today's Revenue:</span> ₹{dailyRevenue}
      </div>
      {loading ? (
        <p>Loading reservations...</p>
      ) : error ? (
        <p className="text-red-600">{error}</p>
      ) : (
        <div>
          <h2 className="text-lg font-semibold mb-2">Table Reservations</h2>
          <table className="mb-6 w-full border">
            <thead>
              <tr className="bg-gray-100">
                <th className="p-2">ID</th>
                <th className="p-2">Customer Code</th>
                <th className="p-2">Table</th>
                <th className="p-2">Date</th>
                <th className="p-2">Time</th>
                <th className="p-2">Guests</th>
                <th className="p-2">Status</th>
                <th className="p-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {reservations.filter(r => r.type === 'table' && r.status !== 'completed').length === 0 ? (
                <tr><td colSpan={8} className="text-gray-500 p-2">No table reservations available.</td></tr>
              ) : (
                reservations.filter(r => r.type === 'table' && r.status !== 'completed').map(r => (
                  <tr key={r.id} className="border-b">
                    <td className="p-2">{r.id}</td>
                    <td className="p-2">{r.customerCode || '-'}</td>
                    <td className="p-2">{r.number}</td>
                    <td className="p-2">{r.date}</td>
                    <td className="p-2">{r.time || '-'}</td>
                    <td className="p-2">{r.guests || '-'}</td>
                    <td className="p-2">{r.status}</td>
                    <td className="p-2">
                      <button
                        className="px-3 py-1 bg-emerald-600 text-white rounded"
                        onClick={() => handleComplete(r)}
                      >
                        Complete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
          <h2 className="text-lg font-semibold mb-2">Room Reservations</h2>
          <table className="w-full border">
            <thead>
              <tr className="bg-gray-100">
                <th className="p-2">ID</th>
                <th className="p-2">Customer Code</th>
                <th className="p-2">Room</th>
                <th className="p-2">Date</th>
                <th className="p-2">Time</th>
                <th className="p-2">Guests</th>
                <th className="p-2">Status</th>
                <th className="p-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {reservations.filter(r => r.type === 'room' && r.status !== 'completed').length === 0 ? (
                <tr><td colSpan={8} className="text-gray-500 p-2">No room reservations available.</td></tr>
              ) : (
                reservations.filter(r => r.type === 'room' && r.status !== 'completed').map(r => (
                  <tr key={r.id} className="border-b">
                    <td className="p-2">{r.id}</td>
                    <td className="p-2">{r.customerCode || '-'}</td>
                    <td className="p-2">{r.number}</td>
                    <td className="p-2">{r.date}</td>
                    <td className="p-2">{r.time || '-'}</td>
                    <td className="p-2">{r.guests || '-'}</td>
                    <td className="p-2">{r.status}</td>
                    <td className="p-2">
                      <button
                        className="px-3 py-1 bg-blue-600 text-white rounded"
                        onClick={() => handleComplete(r)}
                      >
                        Complete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default ReceptionistDashboard;
