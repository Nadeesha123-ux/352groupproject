import React, { useEffect, useState } from 'react';
import { apiJson, apiFetch } from '../../utils/api';

interface Room {
  id?: number;
  name: string;
  status: string;
  capacity: number;
  customerCode?: string;
}

const RoomsPage: React.FC = () => {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [form, setForm] = useState<Room>({ name: '', status: 'available', capacity: 1 });
  const [editingId, setEditingId] = useState<number | null>(null);
  const [error, setError] = useState('');

  const fetchRooms = async () => {
    try {
      const data = await apiJson('/api/rooms');
      setRooms(data);
    } catch {
      setError('Failed to fetch rooms');
    }
  };

  useEffect(() => {
    fetchRooms();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      if (editingId) {
        await apiFetch(`/api/rooms/${editingId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(form),
        });
      } else {
        await apiFetch('/api/rooms', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(form),
        });
      }
      setForm({ name: '', status: 'available', capacity: 1 });
      setEditingId(null);
      fetchRooms();
    } catch {
      setError('Failed to save room');
    }
  };

  const handleEdit = (room: Room) => {
    setForm(room);
    setEditingId(room.id!);
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Manage Rooms</h1>
      <form className="mb-6" onSubmit={handleSubmit}>
        <div className="flex gap-4 mb-2">
          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Room Name"
            className="border p-2 rounded"
            required
          />
          <select name="status" value={form.status} onChange={handleChange} className="border p-2 rounded">
            <option value="available">Available</option>
            <option value="occupied">Occupied</option>
          </select>
          <input
            name="capacity"
            type="number"
            value={form.capacity}
            onChange={handleChange}
            placeholder="Capacity"
            className="border p-2 rounded"
            min={1}
            required
          />
        </div>
        <button type="submit" className="px-4 py-2 bg-emerald-600 text-white rounded">
          {editingId ? 'Update Room' : 'Add Room'}
        </button>
        {error && <p className="text-red-600 mt-2">{error}</p>}
      </form>
      <table className="w-full border">
        <thead>
          <tr className="bg-gray-100">
            <th className="p-2">Room Name</th>
            <th className="p-2">Status</th>
            <th className="p-2">Capacity</th>
            <th className="p-2">Actions</th>
          </tr>
        </thead>
        <tbody>
          {rooms.map(room => (
            <tr key={room.id}>
              <td className="p-2">{room.name}</td>
              <td className="p-2">{room.status}</td>
              <td className="p-2">{room.capacity}</td>
              <td className="p-2">
                <button className="px-2 py-1 bg-blue-500 text-white rounded" onClick={() => handleEdit(room)}>
                  Edit
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default RoomsPage;
