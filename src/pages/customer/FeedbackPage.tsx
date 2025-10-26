import React, { useState } from 'react';
import { buildImageUrl, apiJson, apiFetch } from '../../utils/api';
import { Star, MessageSquare, Send, Edit, Trash2 } from 'lucide-react';

function FeedbackPage() {
  const [activeTab] = useState<'orders' | 'menu' | 'events' | 'restaurant'>('orders');
  const [selectedRating, setSelectedRating] = useState(0);
  const [comment, setComment] = useState('');
  const [editingFeedback, setEditingFeedback] = useState<any>(null);

  // API data
  const [orderHistory, setOrderHistory] = useState<any[]>([]);
  const [menuItems, setMenuItems] = useState<any[]>([]);
  const [eventPackages, setEventPackages] = useState<any[]>([]);
  const [restaurantFeedback, setRestaurantFeedback] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  React.useEffect(() => {
    Promise.all([
      apiJson('/api/feedback/orders'),
      apiJson('/api/feedback/menu'),
      apiJson('/api/feedback/events'),
      apiJson('/api/feedback/restaurant')
    ])
      .then(([orders, menu, events, restaurant]) => {
        setOrderHistory(orders as any[]);
        setMenuItems(menu as any[]);
        setEventPackages(events as any[]);
        setRestaurantFeedback(restaurant);
      })
      .catch(() => setError('Failed to load feedback data'))
      .finally(() => setLoading(false));
  }, []);

  const handleRatingClick = (rating: number) => {
    setSelectedRating(rating);
  };

  const handleSubmitFeedback = async (itemId: string, type: string) => {
    if (selectedRating === 0) {
      alert('Please select a rating');
      return;
    }
    try {
      await apiJson(`/api/feedback/${type}/${itemId}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ rating: selectedRating, comment }) });
      alert('Feedback submitted successfully!');
      setSelectedRating(0);
      setComment('');
    } catch (err) {
      alert('Failed to submit feedback.');
    }
  };

  const handleEditFeedback = (feedback: any) => {
    setEditingFeedback(feedback);
    setSelectedRating(feedback.rating);
    setComment(feedback.comment);
  };

  const handleUpdateFeedback = async () => {
    if (!editingFeedback) return;
    try {
      const type = editingFeedback.orderId ? 'order' : editingFeedback.menuId ? 'menu' : editingFeedback.packageId ? 'package' : 'restaurant';
      const id = editingFeedback.orderId || editingFeedback.menuId || editingFeedback.packageId || editingFeedback.restaurantId;
      await apiJson(`/api/feedback/${type}/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ rating: selectedRating, comment }) });
      alert('Feedback updated successfully!');
      setEditingFeedback(null);
      setSelectedRating(0);
      setComment('');
    } catch (err) {
      alert('Failed to update feedback.');
    }
  };

  const handleDeleteFeedback = async (itemId: string, type?: string) => {
    if (!window.confirm('Are you sure you want to delete this feedback?')) return;
    try {
      await apiFetch(`/api/feedback/${type || 'restaurant'}/${itemId}`, { method: 'DELETE' });
      alert('Feedback deleted successfully!');
    } catch (err) {
      alert('Failed to delete feedback.');
    }
  };

  const renderStars = (rating: number, interactive: boolean = false, size: string = 'w-6 h-6') => {
    return (
      <div className="flex items-center space-x-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            onClick={() => interactive && handleRatingClick(star)}
            className={`${size} ${
              star <= rating
                ? 'text-yellow-400 fill-current'
                : 'text-gray-300'
            } ${interactive ? 'hover:text-yellow-400 cursor-pointer' : 'cursor-default'}`}
            disabled={!interactive}
          >
            <Star className="w-full h-full" />
          </button>
        ))}
      </div>
    );
  };
  const renderFeedbackForm = (itemId: string, type: string) => (
    <div className="mt-4 p-4 bg-gray-50 rounded-lg">
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">Rating</label>
        {renderStars(selectedRating, true)}
      </div>
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">Comment</label>
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          rows={3}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="Share your experience..."
          aria-label="Feedback Comment"
          title="Feedback Comment"
          autoComplete="off"
        />
      </div>
      <div className="flex gap-2">
        <button
          onClick={() => editingFeedback ? handleUpdateFeedback() : handleSubmitFeedback(itemId, type)}
          className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          aria-label={editingFeedback ? "Update Feedback" : "Submit Feedback"}
          title={editingFeedback ? "Update Feedback" : "Submit Feedback"}
        >
          <Send className="w-4 h-4" />
          <span>{editingFeedback ? 'Update' : 'Submit'} Feedback</span>
        </button>
        {editingFeedback && (
          <button
            onClick={() => {
              setEditingFeedback(null);
              setSelectedRating(0);
              setComment('');
            }}
            className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:border-gray-400 transition-colors"
            aria-label="Cancel Feedback Edit"
            title="Cancel Feedback Edit"
          >
            Cancel
          </button>
        )}
      </div>
    </div>
  );

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center"><p>Loading feedback...</p></div>;
  }
  if (error) {
    return <div className="min-h-screen flex items-center justify-center"><p className="text-red-600">{error}</p></div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* ...existing code... */}
        <div className="bg-white rounded-xl shadow-md p-6">
          {activeTab === 'orders' && (
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Order History</h2>
              <div className="space-y-6">
                {orderHistory.map((order) => (
                  <div key={order.id} className="border border-gray-200 rounded-lg p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="font-semibold text-gray-900">{order.id}</h3>
                        <p className="text-sm text-gray-600">{order.date} • ${order.total}</p>
                      </div>
                      <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium">
                        {order.status}
                      </span>
                    </div>
                    
                    <div className="mb-4">
                      <p className="text-gray-700">Items: {order.items.join(', ')}</p>
                    </div>

                    {order.feedback ? (
                      <div className="bg-blue-50 p-4 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-medium text-gray-900">Your Feedback</h4>
                          <div className="flex space-x-2">
                            <button
                              onClick={() => handleEditFeedback(order.feedback)}
                              className="text-blue-600 hover:text-blue-700"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteFeedback(order.id)}
                              className="text-red-600 hover:text-red-700"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                        {renderStars(order.feedback.rating, false, 'w-5 h-5')}
                        <p className="text-gray-700 mt-2">{order.feedback.comment}</p>
                      </div>
                    ) : (
                      <div>
                        <button
                          onClick={() => setEditingFeedback({ orderId: order.id })}
                          className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                        >
                          <MessageSquare className="w-4 h-4" />
                          <span>Leave Feedback</span>
                        </button>
                        {editingFeedback?.orderId === order.id && renderFeedbackForm(order.id, 'order')}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'menu' && (
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Menu Items</h2>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {menuItems.map((item) => (
                  <div key={item.id} className="border border-gray-200 rounded-lg p-4">
                    <img 
                      src={buildImageUrl(item.image)}
                      alt={item.name}
                      className="w-full h-32 object-cover rounded-lg mb-4"
                    />
                    <h3 className="font-semibold text-gray-900 mb-2">{item.name}</h3>
                    
                    {item.feedback ? (
                      <div className="bg-blue-50 p-3 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium text-gray-900">Your Rating</span>
                          <div className="flex space-x-1">
                            <button
                              onClick={() => handleEditFeedback(item.feedback)}
                              className="text-blue-600 hover:text-blue-700"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteFeedback(item.id)}
                              className="text-red-600 hover:text-red-700"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                        {renderStars(item.feedback.rating, false, 'w-4 h-4')}
                        <p className="text-sm text-gray-700 mt-2">{item.feedback.comment}</p>
                      </div>
                    ) : (
                      <div>
                        <button
                          onClick={() => setEditingFeedback({ menuId: item.id })}
                          className="w-full px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
                        >
                          Rate This Item
                        </button>
                        {editingFeedback?.menuId === item.id && renderFeedbackForm(item.id, 'menu')}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'events' && (
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Event Packages</h2>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {eventPackages.map((pkg) => (
                  <div key={pkg.id} className="border border-gray-200 rounded-lg p-4">
                    <img 
                      src={buildImageUrl(pkg.image)}
                      alt={pkg.name}
                      className="w-full h-32 object-cover rounded-lg mb-4"
                    />
                    <h3 className="font-semibold text-gray-900 mb-2">{pkg.name}</h3>
                    
                    {pkg.feedback ? (
                      <div className="bg-blue-50 p-3 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium text-gray-900">Your Rating</span>
                          <div className="flex space-x-1">
                            <button
                              onClick={() => handleEditFeedback(pkg.feedback)}
                              className="text-blue-600 hover:text-blue-700"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteFeedback(pkg.id)}
                              className="text-red-600 hover:text-red-700"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                        {renderStars(pkg.feedback.rating, false, 'w-4 h-4')}
                        <p className="text-sm text-gray-700 mt-2">{pkg.feedback.comment}</p>
                      </div>
                    ) : (
                      <div>
                        <button
                          onClick={() => setEditingFeedback({ packageId: pkg.id })}
                          className="w-full px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
                        >
                          Rate This Package
                        </button>
                        {editingFeedback?.packageId === pkg.id && renderFeedbackForm(pkg.id, 'package')}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'restaurant' && (
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Restaurant & Staff Feedback</h2>
              <div className="max-w-2xl mx-auto">
                <div className="text-center mb-8">
                  <div className="w-24 h-24 bg-gradient-to-r from-blue-600 to-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-white text-2xl font-bold">RH</span>
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">RestaurantHub</h3>
                  <p className="text-gray-600">Share your overall experience with us</p>
                </div>

                {restaurantFeedback ? (
                  <div className="bg-blue-50 p-6 rounded-lg mb-6">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="font-semibold text-gray-900">Your Restaurant Feedback</h4>
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleEditFeedback(restaurantFeedback)}
                          className="text-blue-600 hover:text-blue-700"
                        >
                          <Edit className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => handleDeleteFeedback('restaurant')}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                    <div className="flex justify-center mb-4">
                      {renderStars(restaurantFeedback.rating, false)}
                    </div>
                    <p className="text-gray-700 text-center">{restaurantFeedback.comment}</p>
                  </div>
                ) : (
                  <div className="text-center">
                    <button
                      onClick={() => setEditingFeedback({ restaurantId: 'restaurant' })}
                      className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      Leave Restaurant Feedback
                    </button>
                  </div>
                )}

                {editingFeedback?.restaurantId && renderFeedbackForm('restaurant', 'restaurant')}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default FeedbackPage;