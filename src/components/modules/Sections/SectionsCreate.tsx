// components/section/CreateSectionForm.tsx
"use client";

import React, { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Plus,
  Upload,
  Loader2,
  Trash2,
  LayoutGrid,
  Settings2,
  CheckCircle2,
  Info,
  Sparkles,
} from "lucide-react";
import { SECTION_TYPE } from "@/types/section.interface";
import { createSection } from "@/action/section/section.action";
import { toast } from "sonner";

const createSchema = z.object({
  type: z.nativeEnum(SECTION_TYPE),
  title: z.string().optional(),
  description: z.string().optional(),
  icons: z.string().optional(),
  link: z.string().url().optional().or(z.literal("")),
  ctaText: z.string().optional(),
  isVisible: z.boolean().default(true).optional(),
  primaryColor: z.string().optional(),
  secondaryColor: z.string().optional(),
});

interface CreateSectionFormProps {
  onSuccess?: () => void;
  onCancel?: () => void;
  isModal?: boolean;
}

export default function CreateSectionForm({
  onSuccess,
  onCancel,
  isModal = false,
}: CreateSectionFormProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const form = useForm<z.infer<typeof createSchema>>({
    resolver: zodResolver(createSchema),
    defaultValues: {
      type: SECTION_TYPE.HERO,
      title: "",
      description: "",
      icons: "",
      link: "",
      ctaText: "",
      isVisible: true,
      primaryColor: "",
      secondaryColor: "",
    },
  });

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const newFiles = Array.from(files);

    const validFiles = newFiles.filter((file) => {
      const validTypes = [
        "image/jpeg",
        "image/png",
        "image/webp",
        "image/gif",
        "image/svg+xml",
      ];
      const maxSize = 5 * 1024 * 1024;

      if (!validTypes.includes(file.type)) {
        toast.error(
          `Invalid file type: ${file.name}. Please upload images only.`,
        );
        return false;
      }

      if (file.size > maxSize) {
        toast.error(`File too large: ${file.name}. Maximum size is 5MB.`);
        return false;
      }

      return true;
    });

    setSelectedFiles((prev) => [...prev, ...validFiles]);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleRemoveFile = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const files = Array.from(e.dataTransfer.files);

    const validFiles = files.filter((file) => {
      const validTypes = [
        "image/jpeg",
        "image/png",
        "image/webp",
        "image/gif",
        "image/svg+xml",
      ];
      const maxSize = 5 * 1024 * 1024;

      if (!validTypes.includes(file.type)) {
        toast.error(
          `Invalid file type: ${file.name}. Please upload images only.`,
        );
        return false;
      }

      if (file.size > maxSize) {
        toast.error(`File too large: ${file.name}. Maximum size is 5MB.`);
        return false;
      }

      return true;
    });

    setSelectedFiles((prev) => [...prev, ...validFiles]);
  };

  const handleSubmit = async (values: z.infer<typeof createSchema>) => {
    if (selectedFiles.length === 0) {
      toast.error("Please select at least one image");
      return;
    }

    setIsLoading(true);

    try {
      const formData = new FormData();

      Object.entries(values).forEach(([key, value]) => {
        if (value === undefined || value === "") return;

        if (key === "isVisible") {
          formData.append(key, String(value));
        } else {
          formData.append(key, String(value));
        }
      });

      selectedFiles.forEach((file) => {
        formData.append("images", file);
      });

      const result = await createSection(formData);
      if (result?.success || result?.id || result?.data?.id) {
        toast.success("Section created successfully!");
        form.reset();
        setSelectedFiles([]);
        if (onSuccess) {
          onSuccess();
        } else {
          router.push("/");
          router.refresh();
        }
      } else {
        toast.error("Failed to create section. Please try again.");
      }
    } catch (error) {
      console.error("Error creating section:", error);
      toast.error("Failed to create section. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const getTypeDescription = (type: SECTION_TYPE) => {
    switch (type) {
      case SECTION_TYPE.HERO:
        return "Main banner section displayed at the top of the homepage";
      case SECTION_TYPE.PROMOTIONAL:
        return "Promotional banners and special seasonal offers";
      case SECTION_TYPE.BENEFITS:
        return "Showcase customer benefits or brand highlights";
      case SECTION_TYPE.NEW_ARRIVALS:
        return "Highlight new arrivals or curated visual blocks";
      default:
        return "";
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  return (
    <div className={isModal ? "w-full" : "w-full max-w-5xl mx-auto p-4 md:p-6"}>
      <div
        className={
          isModal
            ? "w-full"
            : "bg-white rounded-3xl border border-slate-200/80 shadow-xs p-6 md:p-8"
        }
      >
        {/* Standalone Header (hidden inside modal since DialogHeader shows it) */}
        {!isModal && (
          <div className="flex items-center gap-3.5 pb-6 mb-6 border-b border-slate-100">
            <div className="h-12 w-12 rounded-2xl bg-pink-50 border border-pink-100 flex items-center justify-center text-[#ca428b] shrink-0">
              <LayoutGrid className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                Create Image Section
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                Upload section banners for your storefront. Only section type and at least one image are required.
              </p>
            </div>
          </div>
        )}

        <Form {...form}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              form.handleSubmit(handleSubmit)(e);
            }}
            className="space-y-6"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left Column: Section Type & Image Uploader */}
              <div className="lg:col-span-7 space-y-5">
                {/* Section Type Panel */}
                <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 md:p-5">
                  <FormField
                    control={form.control}
                    name="type"
                    render={({ field }) => (
                      <FormItem className="space-y-2.5">
                        <div className="flex items-center gap-2">
                          <Settings2 className="h-4 w-4 text-[#ca428b]" />
                          <FormLabel className="text-xs font-bold uppercase tracking-wider text-slate-600 m-0">
                            Section Type *
                          </FormLabel>
                        </div>
                        <Select
                          onValueChange={field.onChange}
                          value={field.value}
                        >
                          <FormControl>
                            <SelectTrigger className="w-full h-10 bg-white border-slate-200 rounded-xl font-semibold text-sm text-slate-900 focus:ring-[#ca428b]/25">
                              <SelectValue placeholder="Select section type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent className="rounded-xl">
                            <SelectItem
                              value={SECTION_TYPE.HERO}
                              className="font-medium text-sm"
                            >
                              Hero Banner
                            </SelectItem>
                            <SelectItem
                              value={SECTION_TYPE.PROMOTIONAL}
                              className="font-medium text-sm"
                            >
                              Promotional
                            </SelectItem>
                            <SelectItem
                              value={SECTION_TYPE.BENEFITS}
                              className="font-medium text-sm"
                            >
                              Benefits
                            </SelectItem>
                            <SelectItem
                              value={SECTION_TYPE.NEW_ARRIVALS}
                              className="font-medium text-sm"
                            >
                              New Arrivals
                            </SelectItem>
                          </SelectContent>
                        </Select>
                        <div className="flex items-center gap-1.5 text-xs text-slate-500">
                          <Info className="h-3.5 w-3.5 text-[#ca428b] shrink-0" />
                          <span>{getTypeDescription(field.value)}</span>
                        </div>
                        <FormMessage className="text-xs text-rose-500 font-medium" />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Images Upload Panel */}
                <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 md:p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Upload className="h-4 w-4 text-[#ca428b]" />
                      <FormLabel className="text-xs font-bold uppercase tracking-wider text-slate-600 m-0">
                        Section Images *
                      </FormLabel>
                    </div>
                    <span className="text-xs font-semibold text-[#ca428b] bg-pink-50 border border-pink-100 px-2.5 py-0.5 rounded-full">
                      {selectedFiles.length} image
                      {selectedFiles.length !== 1 ? "s" : ""} selected
                    </span>
                  </div>

                  {/* Drop Zone */}
                  <div
                    className="group border-2 border-dashed border-slate-300/90 hover:border-[#ca428b] rounded-2xl p-5 text-center cursor-pointer transition-all bg-white hover:bg-pink-50/20"
                    onClick={() => fileInputRef.current?.click()}
                    onDragOver={handleDragOver}
                    onDrop={handleDrop}
                  >
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleFileSelect}
                      accept="image/*"
                      multiple
                      className="hidden"
                    />
                    <div className="flex flex-col items-center gap-2.5">
                      <div className="h-12 w-12 rounded-2xl bg-pink-50 border border-pink-100 flex items-center justify-center text-[#ca428b] group-hover:scale-105 transition-transform">
                        <Upload className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-700 group-hover:text-[#ca428b] transition-colors">
                          Click or drag &amp; drop images here
                        </p>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          JPG, PNG, WEBP, GIF, SVG · Max 5MB per image
                        </p>
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="rounded-xl h-8 px-4 border-pink-200 text-[#ca428b] hover:bg-pink-50 text-xs font-semibold cursor-pointer mt-1"
                        onClick={(e) => {
                          e.stopPropagation();
                          fileInputRef.current?.click();
                        }}
                      >
                        <Plus className="h-3.5 w-3.5 mr-1.5" />
                        Browse Files
                      </Button>
                    </div>
                  </div>

                  {/* Image Previews */}
                  {selectedFiles.length > 0 && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-1">
                      {selectedFiles.map((file, index) => (
                        <div
                          key={index}
                          className="relative group aspect-[4/3] rounded-xl overflow-hidden border border-slate-200 bg-white shadow-2xs"
                        >
                          <img
                            src={URL.createObjectURL(file)}
                            alt={`Preview ${index + 1}`}
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-black/55 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center p-2">
                            <Button
                              type="button"
                              size="icon"
                              variant="destructive"
                              className="h-8 w-8 rounded-full mb-1.5 cursor-pointer"
                              onClick={() => handleRemoveFile(index)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                            <p className="text-[10px] font-medium text-white text-center line-clamp-1">
                              {file.name}
                            </p>
                            <p className="text-[10px] text-white/75">
                              {formatFileSize(file.size)}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  <p className="text-[11px] text-slate-500 flex items-center gap-1.5">
                    <Info className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                    The first uploaded image is used as the primary display banner.
                  </p>
                </div>
              </div>

              {/* Right Column: Optional Metadata */}
              <div className="lg:col-span-5">
                <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 md:p-5 space-y-4 h-full">
                  <div className="flex items-center gap-2 pb-1 border-b border-slate-200/70">
                    <Sparkles className="h-4 w-4 text-[#ca428b]" />
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                      Optional Details
                    </h3>
                  </div>

                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem className="space-y-1.5">
                        <FormLabel className="text-xs font-semibold text-slate-700">
                          Title (Optional)
                        </FormLabel>
                        <FormControl>
                          <Input
                            placeholder="e.g. Summer Skincare Sale"
                            {...field}
                            className="h-10 bg-white border-slate-200 rounded-xl text-sm focus-visible:ring-[#ca428b]/25"
                          />
                        </FormControl>
                        <FormMessage className="text-xs text-rose-500" />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="ctaText"
                    render={({ field }) => (
                      <FormItem className="space-y-1.5">
                        <FormLabel className="text-xs font-semibold text-slate-700">
                          CTA Button Text (Optional)
                        </FormLabel>
                        <FormControl>
                          <Input
                            placeholder="e.g. Shop Now"
                            {...field}
                            className="h-10 bg-white border-slate-200 rounded-xl text-sm focus-visible:ring-[#ca428b]/25"
                          />
                        </FormControl>
                        <FormMessage className="text-xs text-rose-500" />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="link"
                    render={({ field }) => (
                      <FormItem className="space-y-1.5">
                        <FormLabel className="text-xs font-semibold text-slate-700">
                          Link URL (Optional)
                        </FormLabel>
                        <FormControl>
                          <Input
                            placeholder="https://gloryshoppingbd.com/product"
                            {...field}
                            className="h-10 bg-white border-slate-200 rounded-xl text-sm focus-visible:ring-[#ca428b]/25"
                          />
                        </FormControl>
                        <FormMessage className="text-xs text-rose-500" />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem className="space-y-1.5">
                        <FormLabel className="text-xs font-semibold text-slate-700">
                          Description (Optional)
                        </FormLabel>
                        <FormControl>
                          <textarea
                            className="flex min-h-[84px] w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ca428b]/25 resize-none"
                            placeholder="Brief description about this section..."
                            {...field}
                          />
                        </FormControl>
                        <FormMessage className="text-xs text-rose-500" />
                      </FormItem>
                    )}
                  />
                </div>
              </div>
            </div>

            {/* Clean Footer Action Bar */}
            <div className="pt-4 border-t border-slate-100 flex flex-col-reverse sm:flex-row items-center justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => (onCancel ? onCancel() : router.back())}
                disabled={isLoading}
                className="w-full sm:w-auto rounded-xl h-10 px-5 border-slate-200 text-slate-600 hover:bg-slate-50 font-semibold cursor-pointer"
              >
                Cancel
              </Button>

              <Button
                type="button"
                onClick={() => {
                  form.trigger().then((isValid) => {
                    if (isValid && selectedFiles.length > 0) {
                      form.handleSubmit(handleSubmit)();
                    } else if (selectedFiles.length === 0) {
                      toast.error("Please select at least one image");
                    }
                  });
                }}
                disabled={isLoading}
                className="w-full sm:w-auto rounded-xl h-10 font-bold text-white shadow-md shadow-pink-500/20 cursor-pointer disabled:opacity-50 whitespace-nowrap"
                style={{
                  background:
                    "linear-gradient(135deg, #ca428b 0%, #db2777 100%)",
                  paddingLeft: "22px",
                  paddingRight: "22px",
                }}
              >
                {isLoading ? (
                  <span className="flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Creating...
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4" />
                    Create Image Section
                  </span>
                )}
              </Button>
            </div>

            {/* Hidden submit button for form validation */}
            <button type="submit" style={{ display: "none" }} />
          </form>
        </Form>
      </div>
    </div>
  );
}
