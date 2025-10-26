import { useState, useEffect } from 'react';
import { buildImageUrl, apiFetch, apiJson } from '../utils/api';
import { useNotifications } from '../contexts/NotificationContext';
import { Search, Plus, Eye, Star } from 'lucide-react';
import { useOrder, MenuItem } from '../contexts/OrderContext';

function MenuPage() {
  const { addToOrder, orderItems, clearOrder } = useOrder();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const { push } = useNotifications();
  const [menuError, setMenuError] = useState<string | null>(null);
  const [validating, setValidating] = useState(false);
  const [isValidCode, setIsValidCode] = useState<boolean | null>(null);
  // toast timeout moved to effect-local; remove unused ref

  useEffect(() => {
    async function fetchMenu() {
      setLoading(true);
      setMenuError(null);
      try {
        // apiJson will parse JSON and throw an Error with details when res.ok is false
        // simple retry loop for transient backend failures (2 retries)
        let attempts = 0;
        let data: any = null;
        while (attempts < 3) {
          try {
            data = await apiJson('/api/menu');
            break;
          } catch (e) {
            attempts += 1;
            if (attempts >= 3) throw e;
            // small delay before retry
            await new Promise(r => setTimeout(r, 500));
          }
        }
        setMenuItems(data);
      } catch (err: any) {
        setMenuItems([]);
        // Prefer server-provided message when available
        const message = err?.message || (err?.data && err.data.message) || 'Unable to load menu. Please try again later.';
        setMenuError(message);
        console.error('Failed to fetch menu:', err);
        push(message, 'error');
      } finally {
        setLoading(false);
      }
    }
    fetchMenu();
  }, []);

  const retryFetchMenu = async () => {
    setLoading(true);
    setMenuError(null);
    try {
      const data = await apiJson('/api/menu');
      setMenuItems(data);
    } catch (err: any) {
      setMenuItems([]);
      const message = err?.message || 'Unable to load menu.';
      setMenuError(message);
      push(message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const categories = ['All', ...Array.from(new Set(menuItems.map(item => item.category)))];

  const filteredItems = menuItems.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    return matchesSearch && matchesCategory && item.availability !== false;
  });

  const handleQuantityChange = (itemId: string, quantity: number) => {
    setQuantities(prev => ({
      ...prev,
      [itemId]: Math.max(1, quantity)
    }));
  };

  const handleAddToOrder = (item: MenuItem) => {
    const quantity = quantities[item.id] || 1;
    addToOrder(item, quantity);
    // Reset quantity
    setQuantities(prev => ({
      ...prev,
      [item.id]: 1
    }));
  };

  // State for order submission
  const [customerCode, setCustomerCode] = useState('');
  const [tableNumber, setTableNumber] = useState('');
  const [orderSubmitting, setOrderSubmitting] = useState(false);
  const [orderError, setOrderError] = useState<string | null>(null);
  const [orderSuccess, setOrderSuccess] = useState<string | null>(null);

  // Validate customer code and table number before order
  const validateCodeAndTable = async () => {
    setValidating(true);
    setIsValidCode(null);
    try {
      const valid = await apiJson(`/api/tables/validate?customerCode=${encodeURIComponent(customerCode)}&tableNumber=${encodeURIComponent(tableNumber)}`);
      setIsValidCode(valid);
      if (!valid) push('Invalid customer code or table number.', 'error');
    } catch {
      setIsValidCode(false);
      push('Validation error. Please try again.', 'error');
    } finally {
      setValidating(false);
    }
  };

  const handleSubmitOrder = async () => {
    setOrderSubmitting(true);
    setOrderError(null);
    setOrderSuccess(null);
    await validateCodeAndTable();
    if (isValidCode === false) {
      setOrderError('Invalid customer code or table number.');
      setOrderSubmitting(false);
      return;
    }
    try {
      const res = await apiFetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerCode,
          tableNumber,
          items: orderItems.map(item => ({ id: item.id, quantity: item.quantity }))
        })
      });
      if (!res.ok) throw new Error('Order submission failed');
      const data = await res.json();
      setOrderSuccess(`Order placed! Your order ID: ${data.orderId}`);
      push('Order placed successfully!', 'success');
      clearOrder();
    } catch (err) {
      setOrderError('Failed to submit order. Please check your code and table number.');
      push('Order submission failed.', 'error');
    } finally {
      setOrderSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-2 sm:px-4 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Our Menu</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Discover our carefully crafted dishes made with the finest ingredients
          </p>
        </div>

        {/* Search and Filters */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search menu items..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            
            <div className="flex flex-wrap gap-2">
              {categories.map(category => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    selectedCategory === category
                      ? 'bg-blue-600 text-white'
                      : 'bg-white text-gray-700 border border-gray-300 hover:border-blue-300'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Loading/Error States */}
        {loading && (
          <div className="text-center py-12">
            <div className="animate-spin h-8 w-8 mx-auto mb-4 border-4 border-blue-300 border-t-blue-600 rounded-full"></div>
            <p className="text-gray-500 text-lg">Loading menu...</p>
          </div>
        )}
        {menuError && (
          <div className="text-center py-12">
            <p className="text-red-600 text-lg">{menuError}</p>
            <div className="mt-4">
              <button onClick={retryFetchMenu} className="px-4 py-2 bg-blue-600 text-white rounded">Retry</button>
            </div>
          </div>
        )}

        {/* Menu Items Grid */}
        {!loading && !menuError && (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredItems.map(item => (
              <div key={item.id} className="bg-white rounded-xl shadow-md hover:shadow-xl transition-shadow overflow-hidden">
                <div className="relative">
                  <img 
                    src={buildImageUrl(item.image)} 
                    alt={item.name}
                    className="w-full h-48 object-cover"
                  />
                  <div className="absolute top-4 right-4">
                    <span className="bg-blue-600 text-white px-3 py-1 rounded-full text-sm font-medium">
                      {item.category}
                    </span>
                  </div>
                  {/* Dynamic Availability */}
                  <div className="absolute bottom-4 left-4">
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${item.availability ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>{item.availability ? 'Available' : 'Unavailable'}</span>
                  </div>
                </div>
                
                <div className="p-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{item.name}</h3>
                  <p className="text-gray-600 mb-4 line-clamp-2">{item.description}</p>
                  
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-2xl font-bold text-blue-600">${item.price}</span>
                    <div className="flex items-center space-x-1 text-yellow-400">
                      <Star className="w-4 h-4 fill-current" />
                      <Star className="w-4 h-4 fill-current" />
                      <Star className="w-4 h-4 fill-current" />
                      <Star className="w-4 h-4 fill-current" />
                      <Star className="w-4 h-4 fill-current" />
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 mb-4">
                    <label className="text-sm font-medium text-gray-700">Quantity:</label>
                    <div className="flex items-center border border-gray-300 rounded-lg">
                      <button
                        onClick={() => handleQuantityChange(item.id, (quantities[item.id] || 1) - 1)}
                        className="p-2 hover:bg-gray-100 transition-colors"
                      >
                        -
                      </button>
                      <span className="px-4 py-2 text-center min-w-[50px]">
                        {quantities[item.id] || 1}
                      </span>
                      <button
                        onClick={() => handleQuantityChange(item.id, (quantities[item.id] || 1) + 1)}
                        className="p-2 hover:bg-gray-100 transition-colors"
                      >
                        +
                      </button>
                    </div>
                  </div>
                  
                  <div className="flex gap-2">
                    <button
                      onClick={() => setSelectedItem(item)}
                      className="flex-1 flex items-center justify-center space-x-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:border-blue-300 transition-colors"
                    >
                      <Eye className="w-4 h-4" />
                      <span>Details</span>
                    </button>
                    <button
                      onClick={() => handleAddToOrder(item)}
                      className="flex-1 flex items-center justify-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add to Order</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {filteredItems.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">No menu items found matching your criteria.</p>
          </div>
        )}
      </div>
      {/* Order Submission Section */}
      {orderItems && orderItems.length > 0 && (
        <div className="max-w-2xl mx-auto mt-12 bg-white rounded-xl shadow-md p-6">
          <h2 className="text-xl font-bold mb-4">Submit Your Order</h2>
          <div className="mb-4">
            <label className="block text-sm font-medium mb-2">Customer Code</label>
            <input
              type="text"
              value={customerCode}
              onChange={e => setCustomerCode(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
              placeholder="Enter code from receptionist"
            />
          </div>
          <div className="mb-4">
            <label className="block text-sm font-medium mb-2">Table Number</label>
            <input
              type="text"
              value={tableNumber}
              onChange={e => setTableNumber(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
              placeholder="Enter your table number"
            />
          </div>
          <button
            onClick={handleSubmitOrder}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold w-full"
            disabled={orderSubmitting || validating}
          >
            {orderSubmitting ? 'Submitting...' : validating ? 'Validating...' : 'Submit Order'}
          </button>
          {orderError && <p className="text-red-600 mt-4">{orderError}</p>}
          {orderSuccess && <p className="text-green-600 mt-4">{orderSuccess}</p>}
        </div>
      )}

      {/* Menu Item Details Modal */}
      {selectedItem && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-start mb-4">
                <h2 className="text-2xl font-bold text-gray-900">{selectedItem.name}</h2>
                <button
                  onClick={() => setSelectedItem(null)}
                  className="text-gray-500 hover:text-gray-700 text-2xl"
                >
                  ×
                </button>
              </div>
              
              <img 
                src={buildImageUrl(selectedItem.image)}
                alt={selectedItem.name}
                className="w-full h-64 object-cover rounded-lg mb-4"
              />
              
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">Description</h3>
                  <p className="text-gray-600">{selectedItem.description}</p>
                </div>
                
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">Ingredients</h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedItem.ingredients.map((ingredient, index) => (
                      <span 
                        key={index}
                        className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-sm"
                      >
                        {ingredient}
                      </span>
                    ))}
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-3xl font-bold text-blue-600">${selectedItem.price}</span>
                  <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium">
                    Available
                  </span>
                </div>
              </div>
              
              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => setSelectedItem(null)}
                  className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:border-gray-400 transition-colors"
                >
                  Close
                </button>
                <button
                  onClick={() => {
                    handleAddToOrder(selectedItem);
                    setSelectedItem(null);
                  }}
                  className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Add to Order
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default MenuPage;