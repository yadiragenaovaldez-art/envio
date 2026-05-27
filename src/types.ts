export interface Customer {
  id: string;
  name: string;
  phone: string;
  address: string;
  shippingCompany: string;
  lastUpdated: number;
}

export interface Shipment {
  id: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  address: string;
  shippingCompany: string;
  date: number;
  status: 'pending' | 'shipped' | 'delivered';
  notes?: string;
}
