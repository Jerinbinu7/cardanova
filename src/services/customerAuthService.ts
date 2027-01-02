import { supabase } from '../lib/supabase';
import type { CustomerShippingDetails, DomesticOrderItem } from '../types/domestic';

export interface CustomerOrderSummary {
  id: string;
  order_number: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string | null;
  shipping_address: string;
  city: string;
  state: string;
  pincode: string;
  items: DomesticOrderItem[];
  total_amount_inr: number;
  shipping_fee_inr: number;
  final_amount_inr: number;
  payment_method: string;
  payment_status: string;
  order_status: string;
  upi_reference_utr: string | null;
  courier_tracking_number: string | null;
  created_at: string;
}

const SHIPPING_STORAGE_PREFIX = 'cardanova_customer_shipping_';

export const customerAuthService = {
  /**
   * Sends a passwordless 6-digit verification code (OTP) to the customer's email.
   */
  async sendEmailOtp(email: string): Promise<{ success: boolean; error?: string }> {
    const cleanEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return { success: false, error: 'Please enter a valid email address.' };
    }

    const { error } = await supabase.auth.signInWithOtp({
      email: cleanEmail,
      options: {
        shouldCreateUser: true,
        emailRedirectTo: window.location.origin,
      },
    });

    if (error) {
      return { success: false, error: error.message };
    }
    return { success: true };
  },

  /**
   * Verifies the 6-digit code sent to the customer's email and signs them in.
   */
  async verifyEmailOtp(
    email: string,
    token: string
  ): Promise<{ success: boolean; error?: string }> {
    const cleanEmail = email.trim().toLowerCase();
    const cleanToken = token.trim().replace(/\D/g, '');
    if (cleanToken.length < 6) {
      return { success: false, error: 'Please enter the verification code from your email.' };
    }

    const { error } = await supabase.auth.verifyOtp({
      email: cleanEmail,
      token: cleanToken,
      type: 'email',
    });

    if (error) {
      return { success: false, error: error.message };
    }
    return { success: true };
  },

  /**
   * Signs the customer out.
   */
  async signOut(): Promise<void> {
    await supabase.auth.signOut();
  },

  /**
   * Reads saved shipping details for a signed-in customer from localStorage
   * and falls back to Supabase user_metadata.
   */
  getSavedShipping(userId: string, userEmail?: string, metadata?: Record<string, any>): CustomerShippingDetails | null {
    try {
      const raw = localStorage.getItem(`${SHIPPING_STORAGE_PREFIX}${userId}`);
      if (raw) {
        const parsed = JSON.parse(raw) as CustomerShippingDetails;
        return { ...parsed, email: parsed.email || userEmail || '' };
      }
    } catch {
      // ignore storage errors
    }

    if (metadata?.shipping_details) {
      return {
        ...metadata.shipping_details,
        email: metadata.shipping_details.email || userEmail || '',
      };
    }

    if (userEmail) {
      return {
        fullName: '',
        phone: '',
        email: userEmail,
        addressLine: '',
        city: '',
        state: 'Kerala',
        pincode: '',
        notes: '',
      };
    }

    return null;
  },

  /**
   * Saves shipping details both locally and to Supabase user_metadata so
   * checkout auto-fills across devices.
   */
  async saveShipping(
    userId: string,
    shipping: CustomerShippingDetails
  ): Promise<{ success: boolean; error?: string }> {
    const clean: CustomerShippingDetails = {
      fullName: shipping.fullName.trim(),
      phone: shipping.phone.trim(),
      email: shipping.email?.trim() || '',
      addressLine: shipping.addressLine.trim(),
      city: shipping.city.trim(),
      state: shipping.state,
      pincode: shipping.pincode.trim(),
      notes: '',
    };

    try {
      localStorage.setItem(`${SHIPPING_STORAGE_PREFIX}${userId}`, JSON.stringify(clean));
    } catch {
      // ignore storage errors
    }

    const { error } = await supabase.auth.updateUser({
      data: { shipping_details: clean },
    });

    if (error) {
      return { success: false, error: error.message };
    }
    return { success: true };
  },

  /**
   * Fetches the signed-in customer's domestic orders matched by email.
   */
  async getCustomerOrders(email: string): Promise<CustomerOrderSummary[]> {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) return [];

    const { data, error } = await supabase
      .from('domestic_orders')
      .select('*')
      .ilike('customer_email', cleanEmail)
      .order('created_at', { ascending: false })
      .limit(30);

    if (error) {
      console.warn('[customerAuthService] Failed to load orders:', error.message);
      return [];
    }
    return (data ?? []) as CustomerOrderSummary[];
  },

  /**
   * Cancels a customer's domestic order if it was placed within the last 10 hours
   * and has not been dispatched yet.
   */
  async cancelOrder(
    orderId: string,
    email: string,
    createdAt?: string
  ): Promise<{ success: boolean; error?: string }> {
    const cleanEmail = email.trim().toLowerCase();
    if (!orderId || !cleanEmail) {
      return { success: false, error: 'Missing order or account details.' };
    }

    if (createdAt) {
      const elapsedMs = Date.now() - new Date(createdAt).getTime();
      const tenHoursMs = 10 * 60 * 60 * 1000;
      if (elapsedMs > tenHoursMs) {
        return {
          success: false,
          error: 'Orders can only be cancelled within 10 hours of placing the order.',
        };
      }
    }

    const { error } = await supabase
      .from('domestic_orders')
      .update({ order_status: 'cancelled' })
      .eq('id', orderId)
      .ilike('customer_email', cleanEmail)
      .in('order_status', ['received', 'confirmed']);

    if (error) {
      return { success: false, error: error.message };
    }
    return { success: true };
  },
};
