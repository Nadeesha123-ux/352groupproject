import React, { createContext, useContext, useState, ReactNode } from 'react';
import { apiFetch, apiJson } from '../utils/api';

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
  ingredients: string[];
  availability: boolean;
}

export interface OrderItem {
  menuItem: MenuItem;
  quantity: number;
  notes?: string;
}

export interface Order {
  id: string;
  customerCode: string;
  tableNumber: string;
  items: OrderItem[];
  totalPrice: number;
  status: 'pending' | 'confirmed' | 'cooking' | 'ready' | 'delivered' | 'completed' | 'cancelled';
  createdAt: Date;
}

interface OrderContextType {
  currentOrder: OrderItem[];
  orderItems: { id: string; quantity: number }[];
  addToOrder: (item: MenuItem, quantity: number) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
  removeFromOrder: (itemId: string) => void;
  clearOrder: () => void;
  getTotalPrice: () => number;
  submitOrder: (customerCode: string, tableNumber: string, customerId?: string) => Promise<string>;
}

const OrderContext = createContext<OrderContextType | undefined>(undefined);

export function OrderProvider({ children }: { children: ReactNode }) {
  const [currentOrder, setCurrentOrder] = useState<OrderItem[]>([]);
  // Expose orderItems for MenuPage integration
  const orderItems = currentOrder.map(item => ({ id: item.menuItem.id, quantity: item.quantity }));

  const addToOrder = (item: MenuItem, quantity: number) => {
    setCurrentOrder(prev => {
      const existingItem = prev.find(orderItem => orderItem.menuItem.id === item.id);
      
      if (existingItem) {
        return prev.map(orderItem =>
          orderItem.menuItem.id === item.id
            ? { ...orderItem, quantity: orderItem.quantity + quantity }
            : orderItem
        );
      } else {
        return [...prev, { menuItem: item, quantity }];
      }
    });
  };

  const updateQuantity = (itemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromOrder(itemId);
      return;
    }
    
    setCurrentOrder(prev =>
      prev.map(item =>
        item.menuItem.id === itemId ? { ...item, quantity } : item
      )
    );
  };

  const removeFromOrder = (itemId: string) => {
    setCurrentOrder(prev => prev.filter(item => item.menuItem.id !== itemId));
  };

  const clearOrder = () => {
    setCurrentOrder([]);
  };

  const getTotalPrice = () => {
    return currentOrder.reduce((total, item) => total + (item.menuItem.price * item.quantity), 0);
  };

  const submitOrder = async (customerCode: string, tableNumber: string, customerId?: string): Promise<string> => {
    try {
      // Validate customer and table info via backend
      const isValid = await apiJson(`/api/orders/validate?customerCode=${encodeURIComponent(customerCode)}&tableNumber=${encodeURIComponent(tableNumber)}`);
      if (!isValid) {
        throw new Error('Invalid customer code or table number');
      }

      // Prepare order payload
      const payload: any = {
        customerCode,
        tableNumber,
        items: currentOrder.map(item => ({
          menuItemId: item.menuItem.id,
          quantity: item.quantity,
          notes: item.notes || ''
        })),
        totalPrice: getTotalPrice(),
        status: 'pending',
        createdAt: new Date().toISOString()
      };
      if (customerId) {
        payload.customer = { customerId };
      }

      const res = await apiFetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error('Failed to submit order');
      const data = await res.json();
      clearOrder();
      return data.id || data.orderId || '';
    } catch (error) {
      console.error('Failed to submit order:', error);
      throw error;
    }
  };

  return (
    <OrderContext.Provider value={{
      currentOrder,
      orderItems,
      addToOrder,
      updateQuantity,
      removeFromOrder,
      clearOrder,
      getTotalPrice,
      submitOrder
    }}>
      {children}
    </OrderContext.Provider>
  );
}

export const useOrder = () => {
  const context = useContext(OrderContext);
  if (context === undefined) {
    throw new Error('useOrder must be used within an OrderProvider');
  }
  return context;
};