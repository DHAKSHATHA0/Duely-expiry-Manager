import React, { createContext, useContext, useState, useEffect } from 'react';
import { ServiceItem, AppNotification, ActivityLog, UserProfile, ServiceCategory } from '../types';
import { storage } from '../utils/storage';
import { checkAndGenerateNotifications, determineServiceStatus } from '../utils/reminderEngine';
import { api } from '../services/api';

export type ActiveTab = 'dashboard' | 'services' | 'notifications' | 'ai' | 'analytics' | 'settings' | 'admin';

interface AppContextType {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  
  // Auth state
  isAuthenticated: boolean;
  user: UserProfile;
  login: (email: string, password?: string) => Promise<{ success: boolean; error?: string }>;
  loginWithGoogle: (mode?: 'login' | 'signup') => Promise<boolean>;
  register: (
    name: string,
    email: string,
    password?: string,
    phone?: string,
    addressLine?: string,
    pincode?: string,
    city?: string,
    state?: string,
    country?: string
  ) => Promise<boolean>;
  logout: () => void;
  updateUser: (updated: Partial<UserProfile>) => void;

  // Services
  services: ServiceItem[];
  addService: (service: Omit<ServiceItem, 'id' | 'createdAt' | 'status'>) => void;
  updateService: (id: string, updated: Partial<ServiceItem>) => void;
  deleteService: (id: string) => void;
  selectedCategory: ServiceCategory | 'All';
  setSelectedCategory: (cat: ServiceCategory | 'All') => void;
  selectedService: ServiceItem | null;
  setSelectedService: (svc: ServiceItem | null) => void;

  // Notifications
  notifications: AppNotification[];
  unreadCount: number;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  dismissNotification: (id: string) => void;

  // Activities
  activities: ActivityLog[];
  addActivity: (title: string, description: string, type: ActivityLog['type']) => void;

  // Search & Filter
  searchTerm: string;
  setSearchTerm: (term: string) => void;

  // Actions
  isAddWizardOpen: boolean;
  setIsAddWizardOpen: (open: boolean) => void;
  clearAllUserData: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const mapBackendUserToProfile = (userData: any): UserProfile => ({
  id: userData.id,
  name: userData.name,
  email: userData.email,
  phone: userData.phone || '',
  addressLine: userData.address_line,
  pincode: userData.pincode,
  city: userData.city,
  state: userData.state,
  country: userData.country || 'India',
  address: [userData.address_line, userData.city, userData.state, userData.pincode, userData.country].filter(Boolean).join(', '),
  language: 'English (US)',
  theme: userData.theme === 'dark' ? 'dark' : 'concierge',
  is2FAEnabled: userData.is_2fa_enabled,
  notificationPreferences: { email: true, push: true, daysBefore: 7 }
});

const loadStoredUserData = (email: string | null) => {
  const savedServices = storage.getServices(email).map(s => ({
    ...s,
    status: determineServiceStatus(s.renewalDate)
  }));

  return {
    services: savedServices,
    notifications: storage.getNotifications(email),
    activities: storage.getActivities(email),
  };
};

const clearTransientAuthState = () => {
  localStorage.removeItem('duely_auth_token');
  storage.saveAuthSession({ isAuthenticated: false, userEmail: null });
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  
  // Auth Session State: the database is the source of truth, not localStorage.
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [currentEmail, setCurrentEmail] = useState<string | null>(null);

  // Per-User State
  const [user, setUser] = useState<UserProfile>(() => storage.getUser(currentEmail));
  const [services, setServices] = useState<ServiceItem[]>(() => {
    const loaded = storage.getServices(currentEmail);
    return loaded.map(s => ({
      ...s,
      status: determineServiceStatus(s.renewalDate)
    }));
  });
  const [notifications, setNotifications] = useState<AppNotification[]>(() => storage.getNotifications(currentEmail));
  const [activities, setActivities] = useState<ActivityLog[]>(() => storage.getActivities(currentEmail));
  
  const [selectedCategory, setSelectedCategory] = useState<ServiceCategory | 'All'>('All');
  const [selectedService, setSelectedService] = useState<ServiceItem | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [isAddWizardOpen, setIsAddWizardOpen] = useState<boolean>(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get('token');
    const authError = params.get('auth_error');

    if (authError) {
      clearTransientAuthState();
      window.alert(authError);
      const nextUrl = `${window.location.pathname}${window.location.hash}`;
      window.history.replaceState({}, '', nextUrl);
      return;
    }

    const persistedToken = localStorage.getItem('duely_auth_token');
    const activeToken = token || persistedToken;

    if (!activeToken) {
      clearTransientAuthState();
      return;
    }

    if (token) {
      localStorage.setItem('duely_auth_token', token);
    }

    api.me().then((backendUser) => {
      if (!backendUser) {
        clearTransientAuthState();
        setIsAuthenticated(false);
        setCurrentEmail(null);
        setUser({
          id: '',
          name: '',
          email: '',
          phone: '',
          addressLine: '',
          pincode: '',
          city: '',
          state: '',
          country: 'India',
          address: '',
          language: 'English (US)',
          theme: 'concierge',
          is2FAEnabled: false,
          notificationPreferences: { email: false, push: false, daysBefore: 7 }
        });
        setServices([]);
        setNotifications([]);
        setActivities([]);
        return;
      }

      const profile = mapBackendUserToProfile(backendUser);
      const stored = loadStoredUserData(backendUser.email);
      setCurrentEmail(backendUser.email);
      setIsAuthenticated(true);
      setUser(profile);
      setServices(stored.services);
      setNotifications(stored.notifications);
      setActivities(stored.activities);
      storage.saveUser(backendUser.email, profile);
      storage.saveAuthSession({ isAuthenticated: true, userEmail: backendUser.email });

      const nextUrl = `${window.location.pathname}${window.location.hash}`;
      window.history.replaceState({}, '', nextUrl);
    });
  }, []);

  // Sync to Backend Database & User Storage
  useEffect(() => {
    const userIdentifier = currentEmail || user.email || user.id || 'usr_ab12';
    if (userIdentifier) {
      storage.saveServices(userIdentifier, services);

      // Backend Database Sync
      services.forEach(svc => {
        api.createService({
          ...svc,
          user_id: userIdentifier
        });
      });

      const updatedNotifications = checkAndGenerateNotifications(services, notifications);
      if (updatedNotifications.length !== notifications.length) {
        setNotifications(updatedNotifications);
        storage.saveNotifications(userIdentifier, updatedNotifications);
      }
    }
  }, [services, currentEmail]);

  useEffect(() => {
    if (currentEmail) {
      storage.saveNotifications(currentEmail, notifications);
    }
  }, [notifications, currentEmail]);

  useEffect(() => {
    if (currentEmail) {
      storage.saveActivities(currentEmail, activities);
    }
  }, [activities, currentEmail]);

  useEffect(() => {
    if (currentEmail) {
      storage.saveUser(currentEmail, user);
    }
  }, [user, currentEmail]);

  const addActivity = (title: string, description: string, type: ActivityLog['type']) => {
    const newAct: ActivityLog = {
      id: `act_${Date.now()}`,
      title,
      description,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ', Today',
      type
    };
    const updated = [newAct, ...activities].slice(0, 50);
    setActivities(updated);
  };

  const addService = (newSvcData: Omit<ServiceItem, 'id' | 'createdAt' | 'status'>) => {
    const status = determineServiceStatus(newSvcData.renewalDate);
    const newSvc: ServiceItem = {
      ...newSvcData,
      id: `svc_${Date.now()}`,
      createdAt: new Date().toISOString().split('T')[0],
      status
    };

    const updated = [newSvc, ...services];
    setServices(updated);

    const userIdentifier = currentEmail || user.email || user.id || 'usr_ab12';
    api.createService({
      ...newSvcData,
      user_id: userIdentifier
    }).then(() => {
      api.refreshDashboardIntelligence(userIdentifier);
    });

    addActivity(
      `Added ${newSvc.name}`,
      `New ${newSvc.category} item added with renewal on ${newSvc.renewalDate}`,
      'addition'
    );
  };

  const updateService = (id: string, updatedFields: Partial<ServiceItem>) => {
    const updated = services.map(s => {
      if (s.id === id) {
        const merged = { ...s, ...updatedFields };
        if (updatedFields.renewalDate) {
          merged.status = determineServiceStatus(updatedFields.renewalDate);
        }
        return merged;
      }
      return s;
    });

    setServices(updated);
    addActivity('Service Updated', `Updated details for item`, 'update');
  };

  const deleteService = (id: string) => {
    const target = services.find(s => s.id === id);
    setServices(services.filter(s => s.id !== id));
    if (target) {
      api.deleteService(id).then(() => {
        const userIdentifier = currentEmail || user.email || user.id || 'usr_ab12';
        api.refreshDashboardIntelligence(userIdentifier);
      });
      addActivity(`Removed ${target.name}`, `Service removed from tracking`, 'deletion');
    }
  };

  const markAsRead = (id: string) => {
    setNotifications(notifications.map(n => n.id === id ? { ...n, isRead: true } : n));
  };

  const markAllAsRead = () => {
    setNotifications(notifications.map(n => ({ ...n, isRead: true })));
  };

  const dismissNotification = (id: string) => {
    setNotifications(notifications.map(n => n.id === id ? { ...n, isDismissed: true } : n));
  };

  const login = async (email: string, password?: string) => {
    const result = await api.login(email, password || '');
    if (result?.user) {
      const backendUser: UserProfile = mapBackendUserToProfile(result.user);
      const stored = loadStoredUserData(result.user.email);
      setCurrentEmail(result.user.email);
      setIsAuthenticated(true);
      setUser(backendUser);
      setServices(stored.services);
      setNotifications(stored.notifications);
      setActivities(stored.activities);
      storage.saveUser(result.user.email, backendUser);
      storage.saveAuthSession({ isAuthenticated: true, userEmail: result.user.email });
      return { success: true };
    }

    clearTransientAuthState();
    setCurrentEmail(null);
    setIsAuthenticated(false);
    return { success: false, error: result?.error || 'Unable to sign in with the provided credentials.' };
  };

  const loginWithGoogle = async (mode: 'login' | 'signup' = 'login') => {
    const authUrl = await api.startGoogleAuth(mode);
    if (!authUrl) {
      return false;
    }
    window.location.assign(authUrl);
    return true;
  };

  const register = async (
    name: string,
    email: string,
    password?: string,
    phone?: string,
    addressLine?: string,
    pincode?: string,
    city?: string,
    state?: string,
    country?: string
  ) => {
    const result = await api.register({
      name,
      email,
      password: password || 'default-password',
      phone,
      address_line: addressLine,
      pincode,
      city,
      state,
      country
    });

    if (result?.user) {
      const backendUser: UserProfile = mapBackendUserToProfile(result.user);
      const stored = loadStoredUserData(result.user.email);
      setCurrentEmail(result.user.email);
      setIsAuthenticated(true);
      setUser(backendUser);
      setServices(stored.services);
      setNotifications(stored.notifications);
      setActivities(stored.activities);
      storage.saveUser(result.user.email, backendUser);
      storage.saveAuthSession({ isAuthenticated: true, userEmail: result.user.email });
      return true;
    }

    clearTransientAuthState();
    setCurrentEmail(null);
    setIsAuthenticated(false);
    setUser({
      id: '',
      name: '',
      email: '',
      phone: '',
      addressLine: '',
      pincode: '',
      city: '',
      state: '',
      country: 'India',
      address: '',
      language: 'English (US)',
      theme: 'concierge',
      is2FAEnabled: false,
      notificationPreferences: { email: false, push: false, daysBefore: 7 }
    });
    setServices([]);
    setNotifications([]);
    setActivities([]);
    return false;
  };

  const logout = async () => {
    clearTransientAuthState();
    setIsAuthenticated(false);
    setCurrentEmail(null);
    setUser({
      id: '',
      name: '',
      email: '',
      phone: '',
      addressLine: '',
      pincode: '',
      city: '',
      state: '',
      country: 'India',
      address: '',
      language: 'English (US)',
      theme: 'concierge',
      is2FAEnabled: false,
      notificationPreferences: { email: false, push: false, daysBefore: 7 }
    });

    api.logout().catch(() => {
      // ignore backend logout failures; frontend sign-out should still work
    });

    window.location.href = window.location.pathname;
  };

  const updateUser = (updated: Partial<UserProfile>) => {
    const updatedUser = { ...user, ...updated };
    setUser(updatedUser);
    if (currentEmail) {
      storage.saveUser(currentEmail, updatedUser);
    }
  };

  const clearAllUserData = () => {
    if (currentEmail) {
      storage.clearAllData(currentEmail);
      setServices([]);
      setNotifications([]);
      setActivities([]);
    }
  };

  const unreadCount = notifications.filter(n => !n.isRead && !n.isDismissed).length;

  return (
    <AppContext.Provider
      value={{
        activeTab,
        setActiveTab,
        isAuthenticated,
        user,
        login,
        loginWithGoogle,
        register,
        logout,
        updateUser,
        services,
        addService,
        updateService,
        deleteService,
        selectedCategory,
        setSelectedCategory,
        selectedService,
        setSelectedService,
        notifications,
        unreadCount,
        markAsRead,
        markAllAsRead,
        dismissNotification,
        activities,
        addActivity,
        searchTerm,
        setSearchTerm,
        isAddWizardOpen,
        setIsAddWizardOpen,
        clearAllUserData
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
