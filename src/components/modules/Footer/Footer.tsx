"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Facebook,
  Twitter,
  Instagram,
  Youtube,
  Mail,
  Phone,
  MapPin,
  Shield,
  RefreshCw,
  CreditCard,
  ChevronRight,
  Send,
  Sparkles,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

interface NewsletterData {
  email: string;
  subscribed: boolean;
}

const Footer = () => {
  const [newsletter, setNewsletter] = useState<NewsletterData>({
    email: "",
    subscribed: false,
  });

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newsletter.email) {
      console.log("Subscribed:", newsletter.email);
      setNewsletter({ email: "", subscribed: true });
      setTimeout(() => {
        setNewsletter((prev) => ({ ...prev, subscribed: false }));
      }, 3000);
    }
  };

  const quickLinks = [
    { label: "New Arrivals", href: "/" },
    { label: "Best Sellers", href: "/" },
    { label: "Sale", href: "/", badge: "HOT" },
    { label: "Limited Edition", href: "/" },
  ];

  const supportLinks = [
    { label: "Contact Us", href: "#" },
    { label: "FAQ", href: "#" },
    { label: "Shipping Info", href: "#" },
    { label: "Returns & Exchanges", href: "#" },
    { label: "Size Guide", href: "#" },
  ];

  const companyLinks = [
    { label: "About Us", href: "#" },
    { label: "Careers", href: "#" },
    { label: "Press", href: "#" },
    { label: "Sustainability", href: "#" },
    { label: "Store Locator", href: "#" },
  ];

  const trustBadges = [
    { icon: Shield, label: "Secure Payments", sub: "SSL Encrypted Checkout" },
    { icon: RefreshCw, label: "Return 1 week", sub: "Easy Hassle-Free Returns" },
    { icon: CreditCard, label: "Price Match Guarantee", sub: "Best Value Guaranteed" },
  ];

  const socialLinks = [
    { icon: Instagram, href: "#", label: "Instagram" },
    { icon: Facebook, href: "#", label: "Facebook" },
    { icon: Twitter, href: "#", label: "Twitter" },
    { icon: Youtube, href: "#", label: "YouTube" },
  ];

  const paymentMethods = [
    "Visa",
    "Mastercard",
    "Amex",
    "PayPal",
    "Apple Pay",
    "Google Pay",
  ];

  return (
    <footer className="relative bg-linear-to-b from-[#fdf8fb] via-white to-[#faf6f8] border-t border-pink-100 text-slate-700">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-8 md:pt-14 md:pb-10">
        {/* Top Trust Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 md:gap-5 mb-10 md:mb-12">
          {trustBadges.map((badge, index) => (
            <div
              key={index}
              className="flex items-center gap-3.5 px-4 py-3.5 rounded-2xl bg-white border border-pink-100/80 shadow-xs hover:border-[#ca428b]/30 hover:shadow-md transition-all duration-200"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-pink-50 text-[#ca428b]">
                <badge.icon className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="font-bold text-xs sm:text-sm text-slate-900 leading-tight">
                  {badge.label}
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5 truncate">
                  {badge.sub}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Main Footer Content */}
        <div className="grid grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10 pb-10 border-b border-pink-100/80">
          {/* Brand & Newsletter Column */}
          <div className="col-span-2 lg:col-span-5 space-y-5">
            <div className="flex items-center gap-3">
              <div
                className="w-11 h-11 rounded-2xl flex items-center justify-center text-white font-extrabold text-lg shadow-md shadow-pink-500/20 shrink-0"
                style={{
                  background: "linear-gradient(135deg, #ca428b 0%, #9b2c68 100%)",
                }}
              >
                GS
              </div>
              <div>
                <span className="text-xl font-extrabold tracking-tight text-slate-900 block">
                  Glory Shopping BD
                </span>
                <span className="text-xs font-medium text-[#ca428b] inline-flex items-center gap-1">
                  <Sparkles className="w-3 h-3" />
                  Authentic Beauty &amp; Skincare
                </span>
              </div>
            </div>

            <div className="rounded-2xl bg-white border border-pink-100/90 p-5 shadow-xs space-y-3.5">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Stay Updated
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Get exclusive deals and early access to new collections
                </p>
              </div>

              <form onSubmit={handleNewsletterSubmit} className="space-y-3">
                <div className="flex items-center gap-2">
                  <Input
                    type="email"
                    placeholder="Enter your email address"
                    value={newsletter.email}
                    onChange={(e) =>
                      setNewsletter((prev) => ({
                        ...prev,
                        email: e.target.value,
                      }))
                    }
                    className="flex-1 h-11 rounded-xl bg-slate-50/70 text-slate-900 border-slate-200 placeholder:text-slate-400 focus-visible:ring-[#ca428b]/30 focus-visible:border-[#ca428b]"
                    required
                  />
                  <Button
                    type="submit"
                    className="h-11 px-5 rounded-xl gap-2 text-white font-semibold shadow-sm hover:opacity-95 transition-all cursor-pointer shrink-0"
                    style={{
                      background:
                        "linear-gradient(135deg, #ca428b 0%, #db2777 100%)",
                    }}
                  >
                    <Send className="w-3.5 h-3.5" />
                    Join
                  </Button>
                </div>

                {newsletter.subscribed && (
                  <div className="flex items-center gap-2 p-2.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-medium">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>
                      Thanks for subscribing! Check your email for confirmation.
                    </span>
                  </div>
                )}
              </form>
            </div>
          </div>

          {/* Links Columns */}
          <div className="col-span-2 lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-8 pt-1">
            <div>
              <h3 className="font-bold text-sm uppercase tracking-wider text-slate-900 mb-4 relative inline-block">
                Shop
                <span className="block w-8 h-0.5 bg-[#ca428b] rounded-full mt-1.5" />
              </h3>
              <ul className="space-y-2.5">
                {quickLinks.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="group inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-[#ca428b] transition-colors"
                    >
                      <ChevronRight className="w-3.5 h-3.5 text-[#ca428b]/70 group-hover:translate-x-0.5 transition-transform" />
                      <span>{link.label}</span>
                      {link.badge && (
                        <Badge
                          variant="destructive"
                          className="ml-1 text-[10px] px-1.5 py-0 bg-rose-500 hover:bg-rose-600"
                        >
                          {link.badge}
                        </Badge>
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-bold text-sm uppercase tracking-wider text-slate-900 mb-4 relative inline-block">
                Support
                <span className="block w-8 h-0.5 bg-[#ca428b] rounded-full mt-1.5" />
              </h3>
              <ul className="space-y-2.5">
                {supportLinks.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-slate-600 hover:text-[#ca428b] transition-colors inline-block"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <h3 className="font-bold text-sm uppercase tracking-wider text-slate-900 mb-4 relative inline-block">
                Company
                <span className="block w-8 h-0.5 bg-[#ca428b] rounded-full mt-1.5" />
              </h3>
              <ul className="space-y-2.5">
                {companyLinks.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-slate-600 hover:text-[#ca428b] transition-colors inline-block"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Contact, Social & Payment Bar */}
        <div className="py-7 flex flex-col lg:flex-row justify-between items-center gap-6 border-b border-pink-100/80">
          {/* Contact Info Pills */}
          <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 text-xs sm:text-sm text-slate-600">
            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-white border border-slate-200/80 shadow-2xs hover:border-[#ca428b]/40 hover:text-[#ca428b] transition-colors">
              <Phone className="w-3.5 h-3.5 text-[#ca428b]" />
              <span className="font-medium">+8801577437554</span>
            </div>
            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-white border border-slate-200/80 shadow-2xs hover:border-[#ca428b]/40 hover:text-[#ca428b] transition-colors">
              <Mail className="w-3.5 h-3.5 text-[#ca428b]" />
              <span className="font-medium">gloryshopingbd@gmail.com</span>
            </div>
            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-white border border-slate-200/80 shadow-2xs hover:border-[#ca428b]/40 hover:text-[#ca428b] transition-colors">
              <MapPin className="w-3.5 h-3.5 text-[#ca428b]" />
              <span className="font-medium">Dhaka, Bangladesh</span>
            </div>
          </div>

          {/* Social & Payment Methods */}
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <div className="flex items-center gap-2">
              {socialLinks.map((social) => (
                <Button
                  key={social.label}
                  variant="ghost"
                  size="icon"
                  className="h-9 w-9 rounded-full bg-white border border-slate-200 text-slate-600 hover:bg-[#ca428b] hover:text-white hover:border-[#ca428b] transition-all duration-200 shadow-2xs cursor-pointer"
                  aria-label={social.label}
                >
                  <social.icon className="w-4 h-4" />
                </Button>
              ))}
            </div>

            <div className="hidden sm:block h-5 w-px bg-slate-200" />

            <div className="flex flex-wrap justify-center gap-1.5">
              {paymentMethods.map((method) => (
                <span
                  key={method}
                  className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-white text-slate-600 border border-slate-200/90 shadow-2xs"
                >
                  {method}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Copyright Row */}
        <div className="pt-6 flex flex-col md:flex-row justify-between items-center gap-3 text-xs sm:text-sm text-slate-500">
          <p>
            © {new Date().getFullYear()} Glory Shopping BD. All rights reserved.
          </p>

          <p>
            Designed and developed by{" "}
            <Link
              href="https://www.mdabusufian.me"
              className="text-[#ca428b] hover:underline font-semibold"
            >
              Md. Abu sufian
            </Link>
            .
          </p>

          <div className="flex flex-wrap justify-center gap-5">
            <Link href="#" className="hover:text-[#ca428b] transition-colors">
              Privacy Policy
            </Link>
            <Link href="#" className="hover:text-[#ca428b] transition-colors">
              Terms of Service
            </Link>
            <Link href="#" className="hover:text-[#ca428b] transition-colors">
              Cookie Policy
            </Link>
            <Link href="#" className="hover:text-[#ca428b] transition-colors">
              Sitemap
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
