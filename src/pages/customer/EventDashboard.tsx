import React from 'react';
import { apiJson } from '../../utils/api';

const EventDashboard: React.FC = () => {
  const [events, setEvents] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    apiJson('/api/events')
      .then(data => setEvents(data))
      .catch(() => setError('Failed to load events'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Event Booking Dashboard</h1>
      {loading ? (
        <p>Loading events...</p>
      ) : error ? (
        <p className="text-red-600">{error}</p>
      ) : (
        <div>
          {events.length === 0 ? (
            <p>No events found.</p>
          ) : (
            <ul className="space-y-4">
              {events.map(event => (
                <li key={event.id} className="border rounded-lg p-4">
                  <div className="font-bold text-lg">{event.name || event.eventCode}</div>
                  <div className="text-gray-600">Date: {event.date}</div>
                  <div className="text-gray-600">Guests: {event.guests}</div>
                  <div className="text-gray-600">Status: {event.status}</div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
};

export default EventDashboard;
