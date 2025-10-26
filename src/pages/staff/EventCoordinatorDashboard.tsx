import React, { useEffect, useState } from 'react';
import { buildImageUrl, apiFetch, apiJson } from '../../utils/api';
import { useAuth } from '../../contexts/AuthContext';
import { useNotifications } from '../../contexts/NotificationContext';

interface EventItem {
  id: number;
  eventCode?: string;
  customerCode?: string;
  package?: string;
  date?: string;
  time?: string;
  guests?: number;
  status?: string;
}

export default function EventCoordinatorDashboard() {
  const { user } = useAuth();
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [packages, setPackages] = useState<any[]>([]);
  const [pkgLoading, setPkgLoading] = useState(true);
  const [showPkgForm, setShowPkgForm] = useState(false);
  const [editingPkg, setEditingPkg] = useState<any | null>(null);
  const [pkgForm, setPkgForm] = useState({ name: '', description: '', price: 0, minGuests: 0, maxGuests: 0, image: '' });
  const [pkgFile, setPkgFile] = useState<File | null>(null);
  const [pkgErrors, setPkgErrors] = useState<{ [key: string]: string }>({});
  const { push } = useNotifications();

  useEffect(() => {
    // Try to fetch events assigned to this coordinator. If backend doesn't support assignment,
    // just fetch all events and filter (placeholder behavior).
    const fetchEvents = async () => {
      try {
        const staffId = user?.staffId;
        const url = staffId ? `/api/events/coordinator/${staffId}` : '/api/events';
        let data: any;
        try {
          data = await apiJson(url);
        } catch (err) {
          console.warn('Coordinator-specific events failed, falling back to all events', err);
          // fallback to fetching all events if coordinator-specific endpoint fails
          data = await apiJson('/api/events');
        }
        setEvents(data);
      } catch (err: any) {
        console.error('Failed to fetch events for coordinator', err);
        setEvents([]);
        // optionally surface message to user in the UI by e.g. toast or alert
      } finally {
        setLoading(false);
      }
    };
    fetchEvents();
  }, []);

  useEffect(() => {
    const fetchPackages = async () => {
      try {
        setPkgLoading(true);
  const res = await apiFetch('/api/event-packages');
        if (!res.ok) throw new Error('Failed to fetch packages');
        const data = await res.json();
        setPackages(data);
      } catch (err: any) {
        console.error('Failed to fetch event packages', err);
        setPackages([]);
  const msg = err?.message || (err?.data && err.data.message) || 'Failed to load packages';
  push(msg, 'error');
      } finally {
        setPkgLoading(false);
      }
    };
    fetchPackages();
  }, []);

  const openAddPkg = () => {
    setEditingPkg(null);
    setPkgForm({ name: '', description: '', price: 0, minGuests: 0, maxGuests: 0, image: '' });
    setShowPkgForm(true);
  };

  const openEditPkg = (p: any) => {
    setEditingPkg(p);
    setPkgForm({ name: p.name || '', description: p.description || '', price: p.price || 0, minGuests: p.minGuests || 0, maxGuests: p.maxGuests || 0, image: p.image || '' });
    setShowPkgForm(true);
  };

  const validatePkg = () => {
    const errors: { [key: string]: string } = {};
    if (!pkgForm.name || pkgForm.name.trim().length === 0) errors.name = 'Name is required';
    if (!pkgForm.description || pkgForm.description.trim().length === 0) errors.description = 'Description is required';
    if (pkgForm.price === null || pkgForm.price === undefined || Number(pkgForm.price) <= 0) errors.price = 'Price must be greater than 0';
    if (pkgForm.minGuests === null || pkgForm.minGuests === undefined || Number(pkgForm.minGuests) <= 0) errors.minGuests = 'Min guests must be at least 1';
    if (pkgForm.maxGuests === null || pkgForm.maxGuests === undefined || Number(pkgForm.maxGuests) < Number(pkgForm.minGuests)) errors.maxGuests = 'Max guests must be >= Min guests';
    setPkgErrors(errors);
    if (Object.keys(errors).length > 0) {
      // push a concise combined message to the notification system
      const first = Object.values(errors)[0];
      push(first, 'error');
      return false;
    }
    return true;
  };

  const savePkg = async () => {
    try {
      // client-side validation before any network calls
      const valid = validatePkg();
      if (!valid) return;
      // If file selected, ensure package exists then upload file and update package
      let pkgId = editingPkg ? editingPkg.id : null;
      if (pkgFile && !pkgId) {
        // create package first
  const createRes = await apiFetch('/api/event-packages', { method: 'POST', headers: { 'Content-Type': 'application/json', 'role': user?.role || '' }, body: JSON.stringify(pkgForm) });
        if (!createRes.ok) throw new Error('Failed to create package before upload');
        const created = await createRes.json();
        pkgId = created.id;
      }

      if (pkgFile && pkgId) {
        const formData = new FormData();
        formData.append('file', pkgFile);
  const fileRes = await apiFetch(`/api/event-packages/${pkgId}/image`, { method: 'POST', headers: { 'role': user?.role || '' }, body: formData });
        if (!fileRes.ok) throw new Error('Image upload failed');
        const fileData = await fileRes.json();
        // update pkgForm.image to returned URL
        setPkgForm(prev => ({ ...prev, image: fileData.url }));
        // update the package record with image
  const updateRes = await apiFetch(`/api/event-packages/${pkgId}`, { method: 'PUT', headers: { 'Content-Type': 'application/json', 'role': user?.role || '' }, body: JSON.stringify({ ...pkgForm, image: fileData.url }) });
        if (!updateRes.ok) throw new Error('Failed to update package with image');
      } else {
        // No file selected — regular create/update
        const method = editingPkg ? 'PUT' : 'POST';
        const url = editingPkg ? `/api/event-packages/${editingPkg.id}` : '/api/event-packages';
        const res = await apiFetch(url, {
          method,
          headers: { 'Content-Type': 'application/json', 'role': user?.role || '' },
          body: JSON.stringify(pkgForm)
        });
        if (!res.ok) throw new Error('Failed to save package');
      }

      // close form and refresh list
      setShowPkgForm(false);
      setPkgFile(null);
  const listRes = await apiFetch('/api/event-packages');
  setPackages(await listRes.json());
      } catch (err: any) {
      console.error('Failed to save package', err);
      const msg = err?.message || (err?.data && err.data.message) || 'Failed to save package';
      push(msg, 'error');
    }
  };

  const deletePkg = async (id: number) => {
    if (!confirm('Delete this package?')) return;
    try {
  const res = await apiFetch(`/api/event-packages/${id}`, { method: 'DELETE', headers: { 'role': user?.role || '' } });
      if (!res.ok) throw new Error('Failed to delete');
      setPackages(packages.filter(p => p.id !== id));
    } catch (err: any) {
      console.error('Failed to delete package', err);
      const msg = err?.message || (err?.data && err.data.message) || 'Failed to delete package';
      push(msg, 'error');
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Event Coordinator Dashboard</h1>

      <section className="mb-6">
        <h2 className="text-xl font-semibold">Profile</h2>
        <div className="mt-3 bg-white rounded-lg shadow p-4">
          <p><strong>Name:</strong> {user?.name}</p>
          <p><strong>Email:</strong> {user?.email}</p>
          <p><strong>Role:</strong> {user?.role}</p>
          <p><strong>Phone:</strong> {user?.phone}</p>
          <p><strong>Staff ID:</strong> {user?.staffId}</p>
        </div>
      </section>

      <section className="mt-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">Event Packages</h2>
          <button onClick={openAddPkg} className="px-3 py-1 bg-blue-600 text-white rounded">Add Package</button>
        </div>
        <div>
          {pkgLoading ? (
            <div>Loading packages...</div>
          ) : packages.length === 0 ? (
            <div className="bg-white rounded p-4 shadow">No event packages found.</div>
          ) : (
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {packages.map(p => (
                <li key={p.id} className="bg-white rounded p-4 shadow">
                  <div className="flex justify-between items-start">
                    <div className="flex items-start space-x-3">
                        {p.image ? (
                        // Backend returns image path like "/uploads/xxx.png" — ensure we request absolute URL from backend
                        <img src={buildImageUrl(p.image)} alt={p.name} className="w-28 h-20 object-cover rounded" />
                      ) : (
                        <div className="w-28 h-20 bg-gray-100 rounded flex items-center justify-center text-xs text-gray-500">No image</div>
                      )}
                      <div>
                        <div className="font-semibold">{p.name}</div>
                        <div className="text-sm text-gray-600">{p.description}</div>
                        <div className="text-sm">Price: ${p.price}</div>
                        <div className="text-sm text-gray-500">Guests: {p.minGuests} - {p.maxGuests}</div>
                      </div>
                    </div>
                    <div className="flex flex-col items-end">
                      <button onClick={() => openEditPkg(p)} className="text-sm text-blue-600 mb-2">Edit</button>
                      <button onClick={() => deletePkg(p.id)} className="text-sm text-red-600">Delete</button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Package form modal (simple inline drawer) */}
        {showPkgForm && (
          <div className="fixed inset-0 flex items-center justify-center bg-black/40">
            <div className="bg-white rounded p-6 w-full max-w-xl">
              <h3 className="text-lg font-semibold mb-4">{editingPkg ? 'Edit' : 'Add'} Package</h3>
              <div className="space-y-3">
                <div>
                  <input className="w-full p-2 border" placeholder="Name" value={pkgForm.name} onChange={e => { setPkgForm({...pkgForm, name: e.target.value}); if (pkgErrors.name) setPkgErrors(prev => ({...prev, name: ''})); }} />
                  {pkgErrors.name && <div className="text-sm text-red-600 mt-1">{pkgErrors.name}</div>}
                </div>
                <div>
                  <textarea className="w-full p-2 border" placeholder="Description" value={pkgForm.description} onChange={e => { setPkgForm({...pkgForm, description: e.target.value}); if (pkgErrors.description) setPkgErrors(prev => ({...prev, description: ''})); }} />
                  {pkgErrors.description && <div className="text-sm text-red-600 mt-1">{pkgErrors.description}</div>}
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <input type="number" className="p-2 border" placeholder="Price" value={pkgForm.price} onChange={e => { setPkgForm({...pkgForm, price: Number(e.target.value)}); if (pkgErrors.price) setPkgErrors(prev => ({...prev, price: ''})); }} />
                    {pkgErrors.price && <div className="text-sm text-red-600 mt-1">{pkgErrors.price}</div>}
                  </div>
                  <div>
                    <input type="number" className="p-2 border" placeholder="Min Guests" value={pkgForm.minGuests} onChange={e => { setPkgForm({...pkgForm, minGuests: Number(e.target.value)}); if (pkgErrors.minGuests) setPkgErrors(prev => ({...prev, minGuests: ''})); }} />
                    {pkgErrors.minGuests && <div className="text-sm text-red-600 mt-1">{pkgErrors.minGuests}</div>}
                  </div>
                  <div>
                    <input type="number" className="p-2 border" placeholder="Max Guests" value={pkgForm.maxGuests} onChange={e => { setPkgForm({...pkgForm, maxGuests: Number(e.target.value)}); if (pkgErrors.maxGuests) setPkgErrors(prev => ({...prev, maxGuests: ''})); }} />
                    {pkgErrors.maxGuests && <div className="text-sm text-red-600 mt-1">{pkgErrors.maxGuests}</div>}
                  </div>
                </div>
                <div>
                  <label className="block text-sm text-gray-700 mb-1">Image</label>
                  <input type="file" accept="image/*" onChange={e => setPkgFile(e.target.files ? e.target.files[0] : null)} />
                  {pkgForm.image && <img src={buildImageUrl(pkgForm.image)} alt="pkg" className="mt-2 h-20 object-cover rounded" />}
                </div>
                <div className="flex justify-end space-x-2">
                  <button onClick={() => { setShowPkgForm(false); setEditingPkg(null); setPkgErrors({}); }} className="px-3 py-1 border rounded">Cancel</button>
                  {/** disable save while obvious invalid values present to avoid extra network calls */}
                  <button onClick={savePkg} disabled={Boolean(pkgForm.price <= 0 || pkgForm.minGuests <= 0 || pkgForm.maxGuests < pkgForm.minGuests || !pkgForm.name.trim() || !pkgForm.description.trim())} className={`px-3 py-1 bg-blue-600 text-white rounded ${pkgForm.price <= 0 || pkgForm.minGuests <= 0 || pkgForm.maxGuests < pkgForm.minGuests || !pkgForm.name.trim() || !pkgForm.description.trim() ? 'opacity-60 cursor-not-allowed' : ''}`}>Save</button>
                </div>
              </div>
            </div>
          </div>
        )}
      </section>


    {/* Notifications rendered globally by NotificationProvider */}
      <section>
        <h2 className="text-xl font-semibold">Upcoming Events</h2>
        <div className="mt-3">
          {loading ? (
            <div>Loading events...</div>
          ) : events.length === 0 ? (
            <div className="bg-white rounded p-4 shadow">No upcoming events assigned to you.</div>
          ) : (
            <ul className="space-y-3">
              {events.map(ev => (
                <li key={ev.id} className="bg-white rounded p-4 shadow">
                  <div className="flex justify-between">
                    <div>
                      <div className="font-semibold">{ev.package || ev.eventCode || 'Event'}</div>
                      <div className="text-sm text-gray-600">{ev.date} {ev.time}</div>
                      <div className="text-sm">Guests: {ev.guests}</div>
                    </div>
                    <div className="text-sm text-right">
                      <div className="font-medium">{ev.status}</div>
                      <div className="text-xs text-gray-500">{ev.customerCode}</div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
