"use client";

import { useState, useEffect } from "react";
import { MessageCircle, X, Clock, Phone } from "lucide-react";
import { cn } from "@/lib/utils";

export default function WhatsAppFloatEnhanced() {
  const [isOpen, setIsOpen] = useState(false);
  const [currentTime, setCurrentTime] = useState("");

  const phoneNumber = "+8801577437554";
  const businessHours = "24/7 Available";
  const message = "Hello! I am interested in your products at Glory Shopping BD.";

  const whatsappUrl = `https://wa.me/${phoneNumber.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
    message
  )}`;

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      );
    };

    updateTime();
    const timeInterval = setInterval(updateTime, 60000);

    return () => {
      clearInterval(timeInterval);
    };
  }, []);

  const handleWhatsAppClick = () => {
    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
    setIsOpen(false);
  };

  const handleCallClick = () => {
    window.location.href = `tel:${phoneNumber}`;
  };

  return (
    <div className="fixed bottom-6 left-6 z-40">
      {/* Expanded Panel */}
      {isOpen && (
        <div
          className={cn(
            "absolute bottom-16 left-0 w-72 bg-white rounded-xl shadow-2xl p-4",
            "border border-gray-200 animate-in slide-in-from-bottom-5 duration-300"
          )}
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-lg text-gray-800">
              Contact Business
            </h3>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1 hover:bg-gray-100 rounded-full"
              aria-label="Close contact panel"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>

          <div className="space-y-4">
            {/* Phone Number */}
            <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
              <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                <Phone className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Business WhatsApp</p>
                <p className="font-semibold text-green-700">{phoneNumber}</p>
              </div>
            </div>

            {/* Business Hours */}
            <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
              <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                <Clock className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Business Hours</p>
                <p className="font-semibold text-gray-800">{businessHours}</p>
                {currentTime && (
                  <p className="text-xs text-gray-500 mt-1">
                    Current time: {currentTime}
                  </p>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex space-x-2 pt-2">
              <button
                onClick={handleWhatsAppClick}
                className={cn(
                  "flex-1 py-3 rounded-lg font-semibold transition-all",
                  "bg-green-500 hover:bg-green-600 text-white",
                  "flex items-center justify-center space-x-2 active:scale-95"
                )}
              >
                <MessageCircle className="w-5 h-5" />
                <span>Message</span>
              </button>

              <button
                onClick={handleCallClick}
                className="flex-1 py-3 rounded-lg font-semibold transition-all bg-gray-100 hover:bg-gray-200 text-gray-800 flex items-center justify-center space-x-2 active:scale-95"
              >
                <Phone className="w-5 h-5" />
                <span>Call</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Button with CSS Animation */}
      <div className="relative">
        <button
          onClick={() => setIsOpen(!isOpen)}
          aria-label="Chat on WhatsApp"
          className={cn(
            "relative w-16 h-16 rounded-full shadow-xl",
            "bg-linear-to-br from-green-500 to-green-600 hover:from-green-600 hover:to-green-700",
            "flex items-center justify-center transition-all duration-300",
            "hover:scale-110 active:scale-95",
            "group"
          )}
        >
          {/* Unread indicator */}
          <div className="absolute -top-1 -right-1 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center border-2 border-white">
            <span className="text-xs font-bold text-white">1</span>
          </div>

          <MessageCircle className="w-7 h-7 text-white group-hover:scale-110 transition-transform" />
        </button>
      </div>
    </div>
  );
}
