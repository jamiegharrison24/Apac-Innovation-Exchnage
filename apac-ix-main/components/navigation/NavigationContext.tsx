/**
 * NavigationContext
 *
 * Context provider for sharing navigation state across components.
 * Manages active item tracking and mobile menu state.
 */

'use client';

import React, { createContext, useContext, useState, ReactNode } from 'react';
import { usePathname } from 'next/navigation';

interface NavigationContextType {
  activeItem: string;
  setActiveItem: (item: string) => void;
  isMobileMenuOpen: boolean;
  setIsMobileMenuOpen: (isOpen: boolean) => void;
  isAuthenticated: boolean;
  setIsAuthenticated: (isAuthenticated: boolean) => void;
  userRole?: string;
  setUserRole: (userRole?: string) => void;
}

const NavigationContext = createContext<NavigationContextType | undefined>(
  undefined,
);

interface NavigationProviderProps {
  children: ReactNode;
  initialIsAuthenticated?: boolean;
  initialUserRole?: string;
}

export function NavigationProvider({
  children,
  initialIsAuthenticated = false,
  initialUserRole,
}: NavigationProviderProps) {
  const pathname = usePathname();
  const [activeItem, setActiveItem] = useState<string>(pathname);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(
    initialIsAuthenticated,
  );
  const [userRole, setUserRole] = useState<string | undefined>(initialUserRole);

  // Update active item when pathname changes
  React.useEffect(() => {
    setActiveItem(pathname);
  }, [pathname]);

  const value = {
    activeItem,
    setActiveItem,
    isMobileMenuOpen,
    setIsMobileMenuOpen,
    isAuthenticated,
    setIsAuthenticated,
    userRole,
    setUserRole,
  };

  return (
    <NavigationContext.Provider value={value}>
      {children}
    </NavigationContext.Provider>
  );
}

export function useNavigation() {
  const context = useContext(NavigationContext);
  if (context === undefined) {
    throw new Error('useNavigation must be used within a NavigationProvider');
  }
  return context;
}
