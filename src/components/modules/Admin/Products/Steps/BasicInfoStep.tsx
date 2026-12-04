import { Input } from"@/components/ui/input";
import { Label } from"@/components/ui/label";
import { Textarea } from"@/components/ui/textarea";
import { Button } from"@/components/ui/button";
import { Switch } from"@/components/ui/switch";
import { Separator } from"@/components/ui/separator";
import {
 Package, Hash, DollarSign, Image as ImageIcon, Plus, Upload, X, Tag,
 Building2, Folder, CheckCircle2
} from"lucide-react";
import Image from"next/image";
import { useState } from"react";
import { uploadMultipleImages } from"@/action/upload/upload.action";
import { toast } from"sonner";
import { cn } from"@/lib/utils";
import RichTextEditor from "@/components/ui/rich-text-editor";

interface BasicInfoStepProps {
 formData: any;
 setFormData: (data: any) => void;
 handleChange: (e: any) => void;
 handleSwitchChange: (name: string, checked: boolean) => void;
}

export default function BasicInfoStep({ formData, setFormData, handleChange, handleSwitchChange }: BasicInfoStepProps) {
 const [isUploading, setIsUploading] = useState(false);

 const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
 const file = e.target.files?.[0];
 if (!file) return;

 try {
 setIsUploading(true);
 const uploadData = new FormData();
 uploadData.append("images", file);

 const res = await uploadMultipleImages(uploadData);
 
 if (res?.success && res?.data?.urls?.length > 0) {
 setFormData({ ...formData, thumbleImage: res.data.urls[0] });
 toast.success("Image uploaded successfully");
 } else {
 throw new Error("Failed to upload image");
 }
 } catch (error) {
 toast.error("Failed to upload image");
 } finally {
 setIsUploading(false);
 }
 };

 const handleAddImageUrl = () => {
 const url = prompt("Enter image URL:");
 if (url && url.trim()) {
 setFormData({ ...formData, thumbleImage: url.trim() });
 }
 };

 return (
 <div className="space-y-8 animate-in fade-in duration-500">
  {/* Basic Information Card */}
  <div className="bg-white dark:bg-slate-900 p-6 sm:p-7 rounded-2xl border border-gray-200/80 dark:border-slate-800 shadow-xs space-y-5">
    <div className="flex items-center gap-3 pb-3 border-b border-gray-100 dark:border-slate-800">
      <div className="h-10 w-10 rounded-xl bg-pink-50 dark:bg-pink-950/40 text-[#ca428b] flex items-center justify-center border border-pink-100 dark:border-pink-900/40 shrink-0">
        <Package className="h-5 w-5" />
      </div>
      <div>
        <h2 className="text-base sm:text-lg font-bold text-gray-900 dark:text-white">Basic Information</h2>
        <p className="text-xs text-gray-500 dark:text-gray-400">Primary Product Details (Name, descriptions, and slug)</p>
      </div>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
      <div className="space-y-1.5">
        <Label htmlFor="name" className="text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
          Product Name <span className="text-rose-500">*</span>
        </Label>
        <Input
          id="name"
          name="name"
          value={formData.name}
          onChange={handleChange}
          placeholder="e.g. Advanced Snail 96 Mucin Power Essence"
          required
          className="h-11 bg-white dark:bg-slate-800/60 rounded-xl border-gray-200 dark:border-slate-700 text-sm focus:border-[#ca428b] focus:ring-1 focus:ring-[#ca428b]"
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="slug" className="text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
          Slug (URL Address)
        </Label>
        <div className="relative group/input">
          <Hash className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            id="slug"
            name="slug"
            value={formData.slug}
            onChange={handleChange}
            placeholder="auto-generated-or-custom-slug"
            className="h-11 pl-10 bg-white dark:bg-slate-800/60 rounded-xl border-gray-200 dark:border-slate-700 text-sm focus:border-[#ca428b] focus:ring-1 focus:ring-[#ca428b]"
          />
        </div>
      </div>
    </div>

    <div className="space-y-1.5">
      <Label htmlFor="shortDesc" className="text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
        Short Description (Summary)
      </Label>
      <Textarea
        id="shortDesc"
        name="shortDesc"
        value={formData.shortDesc}
        onChange={handleChange}
        placeholder="Brief summary for listings and search results..."
        rows={2}
        className="bg-white dark:bg-slate-800/60 rounded-xl border-gray-200 dark:border-slate-700 text-sm focus:border-[#ca428b] focus:ring-1 focus:ring-[#ca428b]"
      />
    </div>

    <div className="space-y-1.5">
      <Label className="text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
        Full Description
      </Label>
      <p className="text-[11px] text-gray-500 dark:text-gray-400">
        Format headings, lists, links, colors, and paragraphs — your exact formatting will appear on the product page.
      </p>
      <RichTextEditor
        value={formData.description}
        onChange={(value) => setFormData((prev: any) => ({ ...prev, description: value }))}
        placeholder="Complete description of the product benefits, how to use, texture, etc..."
        minHeight={240}
      />
    </div>

    <div className="space-y-1.5">
      <Label htmlFor="longDesc" className="text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
        Detailed Specifications (Optional)
      </Label>
      <Textarea
        id="longDesc"
        name="longDesc"
        value={formData.longDesc}
        onChange={handleChange}
        placeholder="Additional details, volume, packaging specifications..."
        rows={3}
        className="bg-white dark:bg-slate-800/60 rounded-xl border-gray-200 dark:border-slate-700 text-sm focus:border-[#ca428b] focus:ring-1 focus:ring-[#ca428b]"
      />
    </div>
  </div>



      {/* 2. Pricing & Stock Card */}
      <div className="bg-white dark:bg-slate-900 p-6 sm:p-7 rounded-2xl border border-gray-200/80 dark:border-slate-800 shadow-xs space-y-5">
        <div className="flex items-center gap-3 pb-3 border-b border-gray-100 dark:border-slate-800">
          <div className="h-10 w-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 flex items-center justify-center border border-emerald-100 dark:border-emerald-900/40 shrink-0">
            <DollarSign className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold text-gray-900 dark:text-white">Pricing & Stock</h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">Set regular price, discount percentage, and inventory stock</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="space-y-1.5">
            <Label htmlFor="price" className="text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
              Base Price (৳) <span className="text-rose-500">*</span>
            </Label>
            <Input
              id="price"
              name="price"
              type="number"
              step="0.01"
              value={formData.price}
              onChange={handleChange}
              placeholder="0.00"
              required
              className="h-11 bg-white dark:bg-slate-800/60 rounded-xl border-gray-200 dark:border-slate-700 text-sm focus:border-[#ca428b] focus:ring-1 focus:ring-[#ca428b]"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="discount" className="text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
              Discount (%)
            </Label>
            <Input
              id="discount"
              name="discount"
              type="number"
              step="0.01"
              value={formData.discount}
              onChange={handleChange}
              placeholder="0"
              className="h-11 bg-white dark:bg-slate-800/60 rounded-xl border-gray-200 dark:border-slate-700 text-sm focus:border-[#ca428b] focus:ring-1 focus:ring-[#ca428b]"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="stock" className="text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
              Available Stock <span className="text-rose-500">*</span>
            </Label>
            <Input
              id="stock"
              name="stock"
              type="number"
              value={formData.stock}
              onChange={handleChange}
              placeholder="0"
              required
              className="h-11 bg-white dark:bg-slate-800/60 rounded-xl border-gray-200 dark:border-slate-700 text-sm focus:border-[#ca428b] focus:ring-1 focus:ring-[#ca428b]"
            />
          </div>
        </div>
      </div>

      {/* 3. Main Thumbnail Image Card */}
      <div className="bg-white dark:bg-slate-900 p-6 sm:p-7 rounded-2xl border border-gray-200/80 dark:border-slate-800 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-100 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-pink-50 dark:bg-pink-950/40 text-[#ca428b] flex items-center justify-center border border-pink-100 dark:border-pink-900/40 shrink-0">
              <ImageIcon className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-gray-900 dark:text-white">
                Main Thumbnail <span className="text-rose-500">*</span>
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">Primary product image displayed in product cards and search</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={handleAddImageUrl}
              className="h-9 px-3.5 rounded-lg font-medium text-xs border-gray-200 dark:border-slate-700 hover:bg-gray-50 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5 mr-1.5" />
              Add Image URL
            </Button>
            <Button
              type="button"
              onClick={() => document.getElementById("image-upload")?.click()}
              className="h-9 px-3.5 rounded-lg font-medium text-xs bg-[#ca428b] hover:bg-[#b03577] text-white shadow-xs cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5 mr-1.5" />
              Upload Image
            </Button>
            <Input
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
              id="image-upload"
              disabled={isUploading}
            />
          </div>
        </div>

        <div className="w-full">
          {formData.thumbleImage ? (
            <div className="relative group w-full max-w-md mx-auto h-72 rounded-2xl overflow-hidden border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800/40 shadow-xs">
              <Image
                src={formData.thumbleImage}
                alt="Thumbnail preview"
                fill
                className="object-contain p-2"
              />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <Button
                  type="button"
                  variant="destructive"
                  className="h-10 w-10 rounded-full shadow-md cursor-pointer"
                  onClick={() => setFormData({ ...formData, thumbleImage: "" })}
                  title="Remove image"
                >
                  <X className="h-5 w-5" />
                </Button>
              </div>
            </div>
          ) : (
            <div
              className="w-full h-56 rounded-2xl border-2 border-dashed border-gray-200 dark:border-slate-700 bg-gray-50/50 dark:bg-slate-800/20 hover:bg-pink-50/30 hover:border-[#ca428b]/50 cursor-pointer flex flex-col items-center justify-center transition-all duration-200 p-6 text-center"
              onClick={() => document.getElementById("image-upload")?.click()}
            >
              {isUploading ? (
                <div className="flex flex-col items-center gap-3">
                  <div className="relative w-12 h-12">
                    <div className="absolute inset-0 rounded-full border-4 border-gray-200 dark:border-slate-700"></div>
                    <div className="absolute inset-0 rounded-full border-4 border-[#ca428b] border-t-transparent animate-spin"></div>
                  </div>
                  <p className="text-xs font-semibold text-[#ca428b] animate-pulse">Uploading Image...</p>
                </div>
              ) : (
                <>
                  <div className="h-14 w-14 rounded-2xl bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 flex items-center justify-center shadow-xs mb-3">
                    <Upload className="h-6 w-6 text-gray-400 group-hover:text-[#ca428b]" />
                  </div>
                  <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-200 mb-1">
                    Click to upload thumbnail or drag & drop
                  </h3>
                  <p className="text-xs text-gray-400">PNG, JPG, WEBP up to 5MB</p>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* 4. Product Flags & Status Card */}
      <div className="bg-white dark:bg-slate-900 p-6 sm:p-7 rounded-2xl border border-gray-200/80 dark:border-slate-800 shadow-xs space-y-5">
        <div className="flex items-center gap-3 pb-3 border-b border-gray-100 dark:border-slate-800">
          <div className="h-10 w-10 rounded-xl bg-violet-50 dark:bg-violet-950/40 text-violet-600 flex items-center justify-center border border-violet-100 dark:border-violet-900/40 shrink-0">
            <Tag className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold text-gray-900 dark:text-white">Product Flags & Status</h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">Badges and visibility settings for store promotions</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          {[
            { id: "isNew", label: "New Arrival", color: "data-[state=checked]:!bg-blue-600" },
            { id: "isFeatured", label: "Featured Product", color: "data-[state=checked]:!bg-amber-500" },
            { id: "isTrending", label: "Trending", color: "data-[state=checked]:!bg-violet-600" },
            { id: "isBestSeller", label: "Best Seller", color: "data-[state=checked]:!bg-rose-500" },
            { id: "isStock", label: "In Stock", color: "data-[state=checked]:!bg-emerald-600" },
          ].map((flag) => {
            const isActive = (formData as any)[flag.id];
            return (
              <div
                key={flag.id}
                className={cn(
                  "flex items-center justify-between p-3.5 rounded-xl border transition-colors",
                  isActive
                    ? "bg-pink-50/40 dark:bg-pink-950/20 border-pink-200 dark:border-pink-900/40"
                    : "bg-gray-50/60 dark:bg-slate-800/40 border-gray-200/70 dark:border-slate-700/60"
                )}
              >
                <Label htmlFor={flag.id} className="text-xs font-semibold text-gray-700 dark:text-gray-300 cursor-pointer flex-1">
                  {flag.label}
                </Label>
                <Switch
                  id={flag.id}
                  checked={isActive}
                  onCheckedChange={(checked) => handleSwitchChange(flag.id, checked)}
                  className={flag.color}
                />
              </div>
            );
          })}

          <div
            className={cn(
              "flex items-center justify-between p-3.5 rounded-xl border transition-colors",
              formData.isActive
                ? "bg-emerald-50/40 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900/40"
                : "bg-gray-50/60 dark:bg-slate-800/40 border-gray-200/70 dark:border-slate-700/60"
            )}
          >
            <div className="flex items-center gap-2">
              <span className={cn("h-2 w-2 rounded-full", formData.isActive ? "bg-emerald-500" : "bg-gray-400")} />
              <Label htmlFor="isActive" className="text-xs font-semibold text-gray-700 dark:text-gray-300 cursor-pointer">
                Status: {formData.isActive ? "Active (Visible)" : "Inactive (Hidden)"}
              </Label>
            </div>
            <Switch
              id="isActive"
              checked={formData.isActive}
              onCheckedChange={(checked) => handleSwitchChange("isActive", checked)}
              className="data-[state=checked]:!bg-emerald-600"
            />
          </div>
        </div>
      </div>

 </div>
 );
}
