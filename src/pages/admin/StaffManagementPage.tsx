import React, { useEffect, useState } from 'react';
import { apiJson, apiFetch } from '../../utils/api';

interface Staff {
  id: number;
  staff_id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  nic: string;
  role: string;
  salary: number;
  enroll_date: string | null;
  resign_date: string | null;
  profile_image: string | null;
  password?: string;
}

const StaffManagementPage: React.FC = () => {
  const [staffList, setStaffList] = useState<Staff[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [editStaff, setEditStaff] = useState<Staff | null>(null);
  const [editLoading, setEditLoading] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);

  const [showAddModal, setShowAddModal] = useState(false);
  const [addStaff, setAddStaff] = useState<Partial<Staff> | null>(null);
  const [addLoading, setAddLoading] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);

  useEffect(() => {
    apiJson('/api/admin/staff')
      .then(data => setStaffList(Array.isArray(data) ? data : []))
      .catch(() => setError('Failed to load staff list'))
      .finally(() => setLoading(false));
  }, []);

  const handleRemoveStaff = async (id: string) => {
    if (!window.confirm('Are you sure you want to remove this staff member?')) return;
    const res = await apiFetch(`/api/admin/staff/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setStaffList(list => list.filter(s => s.staff_id !== id));
      alert('Staff member removed.');
    } else {
      alert('Failed to remove staff member.');
    }
  };

  return (
    <div className="p-6">
  <h1 className="text-2xl font-bold mb-4">Staff Management</h1>
  {/* Debug: show available roles to confirm compiled assets */}
  <p className="mb-2 text-sm text-gray-600" data-testid="available-roles">Available roles: Chef, Receptionist, Admin, Event Coordinator</p>

      <button
        className="mb-4 px-4 py-2 bg-green-600 text-white rounded"
        onClick={() => {
          setShowAddModal(true);
          setAddStaff({ name: '', email: '', phone: '', address: '', nic: '', role: '', salary: 0, enroll_date: '', resign_date: '', profile_image: '' });
        }}
      >
        Add Staff
      </button>

      <div className="text-sm text-gray-600 mb-4">Available roles: Chef, Receptionist, Admin, Event Coordinator</div>

      {loading ? (
        <p>Loading staff...</p>
      ) : error ? (
        <p className="text-red-600">{error}</p>
      ) : staffList.length === 0 ? (
        <p>No staff members found.</p>
      ) : (
        <table className="min-w-full bg-white border rounded-lg">
          <thead>
            <tr>
              <th className="px-4 py-2 border">Profile</th>
              <th className="px-4 py-2 border">Name</th>
              <th className="px-4 py-2 border">Role</th>
              <th className="px-4 py-2 border">Phone</th>
              <th className="px-4 py-2 border">Address</th>
              <th className="px-4 py-2 border">Salary</th>
              <th className="px-4 py-2 border">Actions</th>
            </tr>
          </thead>
          <tbody>
            {staffList.map(staff => (
              <tr key={staff.id}>
                <td className="px-4 py-2 border">
                  <img src={staff.profile_image ? buildImageUrl(staff.profile_image) : undefined} alt={staff.name} className="w-10 h-10 rounded-full" />
                </td>
                <td className="px-4 py-2 border">{staff.name}</td>
                <td className="px-4 py-2 border">{staff.role}</td>
                <td className="px-4 py-2 border">{staff.phone}</td>
                <td className="px-4 py-2 border">{staff.address}</td>
                <td className="px-4 py-2 border">${staff.salary}</td>
                <td className="px-4 py-2 border">
                  <button
                    className="px-3 py-1 bg-blue-600 text-white rounded mr-2"
                    onClick={() => setEditStaff(staff)}
                  >
                    Edit
                  </button>
                  <button
                    className="px-3 py-1 bg-red-600 text-white rounded"
                    onClick={() => handleRemoveStaff(staff.staff_id)}
                  >
                    Remove
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {/* Edit Modal */}
      {editStaff && (
        <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">Edit Staff</h2>
            {editError && <p className="text-red-600 mb-2">{editError}</p>}
            <form
              onSubmit={async e => {
                e.preventDefault();
                setEditLoading(true);
                setEditError(null);
                try {
                  const res = await apiFetch(`/api/admin/staff/${editStaff.id}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(editStaff)
                  });
                  if (res.ok) {
                    const updated = await res.json();
                    setStaffList(list => list.map(s => s.id === updated.id ? updated : s));
                    setEditStaff(null);
                  } else {
                    setEditError('Failed to update staff member.');
                  }
                } catch (err) {
                  setEditError('Failed to update staff member.');
                }
                setEditLoading(false);
              }}
            >
              <div className="mb-2">
                <label className="block text-sm font-medium mb-1">Name</label>
                <input type="text" className="w-full border rounded px-2 py-1" value={editStaff.name} onChange={e => setEditStaff({ ...editStaff, name: e.target.value } as Staff)} required />
              </div>

              <div className="mb-2">
                <label className="block text-sm font-medium mb-1">Role</label>
                <select className="w-full border rounded px-2 py-1" value={editStaff.role} onChange={e => setEditStaff({ ...editStaff, role: e.target.value } as Staff)} required>
                  <option value="">Select role</option>
                  <option value="chef">Chef</option>
                  <option value="receptionist">Receptionist</option>
                  <option value="admin">Admin</option>
                  <option value="event coordinator">Event Coordinator</option>
                </select>
              </div>

              <div className="flex gap-2 mt-4">
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded" disabled={editLoading}>Save</button>
                <button type="button" className="px-4 py-2 bg-gray-300 text-gray-700 rounded" onClick={() => setEditStaff(null)} disabled={editLoading}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Modal */}
      {showAddModal && addStaff && (
        <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">Add Staff</h2>
            {addError && <p className="text-red-600 mb-2">{addError}</p>}
            <form
              onSubmit={async e => {
                e.preventDefault();
                setAddLoading(true);
                setAddError(null);
                try {
                  const res = await apiFetch('/api/admin/staff', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(addStaff)
                  });
                  if (res.ok) {
                    const created = await res.json();
                    setStaffList(list => [...list, created as Staff]);
                    setShowAddModal(false);
                    setAddStaff(null);
                  } else {
                    setAddError('Failed to add staff member.');
                  }
                } catch (err) {
                  setAddError('Failed to add staff member.');
                }
                setAddLoading(false);
              }}
            >
              <div className="mb-2">
                <label className="block text-sm font-medium mb-1">Name</label>
                <input type="text" className="w-full border rounded px-2 py-1" value={addStaff.name as string} onChange={e => setAddStaff({ ...addStaff, name: e.target.value })} required />
              </div>

              <div className="mb-2">
                <label className="block text-sm font-medium mb-1">Role</label>
                <select className="w-full border rounded px-2 py-1" value={addStaff.role as string} onChange={e => setAddStaff({ ...addStaff, role: e.target.value })} required>
                  <option value="">Select role</option>
                  <option value="chef">Chef</option>
                  <option value="receptionist">Receptionist</option>
                  <option value="admin">Admin</option>
                  <option value="event coordinator">Event Coordinator</option>
                </select>
              </div>

              <div className="flex gap-2 mt-4">
                <button type="submit" className="px-4 py-2 bg-green-600 text-white rounded" disabled={addLoading}>Add</button>
                <button type="button" className="px-4 py-2 bg-gray-300 text-gray-700 rounded" onClick={() => { setShowAddModal(false); setAddStaff(null); }} disabled={addLoading}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default StaffManagementPage;
