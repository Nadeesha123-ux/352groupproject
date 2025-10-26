import React, { useState, useEffect } from 'react';
import { buildImageUrl, apiFetch } from '../../utils/api';
import { useAuth } from '../../contexts/AuthContext';
import { ChefHat, CheckCircle, X, Plus, Edit, Trash2 } from 'lucide-react';

function ChefDashboard() {
  const [activeTab, setActiveTab] = useState<'orders' | 'menu' | 'events' | 'profile'>('orders');
  const { user } = useAuth();
  const [chefInfo, setChefInfo] = useState<any>(null);
  // Fetch chef profile info from backend
  useEffect(() => {
    async function fetchChefInfo() {
      if (user?.staffId) {
        try {
          const res = await apiFetch(`/api/staff/${user.staffId}`);
          if (!res.ok) throw new Error('Failed to fetch chef info');
          const data = await res.json();
          setChefInfo(data);
        } catch (err) {
          setChefInfo(null);
        }
      }
    }
    fetchChefInfo();
  }, [user]);
  const [showAddMenu, setShowAddMenu] = useState(false);
  const [newMenuItem, setNewMenuItem] = useState<{
    name: string;
    description: string;
    price: string;
    category: string;
    ingredients: string;
    image: string;
    imageFile: File | null;
  }>({
    name: '',
    description: '',
    price: '',
    category: '',
    ingredients: '',
    image: '',
    imageFile: null
  });

  // Orders from backend
  const [pendingOrders, setPendingOrders] = useState<any[]>([]);
  // Removed unused loadingOrders

  React.useEffect(() => {
    async function fetchOrders() {
      try {
        const res = await apiFetch('/api/orders');
        if (!res.ok) throw new Error('Failed to fetch orders');
        const data = await res.json();
        setPendingOrders(data);
      } catch (err) {
        setPendingOrders([]);
      }
    }
    fetchOrders();
  }, []);

  // Update order status via backend
  // Removed unused handleOrderAction

  const [menuItems, setMenuItems] = useState<any[]>([]);

  // Fetch menu items from backend
  React.useEffect(() => {
    async function fetchMenu() {
      try {
  const res = await apiFetch('/api/menu');
        const data = await res.json();
        setMenuItems(data);
      } catch (err) {
        setMenuItems([]);
      }
    }
    fetchMenu();
  }, []);

  const eventOrders = [
    {
      id: 'EVENT-001',
      customerCode: 'EC1234567890',
      eventCode: 'EV1234567890',
      package: 'Gold Package',
      date: '2024-01-25',
      guests: 100,
      menus: [
        { name: 'Grilled Salmon', quantity: 50 },
        { name: 'Chicken Parmesan', quantity: 50 }
      ],
      status: 'pending',
      venue: 'Garden Pavilion'
    }
  ];

  // Update order status via backend
  const handleOrderStatus = async (orderId: string, action: 'confirmed' | 'cancelled' | 'cooking' | 'ready') => {
    if (!window.confirm(`Change order ${orderId} status to ${action}?`)) return;
    try {
      const res = await apiFetch(`/api/orders/${orderId}/status?status=${action}`, { method: 'PATCH' });
      if (!res.ok) throw new Error('Failed to update order status');
      // Refresh orders
      const updated = await res.json();
      setPendingOrders(prev => prev.map(o => o.id === updated.id ? updated : o));
    } catch (err) {
      alert('Error updating order status');
    }
  };

  const handleEventAction = (eventId: string, action: 'confirm' | 'cancel') => {
    const actionText = action === 'confirm' ? 'confirmed' : 'cancelled';
    
    if (confirm(`${actionText.charAt(0).toUpperCase() + actionText.slice(1)} event menu ${eventId}?`)) {
      alert(`Event menu ${eventId} ${actionText}.`);
    }
  };

  const handleAddMenuItem = async () => {
    if (!newMenuItem.name || !newMenuItem.price || !newMenuItem.category) {
      alert('Please fill in all required fields');
      return;
    }

    // Prepare FormData for backend
    const formData = new FormData();
    formData.append('name', newMenuItem.name);
    formData.append('description', newMenuItem.description);
    formData.append('price', newMenuItem.price);
    formData.append('category', newMenuItem.category);
    formData.append('ingredients', newMenuItem.ingredients);
    formData.append('availability', 'true');
    if (newMenuItem.imageFile) {
      formData.append('image', newMenuItem.imageFile);
    }
    try {
  const res = await apiFetch('/api/menu', {
        method: 'POST',
        body: formData
      });
      if (!res.ok) throw new Error('Failed to add menu item');
      const added = await res.json();
      setMenuItems((prev) => [...prev, added]);
      alert('Menu item added successfully!');
      setNewMenuItem({
        name: '',
        description: '',
        price: '',
        category: '',
        ingredients: '',
        image: '',
        imageFile: null
      });
      setShowAddMenu(false);
    } catch (err) {
      alert('Error adding menu item');
    }
  };

  const [editMenuItem, setEditMenuItem] = useState<any | null>(null);
  const [showEditMenu, setShowEditMenu] = useState(false);

  const handleEditMenuItem = (itemId: string) => {
    const item = menuItems.find((m) => m.id === itemId);
    if (item) {
      setEditMenuItem({ ...item, ingredients: item.ingredients.join(', ') });
      setShowEditMenu(true);
    }
  };

  const handleUpdateMenuItem = async () => {
    if (!editMenuItem.name || !editMenuItem.price || !editMenuItem.category) {
      alert('Please fill in all required fields');
      return;
    }
    const payload = {
      name: editMenuItem.name,
      description: editMenuItem.description,
      price: parseFloat(editMenuItem.price),
      category: editMenuItem.category,
      ingredients: editMenuItem.ingredients.split(',').map((i: string) => i.trim()),
      image: editMenuItem.image,
      availability: editMenuItem.availability
    };
    try {
  const res = await apiFetch(`/api/menu/${editMenuItem.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error('Failed to update menu item');
      const updated = await res.json();
      setMenuItems((prev) => prev.map((m) => m.id === updated.id ? updated : m));
      alert('Menu item updated successfully!');
      setShowEditMenu(false);
      setEditMenuItem(null);
    } catch (err) {
      alert('Error updating menu item');
    }
  };

  const handleDeleteMenuItem = async (itemId: string) => {
    if (!window.confirm('Are you sure you want to delete this menu item?')) return;
    try {
  const res = await apiFetch(`/api/menu/${itemId}`, {
        method: 'DELETE'
      });
      if (!res.ok) throw new Error('Failed to delete menu item');
      setMenuItems((prev) => prev.filter((item) => item.id !== itemId));
      alert('Menu item deleted successfully!');
    } catch (err) {
      alert('Error deleting menu item');
    }
  };

  const toggleAvailability = async (itemId: string) => {
    const item = menuItems.find((m) => m.id === itemId);
    if (!item) return;
    try {
  const res = await apiFetch(`/api/menu/${itemId}/availability`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ availability: !item.availability })
      });
      if (!res.ok) throw new Error('Failed to update availability');
      const updated = await res.json();
      setMenuItems((prev) => prev.map((m) => m.id === itemId ? { ...m, availability: updated.availability } : m));
      alert('Menu item availability updated!');
    } catch (err) {
      alert('Error updating availability');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'confirmed': return 'bg-blue-100 text-blue-800';
      case 'cooking': return 'bg-orange-100 text-orange-800';
      case 'ready': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'border-l-4 border-red-500';
      case 'medium': return 'border-l-4 border-yellow-500';
      default: return 'border-l-4 border-green-500';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Chef Dashboard</h1>
          <p className="text-gray-600">Manage orders, menu items, and kitchen operations</p>
        </div>

        {/* Navigation Tabs */}
        <div className="flex space-x-1 bg-white rounded-lg p-1 shadow-md mb-8">
          {[ 
            { key: 'orders', label: 'Orders' },
            { key: 'menu', label: 'Menu Management' },
            { key: 'events', label: 'Event Orders' },
            { key: 'profile', label: 'Profile' }
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as any)}
              className={`px-6 py-3 rounded-md font-medium transition-colors ${
                activeTab === tab.key
                  ? 'bg-orange-600 text-white'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        {activeTab === 'profile' && (
          <div className="bg-white rounded-xl shadow-md p-6 max-w-lg mx-auto">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Chef Profile</h3>
            {chefInfo ? (
              <>
                <div className="flex items-center space-x-4 mb-6">
                  <img src={chefInfo.profileImage ? buildImageUrl(chefInfo.profileImage) : "https://images.pexels.com/photos/1043471/pexels-photo-1043471.jpeg?auto=compress&cs=tinysrgb&w=100&h=100&dpr=2"} alt="Chef" className="w-20 h-20 rounded-full object-cover" />
                  <div>
                    <p className="font-bold text-xl text-gray-900">{chefInfo.name}</p>
                    <p className="text-gray-600">{chefInfo.email}</p>
                    <p className="text-gray-600">Role: {chefInfo.role}</p>
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Phone</label>
                    <input type="tel" className="w-full px-3 py-2 border border-gray-300 rounded-lg" value={chefInfo.phone || ''} readOnly />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">NIC</label>
                    <input type="text" className="w-full px-3 py-2 border border-gray-300 rounded-lg" value={chefInfo.nic || ''} readOnly />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Address</label>
                    <input type="text" className="w-full px-3 py-2 border border-gray-300 rounded-lg" value={chefInfo.address || ''} readOnly />
                  </div>
                </div>
                <div className="mt-6 text-right">
                  <button className="px-6 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700">Update Profile</button>
                </div>
              </>
            ) : (
              <p className="text-gray-500">Loading chef info...</p>
            )}
          </div>
        )}

        {/* Content */}
        {activeTab === 'orders' && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-md p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Pending Orders</h3>
              <div className="space-y-4">
                {pendingOrders.map((order) => (
                  <div key={order.id} className={`bg-gray-50 rounded-lg p-4 ${getPriorityColor(order.priority)}`}>
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-4">
                        <h4 className="font-semibold text-gray-900">{order.id}</h4>
                        <span className="text-sm text-gray-600">Table {order.tableNumber}</span>
                        <span className="text-sm text-gray-600">{order.time}</span>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
                          {order.status}
                        </span>
                        {order.priority === 'high' && (
                          <span className="bg-red-100 text-red-800 px-2 py-1 rounded-full text-xs font-medium">
                            High Priority
                          </span>
                        )}
                      </div>
                    </div>
                    
                    <div className="mb-4">
                      <h5 className="font-medium text-gray-900 mb-2">Items:</h5>
                      <div className="space-y-2">
                        {(order.items as any[]).map((item: any, index: number) => (
                          <div key={index} className="flex items-center justify-between bg-white p-3 rounded-lg">
                            <div>
                              <span className="font-medium text-gray-900">{item.name || item.menuItem?.name}</span>
                              <span className="text-gray-600 ml-2">x{item.quantity}</span>
                              {item.notes && (
                                <p className="text-sm text-orange-600 mt-1">Note: {item.notes}</p>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                    
                    <div className="flex space-x-2">
                      {order.status === 'pending' && (
                        <>
                          <button
                            onClick={() => handleOrderStatus(order.id, 'confirmed')}
                            className="flex items-center space-x-1 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
                          >
                            <CheckCircle className="w-4 h-4" />
                            <span>Confirm</span>
                          </button>
                          <button
                            onClick={() => handleOrderStatus(order.id, 'cancelled')}
                            className="flex items-center space-x-1 px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm"
                          >
                            <X className="w-4 h-4" />
                            <span>Cancel</span>
                          </button>
                        </>
                      )}
                      {order.status === 'cooking' && (
                        <button
                          onClick={() => handleOrderStatus(order.id, 'ready')}
                          className="flex items-center space-x-1 px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm"
                        >
                          <CheckCircle className="w-4 h-4" />
                          <span>Mark Ready</span>
                        </button>
                      )}
                      {(order.status === 'pending' || order.status === 'confirmed') && (
                        <button
                          onClick={() => handleOrderStatus(order.id, 'cooking')}
                          className="flex items-center space-x-1 px-3 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors text-sm"
                        >
                          <ChefHat className="w-4 h-4" />
                          <span>Start Cooking</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'menu' && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-md p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-900">Menu Items</h3>
                <button
                  onClick={() => setShowAddMenu(true)}
                  className="flex items-center space-x-2 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Menu Item</span>
                </button>
              </div>
              
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {menuItems.map((item) => (
                  <div key={item.id} className="border border-gray-200 rounded-lg p-4">
                    <img 
                      src={buildImageUrl(item.image)} 
                      alt={item.name}
                      className="w-full h-32 object-cover rounded-lg mb-4"
                    />
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-semibold text-gray-900">{item.name}</h4>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        item.availability ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {item.availability ? 'Available' : 'Unavailable'}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mb-2">{item.description}</p>
                    <p className="text-lg font-bold text-orange-600 mb-3">${item.price}</p>
                    <p className="text-sm text-gray-500 mb-4">{item.category}</p>
                    
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleEditMenuItem(item.id)}
                        className="flex-1 flex items-center justify-center space-x-1 px-3 py-2 border border-gray-300 text-gray-700 rounded-lg hover:border-gray-400 transition-colors text-sm"
                      >
                        <Edit className="w-4 h-4" />
                        <span>Edit</span>
                      </button>
                      <button
                        onClick={() => toggleAvailability(item.id)}
                        className={`flex-1 px-3 py-2 rounded-lg transition-colors text-sm ${
                          item.availability 
                            ? 'bg-red-600 text-white hover:bg-red-700' 
                            : 'bg-green-600 text-white hover:bg-green-700'
                        }`}
                      >
                        {item.availability ? 'Disable' : 'Enable'}
                      </button>
                      <button
                        onClick={() => handleDeleteMenuItem(item.id)}
                        className="px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Add Menu Item Modal */}
            {showAddMenu && (
              <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-xl font-semibold text-gray-900">Add New Menu Item</h3>
                    <button
                      onClick={() => setShowAddMenu(false)}
                      className="text-gray-500 hover:text-gray-700"
                    >
                      <X className="w-6 h-6" />
                    </button>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Name *</label>
                      <input
                        type="text"
                        value={newMenuItem.name}
                        onChange={(e) => setNewMenuItem(prev => ({ ...prev, name: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                        placeholder="Enter menu item name"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                      <textarea
                        value={newMenuItem.description}
                        onChange={(e) => setNewMenuItem(prev => ({ ...prev, description: e.target.value }))}
                        rows={3}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                        placeholder="Enter description"
                      />
                    </div>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Price *</label>
                        <input
                          type="number"
                          step="0.01"
                          value={newMenuItem.price}
                          onChange={(e) => setNewMenuItem(prev => ({ ...prev, price: e.target.value }))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                          placeholder="0.00"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Category *</label>
                        <select
                          value={newMenuItem.category}
                          onChange={(e) => setNewMenuItem(prev => ({ ...prev, category: e.target.value }))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                        >
                          <option value="">Select category</option>
                          <option value="Appetizer">Appetizer</option>
                          <option value="Main Course">Main Course</option>
                          <option value="Dessert">Dessert</option>
                          <option value="Beverage">Beverage</option>
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Ingredients</label>
                      <input
                        type="text"
                        value={newMenuItem.ingredients}
                        onChange={(e) => setNewMenuItem(prev => ({ ...prev, ingredients: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                        placeholder="Enter ingredients separated by commas"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Image</label>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const files = e.target.files;
                          const file = files && files.length > 0 ? files[0] : null;
                          setNewMenuItem(prev => ({ ...prev, imageFile: file }));
                        }}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                      />
                      {newMenuItem.imageFile && (
                        <img src={URL.createObjectURL(newMenuItem.imageFile)} alt="Preview" className="mt-2 w-32 h-32 object-cover rounded-lg" />
                      )}
                    </div>
                  </div>
                  <div className="flex gap-3 mt-6">
                    <button
                      onClick={() => setShowAddMenu(false)}
                      className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:border-gray-400 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleAddMenuItem}
                      className="flex-1 px-6 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
                    >
                      Add Menu Item
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Edit Menu Item Modal */}
            {showEditMenu && editMenuItem && (
              <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-xl font-semibold text-gray-900">Edit Menu Item</h3>
                    <button
                      onClick={() => { setShowEditMenu(false); setEditMenuItem(null); }}
                      className="text-gray-500 hover:text-gray-700"
                    >
                      <X className="w-6 h-6" />
                    </button>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Name *</label>
                      <input
                        type="text"
                        value={editMenuItem.name}
                        onChange={(e) => setEditMenuItem((prev: any) => ({ ...prev, name: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                        placeholder="Enter menu item name"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                      <textarea
                        value={editMenuItem.description}
                        onChange={(e) => setEditMenuItem((prev: any) => ({ ...prev, description: e.target.value }))}
                        rows={3}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                        placeholder="Enter description"
                      />
                    </div>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Price *</label>
                        <input
                          type="number"
                          step="0.01"
                          value={editMenuItem.price}
                          onChange={(e) => setEditMenuItem((prev: any) => ({ ...prev, price: e.target.value }))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                          placeholder="0.00"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Category *</label>
                        <select
                          value={editMenuItem.category}
                          onChange={(e) => setEditMenuItem((prev: any) => ({ ...prev, category: e.target.value }))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                        >
                          <option value="">Select category</option>
                          <option value="Appetizer">Appetizer</option>
                          <option value="Main Course">Main Course</option>
                          <option value="Dessert">Dessert</option>
                          <option value="Beverage">Beverage</option>
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Ingredients</label>
                      <input
                        type="text"
                        value={editMenuItem.ingredients}
                        onChange={(e) => setEditMenuItem((prev: any) => ({ ...prev, ingredients: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                        placeholder="Enter ingredients separated by commas"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Image URL</label>
                      <input
                        type="url"
                        value={editMenuItem.image}
                        onChange={(e) => setEditMenuItem((prev: any) => ({ ...prev, image: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                        placeholder="Enter image URL"
                      />
                    </div>
                  </div>
                  <div className="flex gap-3 mt-6">
                    <button
                      onClick={() => { setShowEditMenu(false); setEditMenuItem(null); }}
                      className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:border-gray-400 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleUpdateMenuItem}
                      className="flex-1 px-6 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
                    >
                      Update Menu Item
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'events' && (
          <div className="bg-white rounded-xl shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-6">Event Menu Orders</h3>
            <div className="space-y-4">
              {eventOrders.map((event) => (
                <div key={event.id} className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-4">
                      <h4 className="font-semibold text-gray-900">{event.id}</h4>
                      <span className="text-sm text-gray-600">{event.package}</span>
                      <span className="text-sm text-gray-600">{event.date}</span>
                      <span className="text-sm text-gray-600">{event.guests} guests</span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(event.status)}`}>
                        {event.status}
                      </span>
                    </div>
                  </div>
                  
                  <div className="mb-4">
                    <h5 className="font-medium text-gray-900 mb-2">Menu Items:</h5>
                    <div className="space-y-2">
                      {event.menus.map((menu, index) => (
                        <div key={index} className="flex items-center justify-between bg-white p-3 rounded-lg">
                          <span className="font-medium text-gray-900">{menu.name}</span>
                          <span className="text-gray-600">Quantity: {menu.quantity}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div className="mb-4">
                    <p className="text-sm text-gray-600">
                      <strong>Venue:</strong> {event.venue} | 
                      <strong> Customer Code:</strong> {event.customerCode} | 
                      <strong> Event Code:</strong> {event.eventCode}
                    </p>
                  </div>
                  
                  {event.status === 'pending' && (
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleEventAction(event.id, 'confirm')}
                        className="flex items-center space-x-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                      >
                        <CheckCircle className="w-4 h-4" />
                        <span>Confirm Menu</span>
                      </button>
                      <button
                        onClick={() => handleEventAction(event.id, 'cancel')}
                        className="flex items-center space-x-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                      >
                        <X className="w-4 h-4" />
                        <span>Cancel</span>
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default ChefDashboard;