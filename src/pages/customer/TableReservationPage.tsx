import React, { useEffect, useState } from 'react';
import { apiJson, apiFetch, buildImageUrl } from '../../utils/api';

interface Table {
  id: string;
  number: string;
  image: string;
  price: number;
  seats: number;
  type: string;
  available: boolean;
  description: string;
}

const TableReservationPage: React.FC = () => {
  const [tables, setTables] = useState<Table[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTable, setSelectedTable] = useState<Table | null>(null);
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [headcount, setHeadcount] = useState(1);
  const [booking, setBooking] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [bookingSuccess, setBookingSuccess] = useState<string | null>(null);

  useEffect(() => {
    apiJson('/api/tables')
      .then(data => setTables(data))
      .catch(() => setTables([]))
      .finally(() => setLoading(false));
  }, []);

  const handleBookTable = async () => {
    if (!selectedTable || !date || !time || headcount < 1) {
      setBookingError('Please select a table, date, time, and headcount.');
      return;
    }
    setBooking(true);
    setBookingError(null);
    setBookingSuccess(null);
    try {
      const res = await apiFetch('/api/reservations/tables', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tableId: selectedTable.id,
          date,
          time,
          headcount
        })
      });
      if (!res.ok) throw new Error('Booking failed');
      const data = await res.json();
      setBookingSuccess(`Table booked! Reservation ID: ${data.reservationId}`);
      setSelectedTable(null);
      setDate('');
      setTime('');
      setHeadcount(1);
    } catch (err) {
      setBookingError('Failed to book table.');
    } finally {
      setBooking(false);
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Table Reservation</h1>
      {loading ? <p>Loading tables...</p> : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tables.filter(t => t.available).map(table => (
            <div key={table.id} className="bg-white rounded-xl shadow-md p-4">
              <img src={buildImageUrl(table.image)} alt={table.number} className="w-full h-32 object-cover rounded-lg mb-4" />
              <h3 className="text-lg font-bold mb-2">Table {table.number}</h3>
              <p className="text-gray-600 mb-2">Seats: {table.seats}</p>
              <p className="text-gray-600 mb-2">Type: {table.type}</p>
              <p className="text-gray-600 mb-2">Price: ${table.price}</p>
              <button
                className="px-4 py-2 bg-blue-600 text-white rounded-lg"
                onClick={() => setSelectedTable(table)}
              >
                View Details
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Table Details & Booking Modal */}
      {selectedTable && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-lg w-full p-6">
            <h2 className="text-xl font-bold mb-2">Table {selectedTable.number}</h2>
            <img src={selectedTable.image} alt={selectedTable.number} className="w-full h-32 object-cover rounded-lg mb-4" />
            <p className="mb-2">{selectedTable.description}</p>
            <p className="mb-2">Seats: {selectedTable.seats}</p>
            <p className="mb-2">Type: {selectedTable.type}</p>
            <p className="mb-2">Price: ${selectedTable.price}</p>
            <div className="mb-4">
              <label className="block text-sm font-medium mb-1">Date</label>
              <input type="date" value={date} onChange={e => setDate(e.target.value)} className="w-full px-3 py-2 border rounded-lg" />
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium mb-1">Time</label>
              <input type="time" value={time} onChange={e => setTime(e.target.value)} className="w-full px-3 py-2 border rounded-lg" />
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium mb-1">Headcount</label>
              <input type="number" min={1} value={headcount} onChange={e => setHeadcount(Number(e.target.value))} className="w-full px-3 py-2 border rounded-lg" />
            </div>
            <button
              className="px-6 py-3 bg-green-600 text-white rounded-lg font-semibold"
              onClick={handleBookTable}
              disabled={booking}
            >
              {booking ? 'Booking...' : 'Book Table'}
            </button>
            {bookingError && <p className="text-red-600 mt-2">{bookingError}</p>}
            {bookingSuccess && <p className="text-green-600 mt-2">{bookingSuccess}</p>}
            <button
              className="mt-4 px-4 py-2 border rounded-lg"
              onClick={() => setSelectedTable(null)}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default TableReservationPage;
