import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Image as ImageIcon, Plus, Trash2, Upload, X, Box, Loader2 } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { uploadMultipleImages } from "@/action/upload/upload.action";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface VariantsStepProps {
  formData: any;
  setFormData: (data: any) => void;
}

export default function VariantsStep({ formData, setFormData }: VariantsStepProps) {
  const [uploadingVariantIndex, setUploadingVariantIndex] = useState<number | null>(null);

  const addVariant = () => {
    setFormData({
      ...formData,
      variants: [
        ...formData.variants,
        { sku: "", size: "", price: "", stock: "", lowStockThreshold: "5", images: [] },
      ],
    });
  };

  const removeVariant = (index: number) => {
    const newVariants = [...formData.variants];
    newVariants.splice(index, 1);
    setFormData({ ...formData, variants: newVariants });
  };

  const handleVariantChange = (index: number, field: string, value: any) => {
    const newVariants = [...formData.variants];
    newVariants[index] = { ...newVariants[index], [field]: value };
    setFormData({ ...formData, variants: newVariants });
  };

  const handleVariantImageUpload = async (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    try {
      setUploadingVariantIndex(index);
      const uploadData = new FormData();
      for (let i = 0; i < files.length; i++) {
        uploadData.append("images", files[i]);
      }

      const res = await uploadMultipleImages(uploadData);

      if (res?.success && Array.isArray(res?.data?.urls) && res.data.urls.length > 0) {
        const newVariants = [...formData.variants];
        const currentImages = Array.isArray(newVariants[index].images) ? newVariants[index].images : [];
        newVariants[index] = {
          ...newVariants[index],
          images: [...currentImages, ...res.data.urls],
        };
        setFormData({ ...formData, variants: newVariants });
        toast.success(`${res.data.urls.length} image(s) uploaded successfully`);
      } else {
        throw new Error(res?.message || "Failed to upload images");
      }
    } catch (error: any) {
      console.error("Variant image upload failed:", error);
      toast.error(error?.message || "Failed to upload variant images");
    } finally {
      setUploadingVariantIndex(null);
      if (e.target) {
        e.target.value = "";
      }
    }
  };

  const removeVariantImage = (variantIndex: number, imageIndex: number) => {
    const newVariants = [...formData.variants];
    const currentImages = [...(newVariants[variantIndex].images || [])];
    currentImages.splice(imageIndex, 1);
    newVariants[variantIndex] = {
      ...newVariants[variantIndex],
      images: currentImages,
    };
    setFormData({ ...formData, variants: newVariants });
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 sm:p-7 rounded-2xl border border-gray-200/80 dark:border-slate-800 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-pink-50 dark:bg-pink-950/40 text-[#ca428b] flex items-center justify-center border border-pink-100 dark:border-pink-900/40 shrink-0">
            <Box className="h-5 w-5 text-[#ca428b]" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold text-gray-900 dark:text-white">Product Variants</h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">Add different sizes, volumes, shades or packaging options (optional)</p>
          </div>
        </div>
        <button
          type="button"
          onClick={addVariant}
          style={{ backgroundColor: "#ca428b", color: "#ffffff" }}
          className="inline-flex items-center justify-center gap-1.5 px-4 h-10 rounded-xl font-bold text-xs shadow-xs hover:opacity-90 transition-opacity cursor-pointer shrink-0"
        >
          <Plus className="h-4 w-4 stroke-[3]" />
          Add Variant
        </button>
      </div>

      {formData.variants.length === 0 ? (
        <div className="text-center py-12 bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-gray-200 dark:border-slate-700 p-8 flex flex-col items-center justify-center">
          <div className="h-16 w-16 rounded-2xl bg-pink-50 dark:bg-pink-950/40 text-[#ca428b] flex items-center justify-center mb-4 border border-pink-100 dark:border-pink-900/40">
            <Box className="h-8 w-8 text-[#ca428b]" />
          </div>
          <h3 className="text-base font-bold text-gray-900 dark:text-white mb-1.5">No Variants Added Yet</h3>
          <p className="text-xs text-gray-500 dark:text-gray-400 max-w-md mx-auto mb-6">
            If this product comes in different sizes, volumes (e.g. 30ml, 50ml, 100ml) or shades, click the button below to add your first variant. If this product does not have variants, you can simply click &quot;Next&quot; below.
          </p>
          <button
            type="button"
            onClick={addVariant}
            style={{ backgroundColor: "#ca428b", color: "#ffffff" }}
            className="inline-flex items-center justify-center gap-2 px-6 h-11 rounded-xl font-bold text-sm shadow-md shadow-pink-500/20 hover:opacity-90 transition-all active:scale-98 cursor-pointer"
          >
            <Plus className="h-4 w-4 stroke-[3]" />
            + Add Product Variant
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {formData.variants.map((variant: any, index: number) => (
            <div
              key={variant.id || index}
              className="bg-white dark:bg-slate-900 p-6 sm:p-7 rounded-2xl border border-gray-200/80 dark:border-slate-800 shadow-xs space-y-5 relative"
            >
              <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-gray-900 dark:text-white">Variant #{index + 1}</h3>
                  {variant.sku && (
                    <span className="text-[11px] font-mono font-medium px-2 py-0.5 rounded-md bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-300">
                      {variant.sku}
                    </span>
                  )}
                </div>
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  onClick={() => removeVariant(index)}
                  className="h-8 px-3 rounded-lg text-xs cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5 mr-1" />
                  Remove
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">SKU *</Label>
                  <Input
                    value={variant.sku}
                    onChange={(e) => handleVariantChange(index, "sku", e.target.value)}
                    placeholder="e.g. HA-SERUM-30ML"
                    required
                    className="h-11 bg-white dark:bg-slate-800/60 rounded-xl border border-gray-200 dark:border-slate-700 text-sm font-normal"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">Size/Type *</Label>
                  <Input
                    value={variant.size}
                    onChange={(e) => handleVariantChange(index, "size", e.target.value)}
                    placeholder="e.g. 30ml"
                    required
                    className="h-11 bg-white dark:bg-slate-800/60 rounded-xl border border-gray-200 dark:border-slate-700 text-sm font-normal"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">Price (৳) *</Label>
                  <Input
                    type="number"
                    step="0.01"
                    value={variant.price}
                    onChange={(e) => handleVariantChange(index, "price", e.target.value)}
                    placeholder="0.00"
                    required
                    className="h-11 bg-white dark:bg-slate-800/60 rounded-xl border border-gray-200 dark:border-slate-700 text-sm font-normal"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">Stock *</Label>
                  <Input
                    type="number"
                    value={variant.stock}
                    onChange={(e) => handleVariantChange(index, "stock", e.target.value)}
                    placeholder="0"
                    required
                    className="h-11 bg-white dark:bg-slate-800/60 rounded-xl border border-gray-200 dark:border-slate-700 text-sm font-normal"
                  />
                </div>
              </div>

              {/* Variant Images */}
              <div className="pt-3 border-t border-gray-100 dark:border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider flex items-center gap-1.5">
                      <ImageIcon className="h-3.5 w-3.5" />
                      Variant Specific Images
                    </Label>
                    <p className="text-[11px] text-gray-500 mt-0.5">
                      Upload multiple images for this variant (JPG, JPEG, PNG, WEBP)
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => document.getElementById(`variant-image-${index}`)?.click()}
                    disabled={uploadingVariantIndex === index}
                    className="h-8 rounded-lg text-xs font-medium cursor-pointer"
                  >
                    {uploadingVariantIndex === index ? (
                      <>
                        <Loader2 className="h-3 w-3 mr-1.5 animate-spin" />
                        Uploading...
                      </>
                    ) : (
                      <>
                        <Upload className="h-3 w-3 mr-1.5" />
                        Add Images
                      </>
                    )}
                  </Button>
                  <Input
                    type="file"
                    multiple
                    accept="image/jpeg,image/jpg,image/png,image/webp"
                    onChange={(e) => handleVariantImageUpload(index, e)}
                    className="hidden"
                    id={`variant-image-${index}`}
                  />
                </div>

                {Array.isArray(variant.images) && variant.images.length > 0 && (
                  <div className="flex flex-wrap gap-3 pt-1">
                    {variant.images.map((img: string, imgIdx: number) => (
                      <div
                        key={imgIdx}
                        className="relative group w-20 h-20 rounded-xl overflow-hidden border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800"
                      >
                        <Image
                          src={img}
                          alt={`Variant ${index + 1} Image ${imgIdx + 1}`}
                          fill
                          className="object-contain p-1"
                        />
                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <Button
                            type="button"
                            variant="destructive"
                            size="icon"
                            className="h-7 w-7 rounded-full cursor-pointer shadow-md"
                            onClick={() => removeVariantImage(index, imgIdx)}
                          >
                            <X className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}

          <div className="flex justify-center pt-2">
            <button
              type="button"
              onClick={addVariant}
              style={{ backgroundColor: "#ca428b", color: "#ffffff" }}
              className="inline-flex items-center justify-center gap-2 px-6 h-11 rounded-xl font-bold text-sm shadow-md shadow-pink-500/20 hover:opacity-90 transition-all active:scale-98 cursor-pointer"
            >
              <Plus className="h-4 w-4 stroke-[3]" />
              + Add Another Variant
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
