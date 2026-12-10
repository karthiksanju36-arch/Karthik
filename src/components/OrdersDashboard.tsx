import React, { useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Package,
  Truck,
  XCircle,
} from 'lucide-react';
import { formatINR } from '../lib/validation';
import { OrderItemRecord, OrderRecord, OrderStatus } from '../types/store';

interface OrdersDashboardProps {
  userUid: string | null;
  orders: OrderRecord[];
  loading: boolean;
  onSignIn: () => Promise<void>;
  onLoadOrderItems: (orderId: string) => Promise<OrderItemRecord[]>;
  onAdvanceStatus: (orderId: string, nextStatus: OrderStatus) => Promise<void>;
  onCancelOrder: (orderId: string) => Promise<void>;
  onBrowseCatalog: () => void;
}

const TIMELINE_STEPS: { status: OrderStatus; label: string }[] = [
  { status: 'placed', label: 'Order Placed' },
  { status: 'packed', label: 'Packed' },
  { status: 'shipped', label: 'Shipped' },
  { status: 'out_for_delivery', label: 'Out for Delivery' },
  { status: 'delivered', label: 'Delivered' },
];

const NEXT_STATUS_MAP: Partial<Record<OrderStatus, OrderStatus>> = {
  placed: 'packed',
  packed: 'shipped',
  shipped: 'out_for_delivery',
  out_for_delivery: 'delivered',
};

const STATUS_LABEL_MAP: Record<OrderStatus, string> = {
  placed: 'Order Placed',
  packed: 'Packed & Ready',
  shipped: 'In Transit',
  out_for_delivery: 'Out for Delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

export const OrdersDashboard: React.FC<OrdersDashboardProps> = ({
  userUid,
  orders,
  loading,
  onSignIn,
  onLoadOrderItems,
  onAdvanceStatus,
  onCancelOrder,
  onBrowseCatalog,
}) => {
  const [filterTab, setFilterTab] = useState<'all' | 'active' | 'delivered' | 'cancelled'>('all');
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(
    orders[0]?.id ?? null
  );
  const [itemsByOrder, setItemsByOrder] = useState<
    Record<string, OrderItemRecord[]>
  >({});
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  React.useEffect(() => {
    if (orders.length > 0 && !expandedOrderId) {
      setExpandedOrderId(orders[0].id);
    }
  }, [orders, expandedOrderId]);

  const handleToggleExpand = async (order: OrderRecord) => {
    if (expandedOrderId === order.id) {
      setExpandedOrderId(null);
      return;
    }
    setExpandedOrderId(order.id);
    if (!itemsByOrder[order.id] && !order.items) {
      const fetched = await onLoadOrderItems(order.id);
      setItemsByOrder((prev) => ({ ...prev, [order.id]: fetched }));
    }
  };

  React.useEffect(() => {
    if (expandedOrderId) {
      const target = orders.find((o) => o.id === expandedOrderId);
      if (target && !target.items && !itemsByOrder[target.id]) {
        void onLoadOrderItems(target.id).then((fetched) => {
          setItemsByOrder((prev) => ({ ...prev, [target.id]: fetched }));
        });
      }
    }
  }, [expandedOrderId, orders, itemsByOrder, onLoadOrderItems]);

  const filteredOrders = orders.filter((o) => {
    if (filterTab === 'active') {
      return o.status !== 'delivered' && o.status !== 'cancelled';
    }
    if (filterTab === 'delivered') return o.status === 'delivered';
    if (filterTab === 'cancelled') return o.status === 'cancelled';
    return true;
  });

  if (!userUid) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-16">
        <div className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-10 text-center">
          <div className="w-14 h-14 rounded-2xl bg-blue-50 text-[#2874F0] flex items-center justify-center mx-auto">
            <Truck className="w-7 h-7" />
          </div>
          <h1 className="mt-4 font-display text-2xl font-bold text-slate-900">
            Track Your Orders
          </h1>
          <p className="mt-2 text-sm text-slate-600 max-w-md mx-auto">
            Sign in with your Google account to view shipment timelines, tracking numbers, and order receipts.
          </p>
          <button
            type="button"
            onClick={() => void onSignIn()}
            className="mt-6 px-6 py-3 bg-[#2874F0] hover:bg-blue-700 text-white font-semibold text-sm rounded-xl transition-colors"
          >
            Sign in with Google
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1160px] mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Order Tracking Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Real-time shipment status, delivery estimates, and itemized invoices.
          </p>
        </div>

        {/* Filter tabs */}
        <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-xl">
          {(
            [
              { id: 'all', label: 'All Orders' },
              { id: 'active', label: 'In Progress' },
              { id: 'delivered', label: 'Delivered' },
              { id: 'cancelled', label: 'Cancelled' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterTab(tab.id)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                filterTab === tab.id
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center text-sm text-slate-500">
          Loading your orders...
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
          <Package className="w-10 h-10 text-slate-300 mx-auto" />
          <h2 className="mt-3 font-display text-lg font-bold text-slate-900">
            No orders found
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {filterTab === 'all'
              ? 'Place your first order from the storefront to track live delivery stages here.'
              : 'No orders match this status filter.'}
          </p>
          <button
            type="button"
            onClick={onBrowseCatalog}
            className="mt-5 px-5 py-2.5 bg-[#2874F0] text-white text-sm font-semibold rounded-xl"
          >
            Browse Products
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => {
            const isExpanded = expandedOrderId === order.id;
            const currentStepIdx = TIMELINE_STEPS.findIndex(
              (s) => s.status === order.status
            );
            const nextStatus = NEXT_STATUS_MAP[order.status];
            const canCancel =
              order.status === 'placed' || order.status === 'packed';
            const lineItems = order.items || itemsByOrder[order.id] || [];

            return (
              <article
                key={order.id}
                className="bg-white border border-slate-200 rounded-2xl overflow-hidden"
              >
                {/* Order Summary Row */}
                <div className="p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono font-semibold text-slate-900">
                        {order.orderNumber}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        Placed{' '}
                        {new Date(order.createdAtMs).toLocaleDateString(
                          'en-IN',
                          {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          }
                        )}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {order.itemCount}{' '}
                        {order.itemCount === 1 ? 'item' : 'items'}
                      </span>
                    </div>

                    <div className="flex items-center gap-2.5">
                      {order.status === 'cancelled' ? (
                        <span className="inline-flex items-center gap-1.5 text-sm font-bold text-rose-700">
                          <XCircle className="w-4 h-4" />
                          {STATUS_LABEL_MAP[order.status]}
                        </span>
                      ) : order.status === 'delivered' ? (
                        <span className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-700">
                          <CheckCircle2 className="w-4 h-4" />
                          {STATUS_LABEL_MAP[order.status]}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#2874F0]">
                          <Truck className="w-4 h-4" />
                          {STATUS_LABEL_MAP[order.status]} — Est.{' '}
                          {order.estimatedDelivery}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <div className="text-xs text-slate-500">Total Paid</div>
                      <div className="font-display text-lg font-bold text-slate-900 tabular-nums">
                        {formatINR(order.total)}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => void handleToggleExpand(order)}
                      className="inline-flex items-center gap-1 px-3.5 py-2 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <span>{isExpanded ? 'Hide Details' : 'Track & Receipt'}</span>
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Expanded Tracking Timeline & Receipt */}
                {isExpanded && (
                  <div className="border-t border-slate-200 bg-slate-50/70 p-5 sm:p-6 space-y-6">
                    {/* 5-Stage Shipment Stepper */}
                    {order.status !== 'cancelled' && (
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                          <div className="text-xs text-slate-600">
                            Tracking Code:{' '}
                            <span className="font-mono font-semibold text-slate-900">
                              {order.trackingCode}
                            </span>
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            {nextStatus && (
                              <button
                                type="button"
                                disabled={updatingId === order.id}
                                onClick={async () => {
                                  setUpdatingId(order.id);
                                  try {
                                    await onAdvanceStatus(order.id, nextStatus);
                                  } finally {
                                    setUpdatingId(null);
                                  }
                                }}
                                className="px-3 py-1.5 bg-[#2874F0] hover:bg-blue-700 text-white text-xs font-semibold rounded-lg disabled:opacity-50"
                              >
                                Advance to {STATUS_LABEL_MAP[nextStatus]}
                              </button>
                            )}
                            {canCancel && (
                              <button
                                type="button"
                                disabled={updatingId === order.id}
                                onClick={async () => {
                                  setUpdatingId(order.id);
                                  try {
                                    await onCancelOrder(order.id);
                                  } finally {
                                    setUpdatingId(null);
                                  }
                                }}
                                className="px-3 py-1.5 border border-rose-200 bg-white text-rose-700 hover:bg-rose-50 text-xs font-semibold rounded-lg disabled:opacity-50"
                              >
                                Cancel Order
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                          {TIMELINE_STEPS.map((st, idx) => {
                            const reached = idx <= currentStepIdx;
                            return (
                              <div
                                key={st.status}
                                className={`p-3 rounded-xl border ${
                                  reached
                                    ? 'bg-white border-emerald-200 text-slate-900'
                                    : 'bg-slate-100/60 border-slate-200 text-slate-400'
                                }`}
                              >
                                <div className="flex items-center gap-1.5 text-xs font-semibold">
                                  <CheckCircle2
                                    className={`w-4 h-4 shrink-0 ${
                                      reached
                                        ? 'text-emerald-600'
                                        : 'text-slate-300'
                                    }`}
                                  />
                                  <span>{st.label}</span>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Shipping + Line Items */}
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                      <div className="md:col-span-5 bg-white border border-slate-200 rounded-xl p-4 text-xs space-y-2">
                        <div className="font-semibold uppercase tracking-wider text-slate-500">
                          Delivery &amp; Payment
                        </div>
                        <div className="font-semibold text-slate-900 text-sm">
                          {order.shippingName}
                        </div>
                        <div className="text-slate-600 leading-relaxed">
                          {order.shippingAddressLine}
                        </div>
                        <div className="font-mono text-slate-600">
                          {order.shippingPhone}
                        </div>
                        <div className="pt-2 border-t border-slate-100 text-slate-600">
                          Payment:{' '}
                          <span className="font-semibold text-slate-900 uppercase">
                            {order.paymentMethod}
                          </span>
                          {order.paymentLast4 ? ` · ${order.paymentLast4}` : ''}
                        </div>
                      </div>

                      <div className="md:col-span-7 bg-white border border-slate-200 rounded-xl p-4">
                        <div className="font-semibold uppercase tracking-wider text-xs text-slate-500 mb-3">
                          Order Items
                        </div>
                        {lineItems.length === 0 ? (
                          <div className="text-xs text-slate-500 py-2">
                            Loading line items...
                          </div>
                        ) : (
                          <div className="divide-y divide-slate-100">
                            {lineItems.map((item, idx) => (
                              <div
                                key={item.id || `${item.productId}_${idx}`}
                                className="py-2.5 flex items-center justify-between gap-4 text-xs sm:text-sm"
                              >
                                <div>
                                  <div className="font-semibold text-slate-900">
                                    {item.title}
                                  </div>
                                  <div className="text-xs text-slate-500">
                                    {item.brand} · {item.variant} · Qty{' '}
                                    {item.quantity}
                                  </div>
                                </div>
                                <div className="font-display font-bold tabular-nums text-slate-900">
                                  {formatINR(item.unitPrice * item.quantity)}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
