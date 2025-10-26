import React, { useEffect, useState } from 'react';
import { apiFetch, apiJson } from '../../utils/api';

interface Table {
  id?: number;
  tableNumber: string;
  status: string;
  customerCode?: string;
  seats: number;
}

const TablesPage: React.FC = () => {
  const [tables, setTables] = useState<Table[]>([]);
  const [form, setForm] = useState<Table>({ tableNumber: '', status: 'available', seats: 1 });
  const [editingId, setEditingId] = useState<number | null>(null);
  const [error, setError] = useState('');

  const fetchTables = async () => {
    try {
      const data = await apiJson('/api/tables');
      setTables(data);
    } catch {
      setError('Failed to fetch tables');
    }
  };

  useEffect(() => {
    fetchTables();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      if (editingId) {
        await apiFetch(`/api/tables/${editingId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(form),
        });
      } else {
        await apiFetch('/api/tables', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(form),
        });
      }
      setForm({ tableNumber: '', status: 'available', seats: 1 });
      setEditingId(null);
      fetchTables();
    } catch {
      setError('Failed to save table');
    }
  };

  const handleEdit = (table: Table) => {
    setForm(table);
    setEditingId(table.id!);
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Manage Tables</h1>
      <form className="mb-6" onSubmit={handleSubmit}>
        <div className="flex gap-4 mb-2">
          <input
            name="tableNumber"
            value={form.tableNumber}
            onChange={handleChange}
            placeholder="Table Number"
            className="border p-2 rounded"
            required
          />
          <select name="status" value={form.status} onChange={handleChange} className="border p-2 rounded">
            <option value="available">Available</option>
            <option value="occupied">Occupied</option>
          </select>
          <input
            name="seats"
            type="number"
            value={form.seats}
            onChange={handleChange}
            placeholder="Seats"
            className="border p-2 rounded"
            min={1}
            required
          />
        </div>
        <button type="submit" className="px-4 py-2 bg-emerald-600 text-white rounded">
          {editingId ? 'Update Table' : 'Add Table'}
        </button>
        {error && <p className="text-red-600 mt-2">{error}</p>}
      </form>
      <table className="w-full border">
        <thead>
          <tr className="bg-gray-100">
            <th className="p-2">Table Number</th>
            <th className="p-2">Status</th>
            <th className="p-2">Seats</th>
            <th className="p-2">Actions</th>
          </tr>
        </thead>
        <tbody>
          {tables.map(table => (
            <tr key={table.id}>
              <td className="p-2">{table.tableNumber}</td>
              <td className="p-2">{table.status}</td>
              <td className="p-2">{table.seats}</td>
              <td className="p-2">
                <button className="px-2 py-1 bg-blue-500 text-white rounded" onClick={() => handleEdit(table)}>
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

export default TablesPage;
