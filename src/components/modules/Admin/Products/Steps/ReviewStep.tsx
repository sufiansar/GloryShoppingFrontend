import { CheckCircle2, AlertCircle } from "lucide-react";
import Image from "next/image";
import RichTextViewer from "@/components/Shared/RichTextViewer";
import { hasRichTextContent } from "@/lib/sanitizeHtml";

interface ReviewStepProps {
  formData: any;
  mode?: "create" | "edit";
}

export default function ReviewStep({ formData, mode = "create" }: ReviewStepProps) {
  // Check for critical missing fields
  const missingFields = [];
  if (!formData.name) missingFields.push("Product Name");
  if (!formData.price) missingFields.push("Base Price");
  if (!formData.brandId) missingFields.push("Brand");
  if (!formData.categoryId) missingFields.push("Category");

  const isReady = missingFields.length === 0;

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {!isReady && (
        <div className="bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/40 text-rose-800 dark:text-rose-200 px-5 py-4 rounded-2xl flex items-center gap-3">
          <AlertCircle className="h-5 w-5 text-rose-600 shrink-0" />
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-rose-700 dark:text-rose-300">
              Missing Required Fields
            </p>
            <p className="text-xs font-medium text-rose-600 dark:text-rose-400 mt-0.5">
              Please go back and fill in: {missingFields.join(", ")}
            </p>
          </div>
        </div>
      )}

      {/* Main Review Card */}
      <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-2xl border border-gray-200/80 dark:border-slate-800 shadow-xs space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between pb-5 border-b border-gray-100 dark:border-slate-800">
          <div className="flex items-center gap-3.5">
            <div className="h-11 w-11 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 flex items-center justify-center border border-emerald-100 dark:border-emerald-900/40 shrink-0">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white">
                Final Review
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                {mode === "edit"
                  ? "Review all details before saving updates to this product"
                  : "Review all details before publishing this product"}
              </p>
            </div>
          </div>
          <span className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/60 dark:bg-emerald-950/30 dark:text-emerald-400">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            {mode === "edit" ? "Ready to Update" : "Ready to Publish"}
          </span>
        </div>

        {/* Top 4 Key Metric Cards (Full Width & Spacious) */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {/* Base Price Card */}
          <div className="bg-gradient-to-br from-emerald-50/70 to-white dark:from-slate-800/80 dark:to-slate-900 p-5 rounded-2xl border border-emerald-200/70 dark:border-slate-700/80 shadow-xs">
            <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider mb-2">
              Base Price
            </p>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl sm:text-3xl font-extrabold text-emerald-600 dark:text-emerald-400">
                ৳{formData.price || "0.00"}
              </span>
              {Number(formData.discount) > 0 && (
                <span className="text-xs font-semibold text-rose-500 bg-rose-50 px-2 py-0.5 rounded-md">
                  -{formData.discount}%
                </span>
              )}
            </div>
            <p className="text-[11px] text-gray-400 mt-1.5">Starting catalog price</p>
          </div>

          {/* Available Stock Card */}
          <div className="bg-gradient-to-br from-blue-50/70 to-white dark:from-slate-800/80 dark:to-slate-900 p-5 rounded-2xl border border-blue-200/70 dark:border-slate-700/80 shadow-xs">
            <p className="text-xs font-semibold text-blue-700 dark:text-blue-400 uppercase tracking-wider mb-2">
              Available Stock
            </p>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
                {formData.stock || "0"}
              </span>
              <span className="text-xs text-gray-500 font-medium">units</span>
            </div>
            <p className="text-[11px] text-gray-400 mt-1.5">
              {Number(formData.stock) > 0 ? "In Stock" : "Out of Stock"}
            </p>
          </div>

          {/* Variants Card */}
          <div className="bg-gradient-to-br from-purple-50/70 to-white dark:from-slate-800/80 dark:to-slate-900 p-5 rounded-2xl border border-purple-200/70 dark:border-slate-700/80 shadow-xs">
            <p className="text-xs font-semibold text-purple-700 dark:text-purple-400 uppercase tracking-wider mb-2">
              Variants
            </p>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl sm:text-3xl font-extrabold text-purple-600 dark:text-purple-400">
                {formData.variants?.length || 0}
              </span>
              <span className="text-xs text-gray-500 font-medium">configured</span>
            </div>
            <p className="text-[11px] text-gray-400 mt-1.5">Sizes, shades & volumes</p>
          </div>

          {/* Status Card */}
          <div className="bg-gradient-to-br from-pink-50/70 to-white dark:from-slate-800/80 dark:to-slate-900 p-5 rounded-2xl border border-pink-200/70 dark:border-slate-700/80 shadow-xs">
            <p className="text-xs font-semibold text-[#ca428b] uppercase tracking-wider mb-2">
              Store Status
            </p>
            <div className="flex items-baseline gap-2">
              <span className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
                {formData.isActive ? "Active" : "Draft"}
              </span>
            </div>
            <p className="text-[11px] text-gray-400 mt-1.5">
              {formData.isActive ? "Visible in store" : "Hidden from catalog"}
            </p>
          </div>
        </div>

        {/* Detailed Info & Thumbnail Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-2">
          {/* Left Column: Details (7 cols) */}
          <div className="lg:col-span-7 space-y-5">
            <div className="p-5 rounded-2xl border border-gray-100 dark:border-slate-800 bg-gray-50/50 dark:bg-slate-800/30">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">
                Product Title
              </p>
              <h3 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white">
                {formData.name || "Unnamed Product"}
              </h3>
              {formData.shortDesc && (
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-2 leading-relaxed">
                  {formData.shortDesc}
                </p>
              )}
            </div>

            <div className="space-y-3 p-5 rounded-2xl border border-gray-100 dark:border-slate-800 bg-white dark:bg-slate-900">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wider pb-2 border-b border-gray-100 dark:border-slate-800">
                Configuration Summary
              </p>

              <div className="flex justify-between items-center py-2 border-b border-gray-50 dark:border-slate-800 text-sm">
                <span className="text-gray-500 font-medium">Brand</span>
                <span className="font-semibold text-gray-900 dark:text-white">
                  {formData.brandId ? "Selected" : "Not Set"}
                </span>
              </div>

              <div className="flex justify-between items-center py-2 border-b border-gray-50 dark:border-slate-800 text-sm">
                <span className="text-gray-500 font-medium">Primary Category</span>
                <span className="font-semibold text-gray-900 dark:text-white">
                  {formData.categoryId ? "Selected" : "Not Set"}
                </span>
              </div>

              <div className="flex justify-between items-center py-2 border-b border-gray-50 dark:border-slate-800 text-sm">
                <span className="text-gray-500 font-medium">Secondary Category (Special)</span>
                <span className="font-semibold text-[#ca428b]">
                  {formData.secondaryCategoryId ? "Selected" : "None"}
                </span>
              </div>

              <div className="flex justify-between items-center py-2 border-b border-gray-50 dark:border-slate-800 text-sm">
                <span className="text-gray-500 font-medium">Skin Types</span>
                <span className="font-semibold text-gray-900 dark:text-white">
                  {formData.skinTypes?.length || 0} selected
                </span>
              </div>

              <div className="flex justify-between items-center py-2 border-b border-gray-50 dark:border-slate-800 text-sm">
                <span className="text-gray-500 font-medium">Skin Concerns</span>
                <span className="font-semibold text-gray-900 dark:text-white">
                  {formData.skinConcerns?.length || 0} selected
                </span>
              </div>

              <div className="flex justify-between items-center py-2 text-sm">
                <span className="text-gray-500 font-medium">Ingredients</span>
                <span className="font-semibold text-gray-900 dark:text-white">
                  {formData.ingredients?.length || 0} selected
                </span>
              </div>
            </div>

            {hasRichTextContent(formData.description) && (
              <div className="p-5 rounded-2xl border border-gray-100 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2">
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider pb-2 border-b border-gray-100 dark:border-slate-800">
                  Description Preview
                </p>
                <div className="max-h-56 overflow-y-auto pr-1 custom-scrollbar">
                  <RichTextViewer content={formData.description} />
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Thumbnail (5 cols) */}
          <div className="lg:col-span-5 flex flex-col">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
              Main Product Thumbnail
            </p>
            {formData.thumbleImage ? (
              <div className="relative w-full h-80 rounded-2xl overflow-hidden border border-gray-200 dark:border-slate-700 bg-gray-50/50 dark:bg-slate-800 flex items-center justify-center p-4 shadow-xs">
                <Image
                  src={formData.thumbleImage}
                  alt="Thumbnail preview"
                  fill
                  className="object-contain p-4"
                />
              </div>
            ) : (
              <div className="w-full h-80 rounded-2xl border-2 border-dashed border-gray-200 dark:border-slate-700 bg-gray-50/50 dark:bg-slate-900 flex flex-col items-center justify-center gap-2">
                <p className="text-sm font-semibold text-gray-400">No Image Uploaded</p>
                <p className="text-xs text-gray-400">Thumbnail will use default placeholder</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
