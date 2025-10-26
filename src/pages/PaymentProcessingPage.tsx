import React, { useEffect, useState } from 'react';
import { apiJson, apiFetch } from '../utils/api';

interface PaymentItem {
  id: string;
  type: 'order' | 'event' | 'reservation';
  customerCode: string;
  tableOrRoomNumber?: string;
  totalPrice: number;
  status: string;
  paymentConfirmed: boolean;
}

const PaymentProcessingPage: React.FC = () => {
  const [items, setItems] = useState<PaymentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiJson('/api/payments/current')
      .then(data => setItems(data))
      .catch(() => setError('Failed to load payment items'))
      .finally(() => setLoading(false));
  }, []);

  const handleConfirmPayment = async (id: string) => {
    const res = await apiFetch(`/api/payments/${id}/confirm`, { method: 'PATCH' });
    if (res.ok) {
      setItems(items => items.map(i => i.id === id ? { ...i, paymentConfirmed: true, status: 'completed' } : i));
      alert('Payment confirmed!');
    } else {
      alert('Failed to confirm payment.');
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Payment Processing</h1>
      {loading ? <p>Loading payments...</p> : error ? <p className="text-red-600">{error}</p> : (
        <table className="min-w-full bg-white border rounded-lg">
          <thead>
            <tr>
              <th className="px-4 py-2 border">Type</th>
              <th className="px-4 py-2 border">Customer Code</th>
              <th className="px-4 py-2 border">Table/Room/Event</th>
              <th className="px-4 py-2 border">Total Price</th>
              <th className="px-4 py-2 border">Status</th>
              <th className="px-4 py-2 border">Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map(item => (
              <tr key={item.id}>
                <td className="px-4 py-2 border">{item.type}</td>
                <td className="px-4 py-2 border">{item.customerCode}</td>
                <td className="px-4 py-2 border">{item.tableOrRoomNumber || '-'}</td>
                <td className="px-4 py-2 border">${item.totalPrice}</td>
                <td className="px-4 py-2 border">{item.status}</td>
                <td className="px-4 py-2 border">
                  {item.paymentConfirmed ? (
                    <span className="text-green-600 font-semibold">Confirmed</span>
                  ) : (
                    <button
                      className="px-3 py-1 bg-blue-600 text-white rounded"
                      onClick={() => handleConfirmPayment(item.id)}
                    >
                      Confirm Payment
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default PaymentProcessingPage;
