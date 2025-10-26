import React, { useEffect, useState } from 'react';
import { apiJson, apiFetch, buildImageUrl } from '../../utils/api';

interface MenuItem {
  id: string;
  name: string;
  price: number;
  image: string;
  description: string;
}

const EventMenuSelectionPage: React.FC = () => {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [selectedItems, setSelectedItems] = useState<{ id: string; quantity: number }[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);

  useEffect(() => {
    apiJson('/api/menu')
      .then(data => setMenuItems(data))
      .catch(() => setMenuItems([]))
      .finally(() => setLoading(false));
  }, []);

  const handleAddItem = (id: string) => {
    setSelectedItems(prev => {
      const existing = prev.find(item => item.id === id);
      if (existing) {
        return prev.map(item => item.id === id ? { ...item, quantity: item.quantity + 1 } : item);
      } else {
        return [...prev, { id, quantity: 1 }];
      }
    });
  };

  const handleRemoveItem = (id: string) => {
    setSelectedItems(prev => prev.filter(item => item.id !== id));
  };

  const handleQuantityChange = (id: string, quantity: number) => {
    setSelectedItems(prev => prev.map(item => item.id === id ? { ...item, quantity: Math.max(1, quantity) } : item));
  };

  const totalPrice = selectedItems.reduce((total, item) => {
    const menuItem = menuItems.find(m => m.id === item.id);
    return total + (menuItem ? menuItem.price * item.quantity : 0);
  }, 0);

  const handleSubmitMenu = async () => {
    setSubmitLoading(true);
    setSubmitError(null);
    setSubmitSuccess(null);
    try {
      // Replace with actual eventId and customerCode as needed
      const eventId = 'EVENT_ID';
      const customerCode = 'CUSTOMER_CODE';
      const res = await apiFetch(`/api/events/${eventId}/menu`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerCode,
          items: selectedItems
        })
      });
      if (!res.ok) throw new Error('Menu submission failed');
      setSubmitSuccess('Menu submitted for event!');
      setSelectedItems([]);
    } catch (err) {
      setSubmitError('Failed to submit menu.');
    } finally {
      setSubmitLoading(false);
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Event Menu Selection</h1>
      {loading ? <p>Loading menu...</p> : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {menuItems.map(item => (
            <div key={item.id} className="bg-white rounded-xl shadow-md p-4">
              <img src={buildImageUrl(item.image)} alt={item.name} className="w-full h-32 object-cover rounded-lg mb-4" />
              <h3 className="text-lg font-bold mb-2">{item.name}</h3>
              <p className="text-gray-600 mb-2">{item.description}</p>
              <p className="text-gray-600 mb-2">Price: ${item.price}</p>
              <button
                className="px-4 py-2 bg-blue-600 text-white rounded-lg"
                onClick={() => handleAddItem(item.id)}
              >
                Add to Event Menu
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Selected Items */}
      {selectedItems.length > 0 && (
        <div className="max-w-2xl mx-auto bg-white rounded-xl shadow-md p-6 mb-8">
          <h2 className="text-xl font-bold mb-4">Selected Menu Items</h2>
          <ul>
            {selectedItems.map(item => {
              const menuItem = menuItems.find(m => m.id === item.id);
              return menuItem ? (
                <li key={item.id} className="flex items-center justify-between mb-2">
                  <span>{menuItem.name}</span>
                  <input
                    type="number"
                    min={1}
                    value={item.quantity}
                    onChange={e => handleQuantityChange(item.id, Number(e.target.value))}
                    className="w-16 px-2 py-1 border rounded-lg mx-2"
                  />
                  <span>${menuItem.price * item.quantity}</span>
                  <button
                    className="ml-2 px-2 py-1 bg-red-600 text-white rounded"
                    onClick={() => handleRemoveItem(item.id)}
                  >
                    Remove
                  </button>
                </li>
              ) : null;
            })}
          </ul>
          <div className="mt-4 font-bold text-lg">Total Price: ${totalPrice}</div>
          <button
            className="mt-4 px-6 py-3 bg-green-600 text-white rounded-lg font-semibold"
            onClick={handleSubmitMenu}
            disabled={submitLoading}
          >
            {submitLoading ? 'Submitting...' : 'Submit Event Menu'}
          </button>
          {submitError && <p className="text-red-600 mt-2">{submitError}</p>}
          {submitSuccess && <p className="text-green-600 mt-2">{submitSuccess}</p>}
        </div>
      )}
    </div>
  );
};

export default EventMenuSelectionPage;
