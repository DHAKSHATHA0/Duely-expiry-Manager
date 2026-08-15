import { ServiceItem, AppNotification, ActivityLog, UserProfile } from '../types';

const STORAGE_KEYS = {
  USER: 'duely_current_user_v2',
  AUTH: 'duely_auth_session_v2'
};

const getUserStorageKey = (email: string | null, prefix: string) => {
  const safeEmail = (email || 'abishek07412_gmail_com').toLowerCase().replace(/[^a-z0-9]/g, '_');
  return `duely_${prefix}_${safeEmail}`;
};

const DEFAULT_DEMO_SERVICES: ServiceItem[] = [
  {
    id: 'svc_1',
    name: 'Aadhaar Card',
    category: 'Government Documents',
    provider: 'UIDAI',
    planName: 'UIDAI Certificate (15 Yrs Validity)',
    price: 0,
    currency: '₹',
    billingCycle: 'One-Time',
    renewalDate: '2030-03-11',
    issueDate: '2015-03-11',
    documentNumber: '9876 5432 1098',
    reminderEnabled: true,
    reminderInterval: '1 Month Before',
    reminderChannels: { push: true, email: true, sms: false, whatsapp: false },
    notes: 'Holder: Abishek Kumar',
    status: 'Active',
    createdAt: '2026-07-30'
  },
  {
    id: 'svc_2',
    name: 'Netflix Premium',
    category: 'OTT',
    provider: 'Netflix Inc',
    planName: '4K Ultra HD',
    price: 649,
    currency: '₹',
    billingCycle: 'Monthly',
    renewalDate: '2026-08-30',
    issueDate: '2026-07-30',
    documentNumber: '',
    reminderEnabled: true,
    reminderInterval: '3 Days Before',
    reminderChannels: { push: true, email: true, sms: false, whatsapp: false },
    notes: 'Family Sharing Account',
    status: 'Active',
    createdAt: '2026-07-30'
  },
  {
    id: 'svc_3',
    name: 'Indian Passport',
    category: 'Government Documents',
    provider: 'Ministry of External Affairs',
    planName: '36 Pages (10 Yrs Validity)',
    price: 0,
    currency: '₹',
    billingCycle: 'One-Time',
    renewalDate: '2032-05-11',
    issueDate: '2022-05-12',
    documentNumber: 'Z9876543',
    reminderEnabled: true,
    reminderInterval: '1 Month Before',
    reminderChannels: { push: true, email: true, sms: false, whatsapp: false },
    notes: 'Republic of India Passport',
    status: 'Active',
    createdAt: '2026-07-30'
  },
  {
    id: 'svc_4',
    name: 'Vehicle Insurance Policy',
    category: 'Insurance',
    provider: 'HDFC ERGO',
    planName: 'Comprehensive Cover',
    price: 3450,
    currency: '₹',
    billingCycle: 'Yearly',
    renewalDate: '2026-11-25',
    issueDate: '2025-11-26',
    documentNumber: 'POL-9988776655',
    reminderEnabled: true,
    reminderInterval: '1 Month Before',
    reminderChannels: { push: true, email: true, sms: false, whatsapp: false },
    notes: 'Comprehensive Car Cover',
    status: 'Active',
    createdAt: '2026-07-30'
  },
  {
    id: 'svc_5',
    name: 'Airtel Fiber Broadband',
    category: 'Utilities',
    provider: 'Airtel India',
    planName: '200 Mbps Unlimited',
    price: 999,
    currency: '₹',
    billingCycle: 'Monthly',
    renewalDate: '2026-08-15',
    issueDate: '2026-07-15',
    documentNumber: 'ACC-887766',
    reminderEnabled: true,
    reminderInterval: '3 Days Before',
    reminderChannels: { push: true, email: true, sms: false, whatsapp: false },
    notes: 'Home Broadband',
    status: 'Active',
    createdAt: '2026-07-30'
  }
];

export const storage = {
  getServices: (userEmail: string | null): ServiceItem[] => {
    try {
      const email = userEmail || 'abishek07412@gmail.com';
      const key = getUserStorageKey(email, 'services');
      const data = localStorage.getItem(key);

      if (data) return JSON.parse(data);

      // If abishek's account or first time demo, seed demo items
      if (!userEmail || email.toLowerCase().includes('abishek')) {
        localStorage.setItem(key, JSON.stringify(DEFAULT_DEMO_SERVICES));
        return DEFAULT_DEMO_SERVICES;
      }

      return [];
    } catch (e) {
      console.error('Error reading services from storage', e);
      return [];
    }
  },

  saveServices: (userEmail: string | null, services: ServiceItem[]): void => {
    try {
      const email = userEmail || 'abishek07412@gmail.com';
      const key = getUserStorageKey(email, 'services');
      localStorage.setItem(key, JSON.stringify(services));
    } catch (e) {
      console.error('Error saving services to storage', e);
    }
  },

  getNotifications: (userEmail: string | null): AppNotification[] => {
    try {
      const email = userEmail || 'abishek07412@gmail.com';
      const key = getUserStorageKey(email, 'notifications');
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      return [];
    }
  },

  saveNotifications: (userEmail: string | null, notifications: AppNotification[]): void => {
    try {
      const email = userEmail || 'abishek07412@gmail.com';
      const key = getUserStorageKey(email, 'notifications');
      localStorage.setItem(key, JSON.stringify(notifications));
    } catch (e) {
      console.error('Error saving notifications to storage', e);
    }
  },

  getActivities: (userEmail: string | null): ActivityLog[] => {
    try {
      const email = userEmail || 'abishek07412@gmail.com';
      const key = getUserStorageKey(email, 'activities');
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      return [];
    }
  },

  saveActivities: (userEmail: string | null, activities: ActivityLog[]): void => {
    try {
      const email = userEmail || 'abishek07412@gmail.com';
      const key = getUserStorageKey(email, 'activities');
      localStorage.setItem(key, JSON.stringify(activities));
    } catch (e) {
      console.error('Error saving activities to storage', e);
    }
  },

  getUser: (userEmail: string | null): UserProfile => {
    try {
      const email = userEmail || 'abishek07412@gmail.com';
      const key = getUserStorageKey(email, 'profile');
      const data = localStorage.getItem(key);
      if (data) return JSON.parse(data);

      return {
        id: `usr_${Date.now()}`,
        name: email.toLowerCase().includes('abishek') ? 'Abishek Kumar' : email.split('@')[0],
        email: email,
        phone: '+91 9876543210',
        addressLine: 'Indiranagar 100ft Road',
        pincode: '560001',
        city: 'Bengaluru',
        state: 'Karnataka',
        country: 'India',
        address: 'Indiranagar 100ft Road, Bengaluru, Karnataka, 560001, India',
        language: 'English (US)',
        theme: 'concierge',
        is2FAEnabled: true,
        notificationPreferences: {
          email: true,
          push: true,
          daysBefore: 7
        }
      };
    } catch (e) {
      return {
        id: `usr_${Date.now()}`,
        name: 'Abishek Kumar',
        email: 'abishek07412@gmail.com',
        phone: '+91 9876543210',
        addressLine: 'Indiranagar 100ft Road',
        pincode: '560001',
        city: 'Bengaluru',
        state: 'Karnataka',
        country: 'India',
        address: 'Indiranagar 100ft Road, Bengaluru, Karnataka, 560001, India',
        language: 'English (US)',
        theme: 'concierge',
        is2FAEnabled: true,
        notificationPreferences: { email: true, push: true, daysBefore: 7 }
      };
    }
  },

  saveUser: (userEmail: string | null, user: UserProfile): void => {
    try {
      const email = userEmail || 'abishek07412@gmail.com';
      const key = getUserStorageKey(email, 'profile');
      localStorage.setItem(key, JSON.stringify(user));
    } catch (e) {
      console.error('Error saving user profile to storage', e);
    }
  },

  getAuthSession: (): { isAuthenticated: boolean; userEmail: string | null } => {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.AUTH);
      return data ? JSON.parse(data) : { isAuthenticated: false, userEmail: null };
    } catch (e) {
      return { isAuthenticated: false, userEmail: null };
    }
  },

  saveAuthSession: (session: { isAuthenticated: boolean; userEmail: string | null }): void => {
    try {
      localStorage.setItem(STORAGE_KEYS.AUTH, JSON.stringify(session));
    } catch (e) {
      console.error('Error saving auth session', e);
    }
  },

  clearAllData: (userEmail: string | null): void => {
    const email = userEmail || 'abishek07412@gmail.com';
    localStorage.removeItem(getUserStorageKey(email, 'services'));
    localStorage.removeItem(getUserStorageKey(email, 'notifications'));
    localStorage.removeItem(getUserStorageKey(email, 'activities'));
    localStorage.removeItem(getUserStorageKey(email, 'profile'));
  }
};
