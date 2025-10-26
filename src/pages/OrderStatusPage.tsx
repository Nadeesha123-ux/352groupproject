import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Clock, CheckCircle, ChefHat, Truck, AlertCircle } from 'lucide-react';

function OrderStatusPage() {
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get('orderId');
  const customerCode = searchParams.get('customerCode');
  const tableNumber = searchParams.get('tableNumber');
  
  const [orderStatus, setOrderStatus] = useState<'pending' | 'confirmed' | 'cooking' | 'ready' | 'delivered' | 'completed' | 'cancelled'>('pending');
  const [estimatedTime, setEstimatedTime] = useState(25);

  // Mock status updates - replace with real-time updates from backend
  useEffect(() => {
    if (!orderId) return;

    const statusSequence = ['pending', 'confirmed', 'cooking', 'ready', 'delivered'];
    let currentIndex = 0;

    const interval = setInterval(() => {
      if (currentIndex < statusSequence.length - 1) {
        currentIndex++;
        setOrderStatus(statusSequence[currentIndex] as any);
        setEstimatedTime(prev => Math.max(0, prev - 5));
      } else {
        clearInterval(interval);
      }
    }, 30000); // Update every 30 seconds for demo

    return () => clearInterval(interval);
  }, [orderId]);

  const getStatusInfo = (status: string) => {
    switch (status) {
      case 'pending':
        return {
          icon: <Clock className="w-8 h-8 text-yellow-500" />,
          title: 'Order Received',
          description: 'Your order is being reviewed by our staff',
          color: 'yellow'
        };
      case 'confirmed':
        return {
          icon: <CheckCircle className="w-8 h-8 text-blue-500" />,
          title: 'Order Confirmed',
          description: 'Your order has been confirmed and sent to the kitchen',
          color: 'blue'
        };
      case 'cooking':
        return {
          icon: <ChefHat className="w-8 h-8 text-orange-500" />,
          title: 'Cooking',
          description: 'Our chefs are preparing your delicious meal',
          color: 'orange'
        };
      case 'ready':
        return {
          icon: <CheckCircle className="w-8 h-8 text-green-500" />,
          title: 'Ready for Pickup',
          description: 'Your order is ready and being delivered to your table',
          color: 'green'
        };
      case 'delivered':
        return {
          icon: <Truck className="w-8 h-8 text-emerald-500" />,
          title: 'Delivered',
          description: 'Your order has been delivered to your table',
          color: 'emerald'
        };
      case 'completed':
        return {
          icon: <CheckCircle className="w-8 h-8 text-green-600" />,
          title: 'Completed',
          description: 'Order completed. Thank you for dining with us!',
          color: 'green'
        };
      case 'cancelled':
        return {
          icon: <AlertCircle className="w-8 h-8 text-red-500" />,
          title: 'Cancelled',
          description: 'This order has been cancelled',
          color: 'red'
        };
      default:
        return {
          icon: <Clock className="w-8 h-8 text-gray-500" />,
          title: 'Unknown Status',
          description: 'Status information not available',
          color: 'gray'
        };
    }
  };

  const statusInfo = getStatusInfo(orderStatus);
  const statuses = ['pending', 'confirmed', 'cooking', 'ready', 'delivered'];
  const currentStatusIndex = statuses.indexOf(orderStatus);

  if (!orderId) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Order Not Found</h2>
          <p className="text-gray-600">Please check your order details and try again.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Order Status</h1>
          <p className="text-gray-600">Track your order in real-time</p>
        </div>

        {/* Order Info */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-8">
          <div className="grid md:grid-cols-3 gap-4 text-center md:text-left">
            <div>
              <h3 className="font-semibold text-gray-900 mb-1">Order ID</h3>
              <p className="text-blue-600 font-mono">{orderId}</p>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 mb-1">Table Number</h3>
              <p className="text-gray-700">{tableNumber}</p>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 mb-1">Customer Code</h3>
              <p className="text-gray-700 font-mono">{customerCode}</p>
            </div>
          </div>
        </div>

        {/* Status Card */}
        <div className="bg-white rounded-xl shadow-md p-8 mb-8">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gray-50 rounded-full mb-4">
              {statusInfo.icon}
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">{statusInfo.title}</h2>
            <p className="text-gray-600 text-lg">{statusInfo.description}</p>
            
            {orderStatus !== 'completed' && orderStatus !== 'cancelled' && (
              <div className="mt-6">
                <p className="text-sm text-gray-500 mb-2">Estimated time remaining</p>
                <p className="text-3xl font-bold text-blue-600">{estimatedTime} min</p>
              </div>
            )}
          </div>

          {/* Progress Bar */}
          {orderStatus !== 'cancelled' && (
            <div className="relative">
              <div className="flex items-center justify-between">
                {statuses.map((status, index) => {
                  const isCompleted = index <= currentStatusIndex;
                  const isCurrent = index === currentStatusIndex;
                  
                  return (
                    <div key={status} className="flex flex-col items-center relative">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                        isCompleted 
                          ? 'bg-blue-600 text-white' 
                          : 'bg-gray-200 text-gray-500'
                      } ${isCurrent ? 'ring-4 ring-blue-200' : ''}`}>
                        {index + 1}
                      </div>
                      <span className="mt-2 text-xs text-center text-gray-600 max-w-[80px]">
                        {status.charAt(0).toUpperCase() + status.slice(1)}
                      </span>
                      
                      {index < statuses.length - 1 && (
                        <div className={`absolute top-4 left-8 h-0.5 w-full ${
                          index < currentStatusIndex ? 'bg-blue-600' : 'bg-gray-200'
                        }`} style={{ width: 'calc(100vw / 5 - 2rem)' }} />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Additional Info */}
        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-blue-50 rounded-xl p-6">
            <h3 className="font-semibold text-blue-900 mb-2">Need Help?</h3>
            <p className="text-blue-700 mb-4">
              If you have any questions about your order, please don't hesitate to ask our staff.
            </p>
            <p className="text-sm text-blue-600">Table {tableNumber} • Code: {customerCode}</p>
          </div>
          
          <div className="bg-emerald-50 rounded-xl p-6">
            <h3 className="font-semibold text-emerald-900 mb-2">Payment</h3>
            <p className="text-emerald-700 mb-4">
              Payment will be processed when you're ready to leave. Please see our receptionist at the front desk.
            </p>
            <p className="text-sm text-emerald-600">Manual payment required</p>
          </div>
        </div>

        {/* Auto-refresh Notice */}
        <div className="text-center mt-8">
          <p className="text-sm text-gray-500">
            This page automatically updates with your order status. No need to refresh manually.
          </p>
        </div>
      </div>
    </div>
  );
}

export default OrderStatusPage;