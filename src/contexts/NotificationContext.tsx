import { createContext, useContext, useState, ReactNode } from 'react';
import Toast from '../components/Toast';

type Notification = { id: number; message: string; type?: 'error' | 'success' };

const NotificationContext = createContext<{
  push: (message: string, type?: 'error' | 'success') => void;
} | null>(null);

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [list, setList] = useState<Notification[]>([]);
  const push = (message: string, type: 'error' | 'success' = 'error') => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setList(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setList(prev => prev.filter(n => n.id !== id));
    }, 4000);
  };

  return (
    <NotificationContext.Provider value={{ push }}>
      {children}
      <div>
        {list.map(n => (
          <Toast key={n.id} message={n.message} type={n.type} onClose={() => { /* handled by timeout */ }} />
        ))}
      </div>
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error('useNotifications must be used within NotificationProvider');
  return ctx;
}

export default NotificationContext;
