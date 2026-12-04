"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ShieldCheck,
  Sparkles,
  Headphones,
  Truck,
  ArrowRight,
} from "lucide-react";

const FEATURES = [
  {
    icon: ShieldCheck,
    tag: "01 · Verified Origin",
    title: "100% Authentic",
    description:
      "Every skincare, haircare, and fragrance item is sourced directly from verified global brands.",
  },
  {
    icon: Sparkles,
    tag: "02 · Expert Care",
    title: "Beauty Advisors",
    description:
      "Get personalized routine guidance matched to your skin type, concerns, and goals.",
  },
  {
    icon: Headphones,
    tag: "03 · Always Here",
    title: "24/7 Support",
    description:
      "Friendly customer care ready anytime to help with orders, product advice, and updates.",
  },
  {
    icon: Truck,
    tag: "04 · Nationwide",
    title: "Fastest Delivery",
    description:
      "Carefully packed and delivered swiftly to your doorstep anywhere across Bangladesh.",
  },
];

export default function GloryFeatures() {
  return (
    <section className="relative overflow-hidden bg-linear-to-b from-white via-[#fff9fc] to-white py-16 md:py-24 px-4 md:px-8 my-4 border-t border-pink-100/70">
      {/* Subtle decorative background accents */}
      <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-64 w-2xl rounded-full bg-pink-100/40 blur-3xl" />

      <div className="relative max-w-7xl mx-auto">
        {/* Clean Unified Header */}
        <motion.div
          className="text-center max-w-2xl mx-auto mb-10 md:mb-14"
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.45 }}
        >
          <span className="inline-flex items-center gap-1.5 rounded-full border border-pink-200 bg-pink-50 px-3.5 py-1 text-[11px] font-bold uppercase tracking-widest text-[#ca428b] mb-3">
            The Glory Promise
          </span>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-slate-900">
            Why Choose{" "}
            <span className="text-[#ca428b]">Glory Shopping BD</span>?
          </h2>
          <p className="mt-3 text-sm md:text-base text-slate-600 leading-relaxed">
            Your trusted online beauty & skincare destination in Bangladesh — built on authenticity, care, and speed.
          </p>
        </motion.div>

        {/* 4 Refined Trust Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 md:gap-6">
          {FEATURES.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.4, delay: index * 0.08 }}
                className="group relative flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-6 md:p-7 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-[#ca428b]/40 hover:shadow-lg hover:shadow-pink-500/5"
              >
                {/* Top subtle gradient highlight on hover */}
                <div className="absolute inset-x-0 top-0 h-1 rounded-t-2xl bg-linear-to-r from-[#ca428b] to-pink-400 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

                <div>
                  <div className="flex items-center justify-between mb-5">
                    {/* Fixed compact icon box (no stretching or awkward tilting) */}
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-pink-50 text-[#ca428b] ring-1 ring-pink-100 transition-colors duration-300 group-hover:bg-[#ca428b] group-hover:text-white group-hover:ring-[#ca428b]">
                      <Icon className="h-6 w-6" />
                    </div>
                    <span className="text-[11px] font-semibold tracking-wider uppercase text-slate-400 group-hover:text-[#ca428b] transition-colors">
                      {feature.tag}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-slate-900 tracking-tight mb-2">
                    {feature.title}
                  </h3>

                  <p className="text-sm text-slate-600 leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Sleek CTA Strip */}
        <motion.div
          className="mt-12 md:mt-16 mb-2 rounded-3xl p-6 sm:p-8 md:px-10 md:py-9 text-white shadow-lg flex flex-col md:flex-row items-center justify-between gap-6"
          style={{
            background:
              "linear-gradient(135deg, #6b205a 0%, #9b3072 52%, #ca428b 100%)",
          }}
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45, delay: 0.15 }}
        >
          <div className="text-center md:text-left space-y-1.5">
            <h3
              className="text-xl sm:text-2xl md:text-3xl font-extrabold tracking-tight"
              style={{ color: "#ffffff" }}
            >
              Experience the Glory Shopping BD Difference
            </h3>
            <p
              className="text-sm md:text-base max-w-xl"
              style={{ color: "rgba(255, 255, 255, 0.9)" }}
            >
              Explore 100% authentic K-Beauty, fragrances, mom &amp; baby care, and daily essentials.
            </p>
          </div>

          <Link
            href="/product"
            className="inline-flex items-center gap-2.5 rounded-full px-8 py-4 text-sm md:text-base font-bold shadow-md transition-all duration-200 hover:scale-[1.03] active:scale-[0.98] shrink-0"
            style={{ backgroundColor: "#ffffff", color: "#6b205a" }}
          >
            <span style={{ color: "#6b205a" }}>Start Shopping Now</span>
            <ArrowRight className="h-4 w-4" style={{ color: "#ca428b" }} />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
