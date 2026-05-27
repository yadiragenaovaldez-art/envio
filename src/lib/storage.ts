import { Customer, Shipment } from '../types';

const generateUUID = (): string => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  // Robust RFC4122 version 4 compliant fallback UUID generator
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
};

const CUSTOMERS_KEY = 'enviomaster_customers';
const SHIPMENTS_KEY = 'enviomaster_shipments';
const SETTINGS_KEY = 'enviomaster_settings';

export interface Settings {
  ticketSize: '58mm' | '80mm' | '108mm' | '4x4' | '2x2' | '4x6' | '6x4' | '5x5';
  ticketOrientation: 'portrait' | 'landscape';
  logoUrl?: string;
  systemName: string;
}

// In-memory fallback if localStorage is blocked by iframe/cookies restriction
const memoryStore: Record<string, string> = {};

const safeGetItem = (key: string): string | null => {
  try {
    if (typeof localStorage !== 'undefined') {
      return localStorage.getItem(key);
    }
  } catch (e) {
    console.warn('localStorage is blocked or unavailable. Using memory fallback.', e);
  }
  return memoryStore[key] || null;
};

const safeSetItem = (key: string, value: string): void => {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(key, value);
      return;
    }
  } catch (e) {
    console.warn('localStorage is blocked or unavailable. Using memory fallback.', e);
  }
  memoryStore[key] = value;
};

const safeRemoveItem = (key: string): void => {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(key);
      return;
    }
  } catch (e) {
    console.warn('localStorage is blocked or unavailable. Using memory fallback.', e);
  }
  delete memoryStore[key];
};

export const storage = {
  getSettings: (): Settings => {
    try {
      const data = safeGetItem(SETTINGS_KEY);
      return data ? JSON.parse(data) : { 
        ticketSize: '108mm', 
        ticketOrientation: 'portrait',
        logoUrl: '',
        systemName: 'EnvioMaster'
      };
    } catch (e) {
      console.error('Error parsing settings:', e);
      return { 
        ticketSize: '108mm', 
        ticketOrientation: 'portrait',
        logoUrl: '',
        systemName: 'EnvioMaster'
      };
    }
  },

  saveSettings: (settings: Settings) => {
    try {
      safeSetItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch (e) {
      console.error('Error saving settings:', e);
    }
  },

  getCustomers: (): Customer[] => {
    try {
      const data = safeGetItem(CUSTOMERS_KEY);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.error('Error parsing customers:', e);
      return [];
    }
  },

  saveCustomer: (customer: Customer) => {
    try {
      const customers = storage.getCustomers();
      const index = customers.findIndex(c => c.phone === customer.phone);
      
      if (index >= 0) {
        customers[index] = { ...customer, lastUpdated: Date.now() };
      } else {
        customers.push({ ...customer, id: generateUUID(), lastUpdated: Date.now() });
      }
      
      safeSetItem(CUSTOMERS_KEY, JSON.stringify(customers));
    } catch (e) {
      console.error('Error saving customer:', e);
    }
  },

  deleteCustomer: (phone: string) => {
    try {
      const customers = storage.getCustomers();
      const filtered = customers.filter(c => c.phone !== phone);
      safeSetItem(CUSTOMERS_KEY, JSON.stringify(filtered));
    } catch (e) {
      console.error('Error deleting customer:', e);
    }
  },

  findCustomerByPhone: (phone: string): Customer | undefined => {
    const customers = storage.getCustomers();
    return customers.find(c => c.phone === phone);
  },

  getShipments: (): Shipment[] => {
    try {
      const data = safeGetItem(SHIPMENTS_KEY);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.error('Error parsing shipments:', e);
      return [];
    }
  },

  saveShipment: (shipment: Omit<Shipment, 'id' | 'date'>) => {
    try {
      const shipments = storage.getShipments();
      const newShipment: Shipment = {
        ...shipment,
        id: generateUUID(),
        date: Date.now(),
      };
      shipments.unshift(newShipment);
      safeSetItem(SHIPMENTS_KEY, JSON.stringify(shipments));
      return newShipment;
    } catch (e) {
      console.error('Error saving shipment:', e);
      // Return a pseudo shipment object so UI does not crash
      return {
        ...shipment,
        id: generateUUID(),
        date: Date.now()
      } as Shipment;
    }
  }
};
