import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Package,
  MapPin,
  LogOut,
  Loader2,
  Check,
  Truck,
  Clock,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import type { User } from '@supabase/supabase-js';
import {
  customerAuthService,
  CustomerOrderSummary,
} from '../services/customerAuthService';
import type { CustomerShippingDetails } from '../types/domestic';

interface AccountDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  user: User | null;
  onSignedOut?: () => void;
}

const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa',
  'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala',
  'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland',
  'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana',
  'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal', 'Delhi', 'Chandigarh',
];

const STATUS_STYLE: Record<string, { label: string; cls: string; icon: React.ReactNode }> = {
  received: {
    label: 'Received',
    cls: 'bg-amber-50 text-amber-800 border-amber-200',
    icon: <Clock className="w-3 h-3" />,
  },
  confirmed: {
    label: 'Confirmed',
    cls: 'bg-blue-50 text-blue-800 border-blue-200',
    icon: <CheckCircle2 className="w-3 h-3" />,
  },
  dispatched: {
    label: 'Dispatched',
    cls: 'bg-purple-50 text-purple-800 border-purple-200',
    icon: <Truck className="w-3 h-3" />,
  },
  delivered: {
    label: 'Delivered',
    cls: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    icon: <Check className="w-3 h-3" />,
  },
  cancelled: {
    label: 'Cancelled',
    cls: 'bg-red-50 text-red-700 border-red-200',
    icon: <XCircle className="w-3 h-3" />,
  },
};

export default function AccountDrawer({
  isOpen,
  onClose,
  user,
  onSignedOut,
}: AccountDrawerProps) {
  const [tab, setTab] = useState<'orders' | 'address'>('orders');
  const [orders, setOrders] = useState<CustomerOrderSummary[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [cancelError, setCancelError] = useState<string | null>(null);
  const [savingAddress, setSavingAddress] = useState(false);
  const [addressSaved, setAddressSaved] = useState(false);

  const [shipping, setShipping] = useState<CustomerShippingDetails>({
    fullName: '',
    phone: '',
    email: user?.email || '',
    addressLine: '',
    city: '',
    state: 'Kerala',
    pincode: '',
    notes: '',
  });

  useEffect(() => {
    if (!isOpen || !user) return;

    const saved = customerAuthService.getSavedShipping(
      user.id,
      user.email,
      user.user_metadata
    );
    if (saved) setShipping(saved);

    if (user.email) {
      setLoadingOrders(true);
      customerAuthService
        .getCustomerOrders(user.email)
        .then((list) => setOrders(list))
        .finally(() => setLoadingOrders(false));
    }
  }, [isOpen, user]);

  const handleSaveAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSavingAddress(true);
    setAddressSaved(false);
    try {
      const res = await customerAuthService.saveShipping(user.id, {
        ...shipping,
        email: user.email || shipping.email,
      });
      if (res.success) {
        setAddressSaved(true);
        setTimeout(() => setAddressSaved(false), 2500);
      }
    } finally {
      setSavingAddress(false);
    }
  };

  const handleSignOut = async () => {
    await customerAuthService.signOut();
    onSignedOut?.();
    onClose();
  };

  const handleCancelOrder = async (orderId: string, createdAt: string) => {
    if (!user?.email) return;
    setCancellingId(orderId);
    setCancelError(null);
    try {
      const res = await customerAuthService.cancelOrder(orderId, user.email, createdAt);
      if (res.success) {
        setOrders((prev) =>
          prev.map((o) => (o.id === orderId ? { ...o, order_status: 'cancelled' } : o))
        );
        setConfirmCancelId(null);
      } else {
        setCancelError(res.error || 'Could not cancel this order. Please contact support.');
      }
    } finally {
      setCancellingId(null);
    }
  };

  if (!user) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[940] flex justify-end">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#071309]/70 backdrop-blur-xs"
          />

          {/* Drawer */}
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="My Account"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            className="relative w-full max-w-md h-full bg-[#FAF8F5] text-[#112D15] shadow-2xl flex flex-col"
          >
            {/* Header */}
            <div className="bg-[#071309] px-5 py-5 flex items-center justify-between border-b border-[#C5A046]/25">
              <div className="min-w-0">
                <p className="text-[10px] uppercase tracking-widest text-[#C5A046] font-semibold">
                  My Account
                </p>
                <p className="text-sm text-[#FAF8F5] font-medium truncate mt-0.5">
                  {user.email}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close account drawer"
                className="w-8 h-8 rounded-full flex items-center justify-center text-stone-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Tabs */}
            <div className="px-5 pt-4 pb-2 flex gap-2 border-b border-stone-200 bg-white">
              <button
                type="button"
                onClick={() => setTab('orders')}
                className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  tab === 'orders'
                    ? 'bg-[#112D15] text-[#FAF8F5]'
                    : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                }`}
              >
                <Package className="w-3.5 h-3.5" />
                My Orders ({orders.length})
              </button>
              <button
                type="button"
                onClick={() => setTab('address')}
                className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  tab === 'address'
                    ? 'bg-[#112D15] text-[#FAF8F5]'
                    : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                }`}
              >
                <MapPin className="w-3.5 h-3.5" />
                Saved Address
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {tab === 'orders' && (
                <>
                  {loadingOrders ? (
                    <div className="py-12 flex flex-col items-center gap-2 text-stone-500 text-xs">
                      <Loader2 className="w-5 h-5 animate-spin text-[#8B712A]" />
                      <span>Loading your orders…</span>
                    </div>
                  ) : orders.length === 0 ? (
                    <div className="py-12 text-center space-y-2">
                      <div className="w-12 h-12 mx-auto rounded-full bg-stone-200/70 flex items-center justify-center text-stone-500">
                        <Package className="w-5 h-5" />
                      </div>
                      <p className="text-sm font-medium text-[#112D15]">No orders yet</p>
                      <p className="text-xs text-stone-500 max-w-[240px] mx-auto">
                        Orders placed using <strong>{user.email}</strong> will appear here automatically.
                      </p>
                    </div>
                  ) : (
                    orders.map((order) => {
                      const st = STATUS_STYLE[order.order_status] || STATUS_STYLE.received;
                      const items = Array.isArray(order.items) ? order.items : [];
                      return (
                        <div
                          key={order.id}
                          className="rounded-2xl bg-white border border-stone-200 p-4 space-y-3 shadow-xs"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="text-xs font-bold text-[#112D15] font-mono">
                                {order.order_number}
                              </p>
                              <p className="text-[11px] text-stone-400">
                                {new Date(order.created_at).toLocaleDateString('en-IN', {
                                  day: 'numeric',
                                  month: 'short',
                                  year: 'numeric',
                                })}
                              </p>
                            </div>
                            <span
                              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${st.cls}`}
                            >
                              {st.icon}
                              {st.label}
                            </span>
                          </div>

                          <div className="space-y-1 text-xs text-stone-600 border-t border-stone-100 pt-2">
                            {items.map((it, i) => (
                              <div key={i} className="flex justify-between gap-2">
                                <span className="truncate">
                                  {it.productName} ({it.weight}) × {it.quantity}
                                </span>
                                <span className="font-medium text-[#112D15] shrink-0">
                                  ₹{Number(it.totalPriceInr || 0).toLocaleString('en-IN')}
                                </span>
                              </div>
                            ))}
                          </div>

                          <div className="flex items-center justify-between pt-2 border-t border-stone-100 text-xs">
                            <span className="text-stone-500">Total Paid</span>
                            <span className="font-bold text-[#112D15]">
                              ₹{Number(order.final_amount_inr || 0).toLocaleString('en-IN')}
                            </span>
                          </div>

                          {order.courier_tracking_number && (
                            <p className="text-[11px] text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-2.5 py-1.5">
                              Tracking #: <span className="font-mono font-semibold">{order.courier_tracking_number}</span>
                            </p>
                          )}

                          {(order.order_status === 'received' || order.order_status === 'confirmed') && (() => {
                            const elapsedMs = Date.now() - new Date(order.created_at).getTime();
                            const withinTenHours = elapsedMs <= 10 * 60 * 60 * 1000;
                            if (!withinTenHours) {
                              return (
                                <p className="text-[11px] text-stone-400 pt-2 border-t border-stone-100">
                                  Cancellation window (10 hrs) has expired for this order.
                                </p>
                              );
                            }
                            return (
                              <div className="pt-2 border-t border-stone-100">
                                {confirmCancelId === order.id ? (
                                  <div className="flex flex-col gap-2 bg-red-50 border border-red-200 rounded-xl p-2.5">
                                    <p className="text-[11px] text-red-800 font-medium">
                                      Are you sure you want to cancel order {order.order_number}?
                                    </p>
                                    {cancelError && (
                                      <p className="text-[11px] text-red-600">{cancelError}</p>
                                    )}
                                    <div className="flex items-center gap-2">
                                      <button
                                        type="button"
                                        disabled={cancellingId === order.id}
                                        onClick={() => handleCancelOrder(order.id, order.created_at)}
                                        className="flex-1 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-[11px] font-semibold cursor-pointer disabled:opacity-60"
                                      >
                                        {cancellingId === order.id ? 'Cancelling…' : 'Confirm Cancel'}
                                      </button>
                                      <button
                                        type="button"
                                        disabled={cancellingId === order.id}
                                        onClick={() => {
                                          setConfirmCancelId(null);
                                          setCancelError(null);
                                        }}
                                        className="flex-1 py-1.5 rounded-lg bg-white border border-stone-300 text-stone-700 text-[11px] font-semibold hover:bg-stone-50 cursor-pointer"
                                      >
                                        Keep Order
                                      </button>
                                    </div>
                                  </div>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setCancelError(null);
                                      setConfirmCancelId(order.id);
                                    }}
                                    className="w-full py-1.5 rounded-lg border border-red-200 text-red-700 hover:bg-red-50 text-[11px] font-semibold transition-colors cursor-pointer"
                                  >
                                    Cancel Order (Within 10 hrs)
                                  </button>
                                )}
                              </div>
                            );
                          })()}
                        </div>
                      );
                    })
                  )}
                </>
              )}

              {tab === 'address' && (
                <form onSubmit={handleSaveAddress} className="space-y-3">
                  <p className="text-xs text-stone-500">
                    Saved details auto-fill whenever you check out.
                  </p>
                  <div>
                    <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#8B712A] mb-1">
                      Full Name
                    </label>
                    <input
                      value={shipping.fullName}
                      onChange={(e) => setShipping({ ...shipping, fullName: e.target.value })}
                      placeholder="Your full name"
                      className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#112D15]"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#8B712A] mb-1">
                      Phone / WhatsApp
                    </label>
                    <input
                      inputMode="tel"
                      value={shipping.phone}
                      onChange={(e) => setShipping({ ...shipping, phone: e.target.value })}
                      placeholder="10-digit mobile number"
                      className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#112D15]"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#8B712A] mb-1">
                      Address Line
                    </label>
                    <textarea
                      rows={2}
                      value={shipping.addressLine}
                      onChange={(e) => setShipping({ ...shipping, addressLine: e.target.value })}
                      placeholder="House / flat, street, landmark"
                      className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#112D15] resize-none"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#8B712A] mb-1">
                        City
                      </label>
                      <input
                        value={shipping.city}
                        onChange={(e) => setShipping({ ...shipping, city: e.target.value })}
                        className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-sm focus:outline-none focus:border-[#112D15]"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#8B712A] mb-1">
                        Pincode
                      </label>
                      <input
                        inputMode="numeric"
                        maxLength={6}
                        value={shipping.pincode}
                        onChange={(e) => setShipping({ ...shipping, pincode: e.target.value })}
                        className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-sm focus:outline-none focus:border-[#112D15]"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#8B712A] mb-1">
                      State
                    </label>
                    <select
                      value={shipping.state}
                      onChange={(e) => setShipping({ ...shipping, state: e.target.value })}
                      className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-sm focus:outline-none focus:border-[#112D15]"
                    >
                      {INDIAN_STATES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    type="submit"
                    disabled={savingAddress}
                    className="w-full mt-2 rounded-full bg-[#112D15] hover:bg-[#1B4221] text-[#FAF8F5] py-3 text-xs font-semibold tracking-wide flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {savingAddress ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Saving…</span>
                      </>
                    ) : addressSaved ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>Address Saved</span>
                      </>
                    ) : (
                      <span>Save Delivery Address</span>
                    )}
                  </button>
                </form>
              )}
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-stone-200 bg-white">
              <button
                type="button"
                onClick={handleSignOut}
                className="w-full inline-flex items-center justify-center gap-2 rounded-full border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 py-2.5 text-xs font-semibold transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
