'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';

interface NetworkContextType {
  isOffline: boolean;
  justReconnected: boolean;
}

const NetworkContext = createContext<NetworkContextType>({
  isOffline: false,
  justReconnected: false,
});

export const useNetwork = () => useContext(NetworkContext);

export const NetworkProvider = ({ children }: { children: React.ReactNode }) => {
  const [isOffline, setIsOffline] = useState(false);
  const [justReconnected, setJustReconnected] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    setIsOffline(!navigator.onLine);

    const handleOffline = () => {
      setIsOffline(true);
      setJustReconnected(false);
    };

    const handleOnline = () => {
      setIsOffline(false);
      setJustReconnected(true);
      const timer = setTimeout(() => {
        setJustReconnected(false);
      }, 4000);
      return () => clearTimeout(timer);
    };

    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);

    return () => {
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', handleOnline);
    };
  }, []);

  return (
    <NetworkContext.Provider value={{ isOffline, justReconnected }}>
      {children}
    </NetworkContext.Provider>
  );
};
