export interface Plan {
  id: string;
  name: string;
  price: number;
  currency: string;
  billing: string;
  features: string[];
  recommended?: boolean;
}

export interface PaymentRecord {
  id: string;
  planId: string;
  planName: string;
  amount: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  status: 'SUCCESS' | 'FAILED' | 'PENDING';
  method: string;
  date: string;
  paymentId: string;
  gatewayType: 'LIVE_RAZORPAY' | 'SIMULATION';
}

export interface CustomerInfo {
  name: string;
  email: string;
  phone: string;
  razorpayKey: string;
  isSimulated: boolean;
}
