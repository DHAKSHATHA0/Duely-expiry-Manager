export type ServiceCategory =
  | 'OTT'
  | 'Recharge'
  | 'Government Documents'
  | 'Insurance'
  | 'Finance'
  | 'Vehicle'
  | 'Utilities'
  | 'Software'
  | 'Education';

export type BillingCycle = 'Monthly' | 'Quarterly' | 'Half-Yearly' | 'Yearly' | 'One-Time';

export type ServiceStatus = 'Active' | 'Expiring Soon' | 'Expired';

export type ReminderInterval =
  | '1 Month Before'
  | '1 Week Before'
  | '3 Days Before'
  | '1 Day Before'
  | '1 Hour Before'
  | 'Custom';

export interface ServiceItem {
  id: string;
  name: string;
  category: ServiceCategory;
  provider?: string;
  planName?: string;
  price: number;
  currency: string;
  billingCycle: BillingCycle;
  renewalDate: string; // YYYY-MM-DD
  issueDate?: string;  // YYYY-MM-DD
  documentNumber?: string;
  documentType?: string;
  documentUrl?: string; // base64 or blob preview
  reminderEnabled: boolean;
  reminderInterval: ReminderInterval;
  reminderChannels: {
    push: boolean;
    email: boolean;
    sms?: boolean;
    whatsapp?: boolean;
  };
  notes?: string;
  createdAt: string;
  status: ServiceStatus;
}

export type NotificationType = 'reminder' | 'warning' | 'expired' | 'upcoming' | 'approval';

export interface AppNotification {
  id: string;
  serviceId?: string;
  title: string;
  message: string;
  type: NotificationType;
  date: string;
  isRead: boolean;
  isDismissed: boolean;
}

export interface ActivityLog {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  type: 'upload' | 'addition' | 'reminder' | 'update' | 'deletion';
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  addressLine?: string;
  pincode?: string;
  city?: string;
  state?: string;
  country?: string;
  address: string;
  language: string;
  theme: 'concierge' | 'dark';
  is2FAEnabled: boolean;
  notificationPreferences: {
    email: boolean;
    push: boolean;
    daysBefore: number;
  };
}

export interface OCRResult {
  text: string;
  documentType?: string;
  documentNumber?: string;
  expiryDate?: string;
  issueDate?: string;
  name?: string;
  confidence: number;
}
