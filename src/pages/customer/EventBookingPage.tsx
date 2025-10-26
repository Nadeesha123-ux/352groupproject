import React, { useState, useEffect } from 'react';
import { buildImageUrl, apiJson, apiFetch } from '../../utils/api';
import { useAuth } from '../../contexts/AuthContext';
import { Users, MapPin, Eye, Plus } from 'lucide-react';

function EventBookingPage() {
  const [selectedPackage, setSelectedPackage] = useState<any>(null);
  const [eventDate, setEventDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [showMenuSelection, setShowMenuSelection] = useState(false);
  const [selectedMenus, setSelectedMenus] = useState<any[]>([]);
  const [headCount, setHeadCount] = useState(50);

  const { user } = useAuth();
  const [eventPackages, setEventPackages] = useState<any[]>([]);
  const [menuItems, setMenuItems] = useState<any[]>([]);
  useEffect(() => {
    apiJson('/api/event-packages').then(setEventPackages).catch(() => setEventPackages([]));
    apiJson('/api/menu').then(setMenuItems).catch(() => setMenuItems([]));
  }, []);

  const calculateEventPrice = (basePrice: number) => {
    if (!eventDate || !startTime || !endTime) return basePrice;
    
    const start = new Date(`${eventDate} ${startTime}`);
    const end = new Date(`${eventDate} ${endTime}`);
    const hours = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60));
    
    return basePrice + (hours > 4 ? (hours - 4) * 200 : 0);
  };

  const calculateMenuTotal = () => {
    return selectedMenus.reduce((total, menu) => total + (menu.price * headCount), 0);
  };

  const handlePackageBooking = async (pkg: any) => {
    if (!eventDate || !startTime || !endTime) {
      alert('Please select date and time');
      return;
    }
    const totalPrice = calculateEventPrice(pkg.price);
    try {
      const res = await apiFetch('/api/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerId: user?.id,
          packageId: pkg.id,
          eventDate,
          startTime,
          endTime,
          totalPrice
        })
      });
      if (!res.ok) throw new Error('Failed to book event');
      const event = await res.json();
      setSelectedPackage({ ...pkg, ...event });
      const addMenu = confirm(`Event booked successfully!\n\nEvent Code: ${event.eventCode}\nTotal: $${totalPrice}\n\nWould you like to add menu items?`);
      if (addMenu) setShowMenuSelection(true);
    } catch (err) {
      alert('Failed to book event');
    }
  };

  const handleMenuAdd = (menu: any) => {
    const existingMenu = selectedMenus.find(m => m.id === menu.id);
    if (existingMenu) {
      alert('Menu item already added');
      return;
    }
    
    setSelectedMenus(prev => [...prev, menu]);
  };

  const handleMenuRemove = (menuId: string) => {
    setSelectedMenus(prev => prev.filter(m => m.id !== menuId));
  };

  const handleMenuSubmit = async () => {
    if (selectedMenus.length === 0) {
      alert('Please select at least one menu item');
      return;
    }
    try {
      const res = await apiFetch(`/api/events/${selectedPackage.eventCode}/menus`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          menuIds: selectedMenus.map(m => m.id),
          headCount
        })
      });
      if (!res.ok) throw new Error('Failed to add menu to event');
      alert('Menu added successfully!\nChef confirmation pending. You will receive an email with advance payment details.');
      setShowMenuSelection(false);
    } catch (err) {
      alert('Failed to add menu to event');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Event Booking</h1>
          <p className="text-gray-600">Plan your perfect event with our premium packages</p>
        </div>

        {!showMenuSelection ? (
          <>
            {/* Event Details Form */}
            <div className="bg-white rounded-xl shadow-md p-6 mb-8">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Event Details</h2>
              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Event Date</label>
                  <input
                    type="date"
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Start Time</label>
                  <input
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">End Time</label>
                  <input
                    type="time"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>
            </div>

            {/* Event Packages */}
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Event Packages</h2>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {eventPackages.map((pkg) => (
                  <div key={pkg.id} className="bg-white rounded-xl shadow-md hover:shadow-xl transition-shadow overflow-hidden">
                    <div className="relative">
                      <img 
                        src={buildImageUrl(pkg.image)} 
                        alt={pkg.name}
                        className="w-full h-48 object-cover"
                      />
                      <div className="absolute top-4 left-4">
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                          pkg.name.includes('Platinum') ? 'bg-purple-100 text-purple-800' :
                          pkg.name.includes('Gold') ? 'bg-yellow-100 text-yellow-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {pkg.name}
                        </span>
                      </div>
                    </div>
                    
                    <div className="p-6">
                      <h3 className="text-xl font-bold text-gray-900 mb-2">{pkg.name}</h3>
                      
                      <div className="flex items-center space-x-4 mb-4 text-sm text-gray-600">
                        <div className="flex items-center space-x-1">
                          <MapPin className="w-4 h-4" />
                          <span>{pkg.venue}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Users className="w-4 h-4" />
                          <span>{pkg.capacity} guests</span>
                        </div>
                      </div>
                      
                      <div className="mb-4">
                        <span className="text-sm text-gray-500">Location: </span>
                        <span className="text-sm font-medium text-gray-900">{pkg.location}</span>
                      </div>
                      
                      <div className="mb-4">
                        <span className="text-2xl font-bold text-blue-600">
                          ${calculateEventPrice(pkg.price)}
                        </span>
                        <span className="text-gray-500 ml-1">total</span>
                      </div>
                      
                      <div className="flex gap-2">
                        <button className="flex-1 flex items-center justify-center space-x-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:border-blue-300 transition-colors">
                          <Eye className="w-4 h-4" />
                          <span>Details</span>
                        </button>
                        <button
                          onClick={() => handlePackageBooking(pkg)}
                          className="flex-1 flex items-center justify-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                        >
                          <Plus className="w-4 h-4" />
                          <span>Book</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        ) : (
          /* Menu Selection */
          <div className="space-y-8">
            <div className="bg-white rounded-xl shadow-md p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Add Menu Items</h2>
              <div className="bg-blue-50 p-4 rounded-lg mb-6">
                <p className="text-blue-800">
                  <strong>Event:</strong> {selectedPackage?.name} | 
                  <strong> Customer Code:</strong> {selectedPackage?.customerCode} | 
                  <strong> Event Code:</strong> {selectedPackage?.eventCode}
                </p>
              </div>
              
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">Head Count</label>
                <div className="flex items-center space-x-3">
                  <button
                    onClick={() => setHeadCount(Math.max(1, headCount - 10))}
                    className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                  >
                    -10
                  </button>
                  <span className="px-4 py-2 text-center font-medium min-w-[80px]">{headCount}</span>
                  <button
                    onClick={() => setHeadCount(headCount + 10)}
                    className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                  >
                    +10
                  </button>
                </div>
              </div>
            </div>

            {/* Available Menu Items */}
            <div className="bg-white rounded-xl shadow-md p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Available Menu Items</h3>
              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                {menuItems.map((menu) => (
                  <div key={menu.id} className="border border-gray-200 rounded-lg p-4">
                    <img 
                      src={buildImageUrl(menu.image)} 
                      alt={menu.name}
                      className="w-full h-24 object-cover rounded-lg mb-3"
                    />
                    <h4 className="font-medium text-gray-900 mb-2">{menu.name}</h4>
                    <p className="text-blue-600 font-semibold mb-3">${menu.price}</p>
                    <button
                      onClick={() => handleMenuAdd(menu)}
                      className="w-full px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
                    >
                      Add Menu
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Selected Menu Items */}
            {selectedMenus.length > 0 && (
              <div className="bg-white rounded-xl shadow-md p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Selected Menu Items</h3>
                <div className="space-y-3">
                  {selectedMenus.map((menu) => (
                    <div key={menu.id} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <img 
                          src={buildImageUrl(menu.image)} 
                          alt={menu.name}
                          className="w-12 h-12 object-cover rounded-lg"
                        />
                        <div>
                          <h4 className="font-medium text-gray-900">{menu.name}</h4>
                          <p className="text-sm text-gray-600">${menu.price} × {headCount} = ${(menu.price * headCount).toFixed(2)}</p>
                        </div>
                      </div>
                      <button
                        onClick={() => handleMenuRemove(menu.id)}
                        className="text-red-600 hover:text-red-700 px-3 py-1 rounded-lg hover:bg-red-50 transition-colors"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
                
                <div className="mt-6 pt-4 border-t border-gray-200">
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-lg font-semibold text-gray-900">Menu Total:</span>
                    <span className="text-2xl font-bold text-blue-600">${calculateMenuTotal().toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between items-center mb-6">
                    <span className="text-lg font-semibold text-gray-900">Grand Total:</span>
                    <span className="text-2xl font-bold text-green-600">
                      ${(selectedPackage?.totalPrice + calculateMenuTotal()).toFixed(2)}
                    </span>
                  </div>
                  
                  <div className="flex gap-3">
                    <button
                      onClick={() => setShowMenuSelection(false)}
                      className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:border-gray-400 transition-colors"
                    >
                      Back to Packages
                    </button>
                    <button
                      onClick={handleMenuSubmit}
                      className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      Submit Menu Selection
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default EventBookingPage;