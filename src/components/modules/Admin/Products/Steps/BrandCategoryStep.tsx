import { Label } from "@/components/ui/label";
import { Building2, Folder, Tags, Check, ChevronsUpDown, PlusCircle } from "lucide-react";
import { useEffect, useState, useRef, useMemo } from "react";
import { getAllBrandsComplete, createBrand } from "@/action/brand/brand.action";
import { getAllCategoriesComplete, createCategoriesAction } from "@/action/categories/categories.action";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface BrandCategoryStepProps {
  formData: any;
  handleChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  setFormData?: (data: any) => void;
}

export default function BrandCategoryStep({ formData, setFormData }: BrandCategoryStepProps) {
  const [brands, setBrands] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Popover open states
  const [openBrand, setOpenBrand] = useState(false);
  const [openCategory, setOpenCategory] = useState(false);
  const [openSecondaryCategory, setOpenSecondaryCategory] = useState(false);

  // Controlled search queries for deterministic case-insensitive partial matching
  const [brandSearch, setBrandSearch] = useState("");
  const [categorySearch, setCategorySearch] = useState("");
  const [secondaryCategorySearch, setSecondaryCategorySearch] = useState("");

  // Dialog states
  const [showBrandForm, setShowBrandForm] = useState(false);
  const [showCategoryForm, setShowCategoryForm] = useState(false);
  const [isCreatingBrand, setIsCreatingBrand] = useState(false);
  const [isCreatingCategory, setIsCreatingCategory] = useState(false);

  // New Brand State
  const [newBrandName, setNewBrandName] = useState("");
  const [newBrandCountry, setNewBrandCountry] = useState("");
  const brandLogoRef = useRef<HTMLInputElement>(null);

  // New Category State
  const [newCategoryName, setNewCategoryName] = useState("");
  const [newCategoryDesc, setNewCategoryDesc] = useState("");
  const categoryImageRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [brandsRes, categoriesRes] = await Promise.all([
          getAllBrandsComplete(),
          getAllCategoriesComplete(),
        ]);

        if (brandsRes?.data) {
          setBrands(brandsRes.data);
        }
        if (categoriesRes?.data) {
          setCategories(categoriesRes.data);
        }
      } catch (error) {
        console.error("Failed to fetch brands or categories", error);
        toast.error("Failed to load brands or categories");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const filteredBrands = useMemo(() => {
    const q = brandSearch.trim().toLowerCase();
    if (!q) return brands;
    return brands.filter(
      (b) =>
        (b.name || "").toLowerCase().includes(q) ||
        (b.slug || "").toLowerCase().includes(q),
    );
  }, [brands, brandSearch]);

  const filteredCategories = useMemo(() => {
    const q = categorySearch.trim().toLowerCase();
    if (!q) return categories;
    return categories.filter(
      (c) =>
        (c.name || "").toLowerCase().includes(q) ||
        (c.slug || "").toLowerCase().includes(q),
    );
  }, [categories, categorySearch]);

  const filteredSecondaryCategories = useMemo(() => {
    const q = secondaryCategorySearch.trim().toLowerCase();
    return categories.filter((c) => {
      const isNotPrimary = c.id !== formData.categoryId;
      const isSpecial =
        (c.name || "").toLowerCase().includes("special") ||
        (c.slug && c.slug.toLowerCase().includes("special"));
      if (!isNotPrimary || !isSpecial) return false;
      if (!q) return true;
      return (
        (c.name || "").toLowerCase().includes(q) ||
        (c.slug || "").toLowerCase().includes(q)
      );
    });
  }, [categories, formData.categoryId, secondaryCategorySearch]);

  const handleCreateBrand = async () => {
    if (!newBrandName.trim()) {
      toast.error("Brand name is required");
      return;
    }
    try {
      setIsCreatingBrand(true);
      const payload = new FormData();
      payload.append("data", JSON.stringify({ name: newBrandName.trim(), country: newBrandCountry.trim() }));

      if (brandLogoRef.current?.files?.[0]) {
        payload.append("logo", brandLogoRef.current.files[0]);
      }

      const res = await createBrand(payload);
      if (res?.data?.id || res?.success) {
        const newItem = res.data || res;
        toast.success("Brand created successfully!");
        setBrands((prev) => [newItem, ...prev]);
        setFormData?.({ ...formData, brandId: newItem.id });
        setShowBrandForm(false);
        setNewBrandName("");
        setNewBrandCountry("");
        setBrandSearch("");
      } else {
        toast.error("Failed to create brand");
      }
    } catch (error) {
      console.error(error);
      toast.error("Failed to create brand");
    } finally {
      setIsCreatingBrand(false);
    }
  };

  const handleCreateCategory = async () => {
    if (!newCategoryName.trim()) {
      toast.error("Category name is required");
      return;
    }
    try {
      setIsCreatingCategory(true);
      const payload = new FormData();
      payload.append("name", newCategoryName.trim());
      payload.append("description", newCategoryDesc.trim());

      if (categoryImageRef.current?.files?.[0]) {
        payload.append("images", categoryImageRef.current.files[0]);
      }

      const res = await createCategoriesAction(payload);
      if (res?.data?.id || res?.success) {
        const newItem = res.data?.id ? res.data : res.data || res;
        toast.success("Category created successfully!");
        setCategories((prev) => [newItem, ...prev]);
        setFormData?.({ ...formData, categoryId: newItem.id });
        setShowCategoryForm(false);
        setNewCategoryName("");
        setNewCategoryDesc("");
        setCategorySearch("");
      } else {
        toast.error(res?.message || "Failed to create category");
      }
    } catch (error: any) {
      console.error(error);
      toast.error(error?.message || "Failed to create category");
    } finally {
      setIsCreatingCategory(false);
    }
  };

  const selectedBrand = brands.find((b) => b.id === formData.brandId);
  const selectedCategory = categories.find((c) => c.id === formData.categoryId);
  const selectedSecondaryCategory = categories.find((c) => c.id === formData.secondaryCategoryId);

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="bg-white dark:bg-slate-900 p-6 sm:p-7 rounded-2xl border border-gray-200/80 dark:border-slate-800 shadow-xs space-y-6">
        <div className="flex items-center gap-3 pb-3 border-b border-gray-100 dark:border-slate-800">
          <div className="h-10 w-10 rounded-xl bg-pink-50 dark:bg-pink-950/40 text-[#ca428b] flex items-center justify-center border border-pink-100 dark:border-pink-900/40 shrink-0">
            <Tags className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold text-gray-900 dark:text-white">Brand & Category</h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Select the manufacturer brand and product categories ({categories.length} categories loaded)
            </p>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center p-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-custom" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* BRAND SELECTION */}
            <div className="space-y-1.5 flex flex-col">
              <Label className="text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider flex items-center gap-2">
                <Building2 className="h-3.5 w-3.5 text-[#ca428b]" />
                Brand <span className="text-rose-500">*</span>
              </Label>
              <Popover
                open={openBrand}
                onOpenChange={(open) => {
                  setOpenBrand(open);
                  if (!open) setBrandSearch("");
                }}
              >
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={openBrand}
                    className="w-full h-11 px-4 bg-white dark:bg-slate-800/60 rounded-xl border border-gray-200 dark:border-slate-700 justify-between text-sm font-normal text-gray-800 dark:text-gray-200 cursor-pointer"
                  >
                    <span className="truncate">
                      {selectedBrand ? selectedBrand.name : formData.brandId ? "Selected Brand" : "Search brand..."}
                    </span>
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[var(--radix-popover-trigger-width)] min-w-[280px] p-0" align="start">
                  <Command shouldFilter={false}>
                    <CommandInput
                      placeholder="Type to search brand..."
                      value={brandSearch}
                      onValueChange={setBrandSearch}
                    />
                    <CommandList className="max-h-64">
                      {filteredBrands.length === 0 ? (
                        <CommandEmpty className="py-4 px-3">
                          <div className="flex flex-col items-center justify-center text-center">
                            <p className="mb-3 text-sm text-muted-foreground">
                              {brandSearch ? `No brand matching "${brandSearch}".` : "No brand found."}
                            </p>
                            <Button
                              type="button"
                              size="sm"
                              onClick={() => {
                                setNewBrandName(brandSearch.trim());
                                setOpenBrand(false);
                                setShowBrandForm(true);
                              }}
                            >
                              <PlusCircle className="mr-2 h-4 w-4" /> Create Brand
                            </Button>
                          </div>
                        </CommandEmpty>
                      ) : (
                        <CommandGroup>
                          {filteredBrands.map((b) => (
                            <CommandItem
                              key={b.id}
                              value={b.id}
                              onSelect={() => {
                                setFormData?.({ ...formData, brandId: b.id });
                                setOpenBrand(false);
                                setBrandSearch("");
                              }}
                              className="cursor-pointer"
                            >
                              <Check
                                className={cn(
                                  "mr-2 h-4 w-4 shrink-0",
                                  formData.brandId === b.id ? "opacity-100 text-[#ca428b]" : "opacity-0",
                                )}
                              />
                              <span className="truncate">{b.name}</span>
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      )}
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>

              <Dialog open={showBrandForm} onOpenChange={setShowBrandForm}>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Create New Brand</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label>Brand Name *</Label>
                      <Input
                        value={newBrandName}
                        onChange={(e) => setNewBrandName(e.target.value)}
                        placeholder="Enter brand name"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Country</Label>
                      <Input
                        value={newBrandCountry}
                        onChange={(e) => setNewBrandCountry(e.target.value)}
                        placeholder="e.g. Korea"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Brand Logo</Label>
                      <Input type="file" ref={brandLogoRef} accept="image/*" />
                    </div>
                    <div className="flex justify-end pt-4">
                      <Button onClick={handleCreateBrand} disabled={isCreatingBrand || !newBrandName.trim()}>
                        {isCreatingBrand ? "Creating..." : "Save Brand"}
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            {/* PRIMARY CATEGORY SELECTION */}
            <div className="space-y-1.5 flex flex-col">
              <Label className="text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider flex items-center gap-2">
                <Folder className="h-3.5 w-3.5 text-[#ca428b]" />
                Primary Category <span className="text-rose-500">*</span>
              </Label>
              <Popover
                open={openCategory}
                onOpenChange={(open) => {
                  setOpenCategory(open);
                  if (!open) setCategorySearch("");
                }}
              >
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={openCategory}
                    className="w-full h-11 px-4 bg-white dark:bg-slate-800/60 rounded-xl border border-gray-200 dark:border-slate-700 justify-between text-sm font-normal text-gray-800 dark:text-gray-200 cursor-pointer"
                  >
                    <span className="truncate">
                      {selectedCategory
                        ? selectedCategory.name
                        : formData.categoryId
                        ? "Selected Category"
                        : "Select a category..."}
                    </span>
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[var(--radix-popover-trigger-width)] min-w-[280px] p-0" align="start">
                  <Command shouldFilter={false}>
                    <CommandInput
                      placeholder="Search any category by name..."
                      value={categorySearch}
                      onValueChange={setCategorySearch}
                    />
                    <CommandList className="max-h-72">
                      {filteredCategories.length === 0 ? (
                        <CommandEmpty className="py-4 px-3">
                          <div className="flex flex-col items-center justify-center text-center">
                            <p className="mb-3 text-sm text-muted-foreground">
                              {categorySearch
                                ? `No category matching "${categorySearch}".`
                                : "No categories found."}
                            </p>
                            <Button
                              type="button"
                              size="sm"
                              onClick={() => {
                                setNewCategoryName(categorySearch.trim());
                                setOpenCategory(false);
                                setShowCategoryForm(true);
                              }}
                            >
                              <PlusCircle className="mr-2 h-4 w-4" /> Create Category
                            </Button>
                          </div>
                        </CommandEmpty>
                      ) : (
                        <CommandGroup>
                          {filteredCategories.map((c) => (
                            <CommandItem
                              key={c.id}
                              value={c.id}
                              onSelect={() => {
                                setFormData?.({ ...formData, categoryId: c.id });
                                setOpenCategory(false);
                                setCategorySearch("");
                              }}
                              className="cursor-pointer"
                            >
                              <Check
                                className={cn(
                                  "mr-2 h-4 w-4 shrink-0",
                                  formData.categoryId === c.id ? "opacity-100 text-[#ca428b]" : "opacity-0",
                                )}
                              />
                              <span className="truncate">{c.name}</span>
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      )}
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>

              <Dialog open={showCategoryForm} onOpenChange={setShowCategoryForm}>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Create New Category</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label>Category Name *</Label>
                      <Input
                        value={newCategoryName}
                        onChange={(e) => setNewCategoryName(e.target.value)}
                        placeholder="Enter category name"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Description</Label>
                      <Textarea
                        value={newCategoryDesc}
                        onChange={(e) => setNewCategoryDesc(e.target.value)}
                        placeholder="Category description"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Category Image</Label>
                      <Input type="file" ref={categoryImageRef} accept="image/*" />
                    </div>
                    <div className="flex justify-end pt-4">
                      <Button onClick={handleCreateCategory} disabled={isCreatingCategory || !newCategoryName.trim()}>
                        {isCreatingCategory ? "Creating..." : "Save Category"}
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            {/* SECONDARY CATEGORY SELECTION (OPTIONAL) */}
            <div className="space-y-1.5 flex flex-col md:col-span-2 pt-4 border-t border-gray-100 dark:border-slate-800">
              <div className="flex items-center justify-between">
                <Label className="text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider flex items-center gap-2">
                  <Folder className="h-3.5 w-3.5 text-[#ca428b]" />
                  Secondary Category <span className="text-xs text-[#ca428b] font-medium lowercase">(Special Category Only)</span>
                </Label>
                {formData.secondaryCategoryId && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setFormData?.({ ...formData, secondaryCategoryId: "" })}
                    className="h-7 px-2 text-xs text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                  >
                    Remove Secondary Category
                  </Button>
                )}
              </div>
              <Popover
                open={openSecondaryCategory}
                onOpenChange={(open) => {
                  setOpenSecondaryCategory(open);
                  if (!open) setSecondaryCategorySearch("");
                }}
              >
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={openSecondaryCategory}
                    className="w-full h-11 px-4 bg-white dark:bg-slate-800/60 rounded-xl border border-gray-200 dark:border-slate-700 justify-between text-sm font-normal text-gray-800 dark:text-gray-200 cursor-pointer"
                  >
                    <span className="truncate">
                      {selectedSecondaryCategory
                        ? selectedSecondaryCategory.name
                        : formData.secondaryCategoryId
                        ? "Selected Secondary Category"
                        : "Select special category (optional)..."}
                    </span>
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[var(--radix-popover-trigger-width)] min-w-[280px] p-0" align="start">
                  <Command shouldFilter={false}>
                    <CommandInput
                      placeholder="Search special category..."
                      value={secondaryCategorySearch}
                      onValueChange={setSecondaryCategorySearch}
                    />
                    <CommandList className="max-h-64">
                      {filteredSecondaryCategories.length === 0 ? (
                        <CommandEmpty className="py-4 px-3 text-center text-sm text-muted-foreground">
                          {secondaryCategorySearch
                            ? `No special category matching "${secondaryCategorySearch}".`
                            : "No special category found."}
                        </CommandEmpty>
                      ) : (
                        <CommandGroup>
                          {filteredSecondaryCategories.map((c) => (
                            <CommandItem
                              key={c.id}
                              value={c.id}
                              onSelect={() => {
                                setFormData?.({ ...formData, secondaryCategoryId: c.id });
                                setOpenSecondaryCategory(false);
                                setSecondaryCategorySearch("");
                              }}
                              className="cursor-pointer"
                            >
                              <Check
                                className={cn(
                                  "mr-2 h-4 w-4 shrink-0",
                                  formData.secondaryCategoryId === c.id ? "opacity-100 text-[#ca428b]" : "opacity-0",
                                )}
                              />
                              <span className="truncate">{c.name}</span>
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      )}
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
