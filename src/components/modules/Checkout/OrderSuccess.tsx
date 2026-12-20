// components/checkout/OrderSuccess.tsx
"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  CheckCircle2,
  Mail,
  Package,
  Printer,
  Home,
  Phone,
  MapPin,
  User,
  Truck,
  Copy,
  Check,
  Sparkles,
  Calendar,
  ShoppingBag,
} from "lucide-react";
import { format } from "date-fns";
import { Order } from "@/types/checkout.interface";
import { toast } from "sonner";

interface OrderSuccessProps {
  order: Order;
  onContinueShopping?: () => void;
}

export function OrderSuccess({ order, onContinueShopping }: OrderSuccessProps) {
  const baseColor = "oklch(52.801% 0.15987 344.323)";
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    toast("Order Successful!", {
      description: `Your order #${order.id} has been placed successfully.`,
    });
  }, [order.id]);

  const getStatusColor = (status: Order["status"]) => {
    switch (status) {
      case "COMPLETED":
        return "bg-emerald-500/15 text-emerald-100 border-emerald-300/30";
      case "SHIPPED":
        return "bg-sky-500/15 text-sky-100 border-sky-300/30";
      case "PENDING":
        return "bg-amber-400/20 text-amber-100 border-amber-300/40";
      case "CANCELLED":
        return "bg-rose-500/20 text-rose-100 border-rose-300/40";
      case "PAID":
        return "bg-purple-500/20 text-purple-100 border-purple-300/40";
      default:
        return "bg-white/15 text-white border-white/30";
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleCopyId = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(order.id);
      setCopied(true);
      toast.success("Order ID copied!");
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const shortOrderId = `#${order.id.slice(0, 8).toUpperCase()}`;

  return (
    <div className="min-h-screen bg-[#faf6f9] py-8 md:py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Boutique Receipt Ticket */}
        <div className="bg-white rounded-[2rem] shadow-[0_24px_70px_-20px_rgba(107,32,90,0.18)] border border-pink-100/80 overflow-hidden print:shadow-none print:border print:rounded-none">
          {/* Top Velvet Header */}
          <div
            className="relative px-6 sm:px-10 pt-10 pb-9 text-white overflow-hidden"
            style={{
              background:
                "linear-gradient(135deg, #3b1033 0%, #6b205a 50%, #ca428b 100%)",
            }}
          >
            {/* Subtle decorative radial glow */}
            <div className="pointer-events-none absolute -top-20 -right-20 w-72 h-72 rounded-full bg-white/10 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-16 -left-16 w-56 h-56 rounded-full bg-pink-300/20 blur-2xl" />

            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="flex items-start sm:items-center gap-4">
                <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-white/15 border border-white/30 backdrop-blur-md flex items-center justify-center shrink-0 shadow-inner">
                  <CheckCircle2 className="w-8 h-8 sm:w-9 sm:h-9 text-white" />
                </div>
                <div>
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-pink-100 mb-1">
                    <Sparkles className="w-3.5 h-3.5" />
                    Thank you for your order
                  </div>
                  <h1 className="text-2xl sm:text-3xl md:text-4xl font-black tracking-tight text-white">
                    Order Confirmed
                  </h1>
                  {order.delivery?.email && (
                    <p className="text-xs sm:text-sm text-pink-100/90 mt-1">
                      Receipt sent to{" "}
                      <span className="font-semibold text-white">
                        {order.delivery.email}
                      </span>
                    </p>
                  )}
                </div>
              </div>

              {/* Order Badge & Copy Button */}
              <div className="flex flex-col sm:items-end gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleCopyId}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/15 hover:bg-white/25 border border-white/25 backdrop-blur-sm transition-colors text-xs sm:text-sm font-mono font-bold text-white cursor-pointer"
                  title="Copy full order ID"
                >
                  <span>{shortOrderId}</span>
                  {copied ? (
                    <Check className="w-3.5 h-3.5 text-emerald-300" />
                  ) : (
                    <Copy className="w-3.5 h-3.5 opacity-80" />
                  )}
                </button>
                <Badge
                  variant="outline"
                  className={`rounded-full px-3 py-0.5 text-[11px] font-bold tracking-wider uppercase ${getStatusColor(order.status)}`}
                >
                  {order.status}
                </Badge>
              </div>
            </div>
          </div>

          {/* Perforated Ticket Edge Divider */}
          <div className="relative h-6 bg-white flex items-center">
            <div className="w-6 h-6 rounded-full bg-[#faf6f9] -ml-3 border-r border-pink-100/80 shrink-0 print:hidden" />
            <div className="flex-1 border-t-2 border-dashed border-pink-100 mx-2" />
            <div className="w-6 h-6 rounded-full bg-[#faf6f9] -mr-3 border-l border-pink-100/80 shrink-0 print:hidden" />
          </div>

          {/* Key Meta Strip (Borderless Hairline Columns) */}
          <div className="px-6 sm:px-10 pb-7 border-b border-slate-100">
            <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-slate-100">
              <div className="py-3 sm:py-1 sm:pr-6 flex items-center gap-3">
                <Calendar className="w-4 h-4 text-[#ca428b] shrink-0" />
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                    Order Date
                  </p>
                  <p className="text-sm font-bold text-slate-900">
                    {format(new Date(order.createdAt), "MMM dd, yyyy")}
                  </p>
                </div>
              </div>

              <div className="py-3 sm:py-1 sm:px-6 flex items-center gap-3">
                <ShoppingBag className="w-4 h-4 text-[#ca428b] shrink-0" />
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                    Items Ordered
                  </p>
                  <p className="text-sm font-bold text-slate-900">
                    {order.items.length}{" "}
                    {order.items.length === 1 ? "Product" : "Products"}
                  </p>
                </div>
              </div>

              <div className="py-3 sm:py-1 sm:pl-6 flex items-center justify-between sm:justify-start gap-3">
                <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 sm:hidden">
                  Total Paid
                </span>
                <div>
                  <p className="hidden sm:block text-[10px] font-bold uppercase tracking-widest text-slate-400">
                    Total Amount
                  </p>
                  <p
                    className="text-xl font-black tracking-tight"
                    style={{ color: baseColor }}
                  >
                    ৳{order.amount.toFixed(2)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Main Body: Split Delivery / Order Progress & Itemized Receipt */}
          <div className="px-6 sm:px-10 py-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
            {/* Left Column: Shipping Destination + Delivery Progress */}
            <div className="lg:col-span-5 space-y-8">
              <div>
                <h2 className="text-[11px] font-black uppercase tracking-[0.16em] text-[#ca428b] mb-4 flex items-center gap-2">
                  <Truck className="w-4 h-4" />
                  Shipping To
                </h2>

                <div className="space-y-2.5 text-sm">
                  <div className="flex items-center gap-2.5 font-bold text-slate-900 text-base">
                    <User className="w-4 h-4 text-slate-400 shrink-0" />
                    <span>{order.delivery?.name}</span>
                  </div>

                  <div className="flex items-start gap-2.5 text-slate-600 pl-0.5">
                    <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                    <div className="leading-relaxed">
                      <p>{order.delivery?.address}</p>
                      {(order.delivery?.city || order.delivery?.postalCode) && (
                        <p className="text-slate-500 text-xs mt-0.5">
                          {[order.delivery?.city, order.delivery?.postalCode]
                            .filter(Boolean)
                            .join(", ")}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 text-slate-600 pl-0.5">
                    <Phone className="w-4 h-4 text-slate-400 shrink-0" />
                    <span>{order.delivery?.phone}</span>
                  </div>

                  {order.delivery?.email && (
                    <div className="flex items-center gap-2.5 text-slate-600 pl-0.5">
                      <Mail className="w-4 h-4 text-slate-400 shrink-0" />
                      <span className="break-all">{order.delivery.email}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Clean Vertical Order Journey */}
              <div className="pt-6 border-t border-slate-100">
                <h2 className="text-[11px] font-black uppercase tracking-[0.16em] text-[#ca428b] mb-4">
                  Order Journey
                </h2>

                <div className="relative pl-6 space-y-5 before:absolute before:left-[7px] before:top-2 before:bottom-2 before:w-0.5 before:bg-pink-100">
                  {[
                    {
                      title: "Order Confirmed",
                      desc: "We've received your order and sent your confirmation.",
                      active: true,
                    },
                    {
                      title: "Quality Check & Packing",
                      desc: "Packed with care to ensure 100% authentic quality.",
                      active: false,
                    },
                    {
                      title: "Fast Delivery",
                      desc: "Delivered to your doorstep in 1–5 business days.",
                      active: false,
                    },
                  ].map((step, i) => (
                    <div key={i} className="relative">
                      <span
                        className={`absolute -left-6 top-1 w-4 h-4 rounded-full border-2 flex items-center justify-center ${step.active
                            ? "bg-[#ca428b] border-[#ca428b] ring-4 ring-pink-100"
                            : "bg-white border-pink-200"
                          }`}
                      />
                      <p
                        className={`text-sm font-bold leading-none ${step.active ? "text-slate-900" : "text-slate-500"
                          }`}
                      >
                        {step.title}
                      </p>
                      <p className="text-xs text-slate-400 mt-1">{step.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column: Clean Editorial Invoice Table */}
            <div className="lg:col-span-7 flex flex-col justify-between bg-[#fdf9fb] rounded-2xl p-5 sm:p-6 border border-pink-100/70">
              <div>
                <div className="flex items-center justify-between pb-3 mb-4 border-b border-pink-100">
                  <h2 className="text-[11px] font-black uppercase tracking-[0.16em] text-[#ca428b] flex items-center gap-2">
                    <Package className="w-4 h-4" />
                    Order Summary
                  </h2>
                  {order.delivery?.status && (
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-white border border-pink-100 text-[#ca428b]">
                      {order.delivery.status}
                    </span>
                  )}
                </div>

                {/* Item Rows */}
                <div className="divide-y divide-pink-100/70">
                  {order.items.map((item, index) => (
                    <div
                      key={index}
                      className="py-3.5 first:pt-0 flex items-start justify-between gap-4"
                    >
                      <div className="flex items-start gap-3 min-w-0 flex-1">
                        <span className="w-6 h-6 rounded-md bg-white border border-pink-100 text-[#ca428b] text-[11px] font-black flex items-center justify-center shrink-0 mt-0.5">
                          {item.quantity}×
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-slate-900 leading-snug">
                            {item.product}
                          </p>
                          <p className="text-[11px] text-slate-400 font-mono mt-0.5">
                            SKU: {item.productVariantId.slice(0, 8).toUpperCase()} · ৳{item.price.toFixed(2)} each
                          </p>
                        </div>
                      </div>
                      <p className="text-sm font-black text-slate-900 whitespace-nowrap shrink-0">
                        ৳{(item.quantity * item.price).toFixed(2)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Totals Ledger */}
              <div className="mt-6 pt-4 border-t border-dashed border-pink-200 space-y-2.5">
                <div className="flex justify-between text-sm text-slate-600">
                  <span>Subtotal</span>
                  <span className="font-semibold text-slate-900">
                    ৳{(order.productTotal || order.amount).toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between text-sm text-slate-600">
                  <span>Shipping Charge</span>
                  <span className="font-semibold text-slate-900">
                    ৳{order.deliveryCharge?.toFixed(2) || "0.00"}
                  </span>
                </div>
                <div className="pt-3 border-t border-pink-200/70 flex items-baseline justify-between">
                  <span className="text-xs font-black uppercase tracking-[0.14em] text-slate-700">
                    Grand Total
                  </span>
                  <span
                    className="text-2xl sm:text-3xl font-black tracking-tight"
                    style={{ color: baseColor }}
                  >
                    ৳{order.amount.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Footer Action Bar */}
          <div className="px-6 sm:px-10 py-5 bg-slate-50/70 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4 print:hidden">
            <p className="text-xs text-slate-500 text-center sm:text-left">
              Need help?{" "}
              <a
                href="mailto:gloryshopingbd@gmail.com"
                className="font-semibold hover:underline"
                style={{ color: baseColor }}
              >
                gloryshopingbd@gmail.com
              </a>
            </p>

            <div className="flex items-center gap-3 w-full sm:w-auto">
              <Button
                variant="outline"
                onClick={handlePrint}
                className="flex-1 sm:flex-none h-11 px-5 rounded-xl border-slate-200 bg-white font-bold text-xs text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <Printer
                  className="mr-2 h-4 w-4"
                  style={{ color: baseColor }}
                />
                Print Invoice
              </Button>
              <Button
                onClick={onContinueShopping}
                className="flex-1 sm:flex-none h-11 px-6 rounded-xl text-white font-bold text-xs shadow-md shadow-pink-500/20 hover:opacity-95 cursor-pointer"
                style={{
                  background: `linear-gradient(135deg, ${baseColor}, #db2777)`,
                }}
              >
                <Home className="mr-2 h-4 w-4" />
                Continue Shopping
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
