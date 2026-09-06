import { ServiceItem, AppNotification, UserProfile, OCRResult } from '../types';
import { DashboardIntelligenceResponse } from '../types/intelligence';

const API_BASE_URL = 'http://localhost:8000/api';

const getAuthHeaders = (includeJson = true) => {
  const token = localStorage.getItem('duely_auth_token');
  const headers: Record<string, string> = {};
  if (includeJson) headers['Content-Type'] = 'application/json';
  if (token) headers['Authorization'] = `Bearer ${token}`;
  return headers;
};

export interface NavigationSearchResultItem {
  title: string;
  entity_type: 'page' | 'category' | 'service' | 'document' | 'setting' | 'action';
  route: string;
  icon: string;
  entity_id?: string;
  category_name?: string;
  confidence: number;
  reason: string;
  action?: string;
  service_data?: any;
}

export interface NavigationSearchResponse {
  query: string;
  intent: string;
  auto_navigate: boolean;
  primary_target?: NavigationSearchResultItem | null;
  results: NavigationSearchResultItem[];
  total_matches: number;
  agent_version: string;
}

export interface AgentSearchResultItem {
  service_id: string;
  name: string;
  category: string;
  provider?: string;
  plan_name?: string;
  price: number;
  currency: string;
  renewal_date: string;
  document_number?: string;
  days_remaining: number;
  status: string;
  match_score: number;
  match_reason: string;
  suggested_action: string;
}

export interface AgentSearchResponse {
  query: string;
  intent: string;
  summary: string;
  results: AgentSearchResultItem[];
  total_matches: number;
  agent_version: string;
}

export const api = {
  login: async (email: string, password: string) => {
    try {
      const res = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        const message = data?.detail || data?.message || res.statusText || 'Unable to sign in';
        return { error: message };
      }
      localStorage.setItem('duely_auth_token', data.token);
      return data;
    } catch (e) {
      return { error: 'Unable to connect to the authentication server.' };
    }
  },

  register: async (payload: { name: string; email: string; password: string; phone?: string; address_line?: string; pincode?: string; city?: string; state?: string; country?: string }) => {
    try {
      const res = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) return null;
      const data = await res.json();
      localStorage.setItem('duely_auth_token', data.token);
      return data;
    } catch (e) {
      return null;
    }
  },

  me: async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/auth/me`, { headers: getAuthHeaders(false) });
      if (!res.ok) return null;
      return await res.json();
    } catch (e) {
      return null;
    }
  },

  startGoogleAuth: async (mode: 'login' | 'signup' = 'login') => {
    try {
      const res = await fetch(`${API_BASE_URL}/auth/google/login?mode=${encodeURIComponent(mode)}`);
      if (!res.ok) return null;
      const data = await res.json();
      return data.auth_url as string | null;
    } catch (e) {
      return null;
    }
  },

  logout: async () => {
    localStorage.removeItem('duely_auth_token');
    try {
      await fetch(`${API_BASE_URL}/auth/logout`, { method: 'POST', headers: getAuthHeaders(false) });
    } catch (e) {
      // ignore
    }
  },

  // Navigation Search Agent API Endpoint (Spotlight / Raycast Style)
  executeNavigationSearchAgent: async (query: string, userId: string): Promise<NavigationSearchResponse | null> => {
    if (!userId) return null;
    try {
      const res = await fetch(`${API_BASE_URL}/agent/search-navigation`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ query })
      });
      if (res.status === 401 || !res.ok) return null;
      return await res.json();
    } catch (e) {
      console.warn('Navigation Search Agent API unreachable:', e);
      return null;
    }
  },

  // Legacy Search Agent API Endpoint
  executeSearchAgent: async (query: string, userId: string): Promise<AgentSearchResponse | null> => {
    if (!userId || !query.trim()) return null;
    try {
      const res = await fetch(`${API_BASE_URL}/agent/search?query=${encodeURIComponent(query)}`, {
        headers: getAuthHeaders(false)
      });
      if (res.status === 401 || !res.ok) return null;
      return await res.json();
    } catch (e) {
      console.warn('Search Agent API unreachable:', e);
      return null;
    }
  },

  // Level 1 Multi-Agent Dashboard Intelligence API
  fetchDashboardIntelligence: async (userId: string): Promise<DashboardIntelligenceResponse | null> => {
    if (!userId) {
      console.warn('Authentication required: Cannot fetch intelligence without authenticated userId.');
      return null;
    }
    try {
      const res = await fetch(`${API_BASE_URL}/dashboard/intelligence`, {
        headers: getAuthHeaders(false)
      });
      if (res.status === 401) {
        console.warn('HTTP 401 Unauthorized: Session invalid or user unauthenticated.');
        return null;
      }
      if (!res.ok) throw new Error(`API HTTP Error ${res.status}`);
      return await res.json();
    } catch (e) {
      console.warn('FastAPI Intelligence endpoint unreachable:', e);
      return null;
    }
  },

  refreshDashboardIntelligence: async (userId: string): Promise<DashboardIntelligenceResponse | null> => {
    if (!userId) {
      console.warn('Authentication required: Cannot refresh intelligence without authenticated userId.');
      return null;
    }
    try {
      const res = await fetch(`${API_BASE_URL}/dashboard/intelligence/refresh`, {
        method: 'POST',
        headers: getAuthHeaders(false)
      });
      if (res.status === 401) {
        console.warn('HTTP 401 Unauthorized: Session invalid or user unauthenticated.');
        return null;
      }
      if (!res.ok) throw new Error(`API HTTP Error ${res.status}`);
      return await res.json();
    } catch (e) {
      console.warn('FastAPI Refresh endpoint unreachable:', e);
      return null;
    }
  },

  // Services API
  fetchServices: async (userId: string): Promise<ServiceItem[]> => {
    if (!userId) return [];
    try {
      const res = await fetch(`${API_BASE_URL}/services`, {
        headers: getAuthHeaders(false)
      });
      if (res.status === 401 || !res.ok) return [];
      const data = await res.json();
      return data.map((s: any) => ({
        id: s.id,
        name: s.name,
        category: s.category,
        provider: s.provider,
        planName: s.plan_name,
        price: s.price,
        currency: s.currency || '₹',
        billingCycle: s.billing_cycle,
        renewalDate: s.renewal_date,
        issueDate: s.issue_date,
        documentNumber: s.document_number,
        reminderEnabled: s.reminder_enabled,
        reminderInterval: s.reminder_interval,
        notes: s.notes,
        status: s.status,
        createdAt: s.created_at || new Date().toISOString()
      }));
    } catch (e) {
      return [];
    }
  },

  createService: async (service: Partial<ServiceItem> & { user_id: string }): Promise<ServiceItem | null> => {
    if (!service.user_id) {
      console.warn('Authentication required: Cannot create service without user_id.');
      return null;
    }
    try {
      const res = await fetch(`${API_BASE_URL}/services`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          user_id: service.user_id,
          name: service.name,
          category: service.category,
          provider: service.provider,
          plan_name: service.planName,
          price: service.price || 0,
          currency: service.currency || '₹',
          billing_cycle: service.billingCycle || 'Monthly',
          renewal_date: service.renewalDate,
          issue_date: service.issueDate,
          document_number: service.documentNumber,
          reminder_enabled: service.reminderEnabled ?? true,
          reminder_interval: service.reminderInterval || '1 Month Before',
          notes: service.notes
        })
      });
      if (!res.ok) return null;
      return await res.json();
    } catch (e) {
      return null;
    }
  },

  deleteService: async (id: string): Promise<boolean> => {
    try {
      const res = await fetch(`${API_BASE_URL}/services/${id}`, { method: 'DELETE', headers: getAuthHeaders(false) });
      return res.ok;
    } catch (e) {
      return false;
    }
  },

  // Document OCR Server Endpoint
  scanDocumentOCR: async (file: File): Promise<OCRResult | null> => {
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch(`${API_BASE_URL}/ocr/scan`, {
        method: 'POST',
        headers: getAuthHeaders(false),
        body: formData
      });
      if (!res.ok) return null;
      const data = await res.json();
      return {
        text: data.text,
        documentType: data.document_type,
        documentNumber: data.document_number,
        expiryDate: data.expiry_date,
        issueDate: data.issue_date,
        name: data.holder_name,
        confidence: data.confidence || 0.9
      };
    } catch (e) {
      return null;
    }
  },

  // AI Assistant Concierge API Endpoints
  sendAIChatMessage: async (query: string): Promise<{ answer: string; type: string; data?: any } | null> => {
    try {
      const res = await fetch(`${API_BASE_URL}/ai/chat`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ query })
      });
      if (!res.ok) return null;
      return await res.json();
    } catch (e) {
      return null;
    }
  },

  sendAIChatImage: async (file: File, prompt?: string): Promise<{ answer: string; document_metadata?: any } | null> => {
    try {
      const formData = new FormData();
      formData.append('file', file);
      if (prompt) formData.append('prompt', prompt);
      const res = await fetch(`${API_BASE_URL}/ai/chat-with-image`, {
        method: 'POST',
        headers: getAuthHeaders(false),
        body: formData
      });
      if (!res.ok) return null;
      return await res.json();
    } catch (e) {
      return null;
    }
  }
};

