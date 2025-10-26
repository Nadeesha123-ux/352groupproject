import React, { useEffect, useState } from 'react';
import { buildImageUrl, apiJson } from '../../utils/api';
import { useNotifications } from '../../contexts/NotificationContext';

interface EventPackage {
  id: string;
  name: string;
  image: string;
  price: number;
  type: string;
  features: string[];
  venue: string;
  description: string;
}

const EventPackagesPage: React.FC = () => {
  const [packages, setPackages] = useState<EventPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPackage, setSelectedPackage] = useState<EventPackage | null>(null);
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [headcount, setHeadcount] = useState(1);
  const [booking, setBooking] = useState(false);
  const { push } = useNotifications();

  useEffect(() => {
    apiJson('/api/event-packages')
      .then(data => setPackages(data))
      .catch(() => setPackages([]))
      .finally(() => setLoading(false));
  }, []);

  const handleBookEvent = async () => {
    if (!selectedPackage || !date || !startTime || !endTime || headcount < 1) {
      push('Please select a package, date, time, and headcount.', 'error');
      return;
    }
    setBooking(true);
    // use notifications for feedback
    try {
      // Send a minimal Event object compatible with backend Event entity
      const payload = {
        packageName: selectedPackage.name,
        date,
        time: startTime,
        guests: headcount,
        status: 'pending'
      };
      const data = await apiJson('/api/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      push(`Event booked! Event ID: ${data.id ?? data.eventId ?? 'created'}`, 'success');
      // reset modal
      setSelectedPackage(null);
      setDate('');
      setStartTime('');
      setEndTime('');
      setHeadcount(1);
    } catch (err) {
      push('Failed to book event.', 'error');
    } finally {
      setBooking(false);
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Event Packages</h1>
      {loading ? <p>Loading packages...</p> : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {packages.map(pkg => (
            <div key={pkg.id} className="bg-white rounded-xl shadow-md p-4">
              <img src={buildImageUrl(pkg.image)} alt={pkg.name} className="w-full h-32 object-cover rounded-lg mb-4" />
              <h3 className="text-lg font-bold mb-2">{pkg.name}</h3>
              <p className="text-gray-600 mb-2">Type: {pkg.type}</p>
              <p className="text-gray-600 mb-2">Venue: {pkg.venue}</p>
              <p className="text-gray-600 mb-2">Price: ${pkg.price}</p>
              <button
                className="px-4 py-2 bg-blue-600 text-white rounded-lg"
                onClick={() => setSelectedPackage(pkg)}
              >
                View Details
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Package Details & Booking Modal */}
      {selectedPackage && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-lg w-full p-6">
            <h2 className="text-xl font-bold mb-2">{selectedPackage.name}</h2>
            <img src={buildImageUrl(selectedPackage.image)} alt={selectedPackage.name} className="w-full h-32 object-cover rounded-lg mb-4" />
            <p className="mb-2">{selectedPackage.description}</p>
            <p className="mb-2">Type: {selectedPackage.type}</p>
            <p className="mb-2">Venue: {selectedPackage.venue}</p>
            <p className="mb-2">Price: ${selectedPackage.price}</p>
            <div className="mb-2">Features: {selectedPackage.features.join(', ')}</div>
            <div className="mb-4">
              <label className="block text-sm font-medium mb-1">Date</label>
              <input type="date" value={date} onChange={e => setDate(e.target.value)} className="w-full px-3 py-2 border rounded-lg" />
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium mb-1">Start Time</label>
              <input type="time" value={startTime} onChange={e => setStartTime(e.target.value)} className="w-full px-3 py-2 border rounded-lg" />
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium mb-1">End Time</label>
              <input type="time" value={endTime} onChange={e => setEndTime(e.target.value)} className="w-full px-3 py-2 border rounded-lg" />
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium mb-1">Headcount</label>
              <input type="number" min={1} value={headcount} onChange={e => setHeadcount(Number(e.target.value))} className="w-full px-3 py-2 border rounded-lg" />
            </div>
            <button
              className="px-6 py-3 bg-green-600 text-white rounded-lg font-semibold"
              onClick={handleBookEvent}
              disabled={booking}
            >
              {booking ? 'Booking...' : 'Book Event'}
            </button>
            {/* Notifications are displayed via the global NotificationContext */}
            <button
              className="mt-4 px-4 py-2 border rounded-lg"
              onClick={() => setSelectedPackage(null)}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default EventPackagesPage;
