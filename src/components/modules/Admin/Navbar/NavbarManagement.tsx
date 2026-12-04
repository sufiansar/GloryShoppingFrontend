"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Card,
  CardContent,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  ArrowDown,
  ArrowUp,
  Check,
  CheckCircle2,
  Database,
  Edit,
  ExternalLink,
  Eye,
  EyeOff,
  FolderTree,
  Layers,
  Link2,
  Loader2,
  Menu,
  Plus,
  RefreshCw,
  Search,
  Tag,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import {
  FIXED_NAV_MENUS,
  NavbarItemRecord,
  NavMenuType,
} from "@/lib/navbarConfig";
import {
  createNavbarItemAction,
  deleteNavbarItemAction,
  getAdminNavbarItems,
  reorderNavbarItemsAction,
  seedDefaultNavbarItemsAction,
  updateNavbarItemAction,
} from "@/action/navbar/navbar.action";
import { fetchAllCategories } from "@/action/categories/categories.action";
import { getAllBrandsComplete } from "@/action/brand/brand.action";

interface CategoryOption {
  id: string;
  name: string;
  slug: string;
}

interface BrandOption {
  id: string;
  name: string;
  slug: string;
}

type LinkSourceMode = "category" | "brand" | "custom";

export function NavbarManagement() {
  const editableMenus = useMemo(
    () => FIXED_NAV_MENUS.filter((m) => m.allowSubItems),
    [],
  );

  const [selectedMenuType, setSelectedMenuType] =
    useState<NavMenuType>("SKINCARE");
  const [items, setItems] = useState<NavbarItemRecord[]>([]);
  const [isInitialized, setIsInitialized] = useState<boolean>(true);
  const [loading, setLoading] = useState<boolean>(true);
  const [seeding, setSeeding] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Quick picker reference lists
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [brands, setBrands] = useState<BrandOption[]>([]);
  const [optionSearch, setOptionSearch] = useState<string>("");

  // Create / Edit modal state
  const [dialogOpen, setDialogOpen] = useState<boolean>(false);
  const [editingItem, setEditingItem] = useState<NavbarItemRecord | null>(null);
  const [sourceMode, setSourceMode] = useState<LinkSourceMode>("category");
  const [formMenuType, setFormMenuType] = useState<NavMenuType>("SKINCARE");
  const [formTitle, setFormTitle] = useState<string>("");
  const [formHref, setFormHref] = useState<string>("");
  const [formDescription, setFormDescription] = useState<string>("");
  const [formIsActive, setFormIsActive] = useState<boolean>(true);
  const [submitting, setSubmitting] = useState<boolean>(false);

  // Delete confirmation modal state
  const [deleteTarget, setDeleteTarget] = useState<NavbarItemRecord | null>(
    null,
  );
  const [deleting, setDeleting] = useState<boolean>(false);

  const loadNavbarData = async (autoSeedIfEmpty = true) => {
    setLoading(true);
    try {
      const res = await getAdminNavbarItems();
      if (!res.success && !res.isInitialized && res.items.length === 0) {
        setIsInitialized(false);
        setItems([]);
        if (res.message) {
          toast.error(res.message);
        }
        return;
      }

      if (!res.isInitialized && autoSeedIfEmpty) {
        setSeeding(true);
        const seedRes = await seedDefaultNavbarItemsAction("if-empty");
        setSeeding(false);
        if (seedRes?.success && Array.isArray(seedRes?.data?.items)) {
          setItems(seedRes.data.items);
          setIsInitialized(true);
          toast.success(
            `Imported ${seedRes.data.insertedCount} live navigation items into database`,
          );
          return;
        }
      }

      setIsInitialized(res.isInitialized);
      setItems(res.items);
    } catch (error) {
      console.error("Failed to load navbar items:", error);
      toast.error("Failed to load navbar items");
    } finally {
      setLoading(false);
    }
  };

  const loadCategoriesAndBrands = async () => {
    try {
      const [catRes, brandRes] = await Promise.all([
        fetchAllCategories("limit=1000"),
        getAllBrandsComplete(),
      ]);

      const rawCats = catRes?.data?.data || catRes?.data || [];
      if (Array.isArray(rawCats)) {
        setCategories(
          rawCats
            .filter((c: any) => c?.id && c?.name && c?.slug)
            .map((c: any) => ({ id: c.id, name: c.name, slug: c.slug })),
        );
      }

      const rawBrands = brandRes?.data || [];
      if (Array.isArray(rawBrands)) {
        setBrands(
          rawBrands
            .filter((b: any) => b?.id && b?.name && b?.slug)
            .map((b: any) => ({ id: b.id, name: b.name, slug: b.slug })),
        );
      }
    } catch (err) {
      console.error("Error loading categories/brands for navbar picker:", err);
    }
  };

  useEffect(() => {
    loadNavbarData(true);
    loadCategoriesAndBrands();
  }, []);

  const countsByMenu = useMemo(() => {
    const counts: Record<string, { total: number; active: number }> = {};
    for (const def of editableMenus) {
      counts[def.menuType] = { total: 0, active: 0 };
    }
    for (const item of items) {
      if (!counts[item.menuType]) {
        counts[item.menuType] = { total: 0, active: 0 };
      }
      counts[item.menuType].total += 1;
      if (item.isActive) counts[item.menuType].active += 1;
    }
    return counts;
  }, [items, editableMenus]);

  const activeMenuDefinition = useMemo(
    () =>
      editableMenus.find((m) => m.menuType === selectedMenuType) ||
      editableMenus[0],
    [editableMenus, selectedMenuType],
  );

  const itemsForSelectedMenu = useMemo(() => {
    return items
      .filter((item) => item.menuType === selectedMenuType)
      .sort((a, b) => a.order - b.order);
  }, [items, selectedMenuType]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return itemsForSelectedMenu;
    return itemsForSelectedMenu.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.href.toLowerCase().includes(q),
    );
  }, [itemsForSelectedMenu, searchQuery]);

  const filteredCategories = useMemo(() => {
    const q = optionSearch.trim().toLowerCase();
    if (!q) return categories;
    return categories.filter(
      (c) =>
        c.name.toLowerCase().includes(q) || c.slug.toLowerCase().includes(q),
    );
  }, [categories, optionSearch]);

  const filteredBrands = useMemo(() => {
    const q = optionSearch.trim().toLowerCase();
    if (!q) return brands;
    return brands.filter(
      (b) =>
        b.name.toLowerCase().includes(q) || b.slug.toLowerCase().includes(q),
    );
  }, [brands, optionSearch]);

  const totalActiveLinks = useMemo(
    () => items.filter((i) => i.isActive).length,
    [items],
  );

  const openCreateDialog = () => {
    setEditingItem(null);
    setFormMenuType(selectedMenuType);
    setSourceMode(selectedMenuType === "BRAND" ? "brand" : "category");
    setFormTitle("");
    setFormHref("");
    setFormDescription("");
    setFormIsActive(true);
    setOptionSearch("");
    setDialogOpen(true);
  };

  const openEditDialog = (item: NavbarItemRecord) => {
    setEditingItem(item);
    setFormMenuType(item.menuType);
    setSourceMode(item.href.includes("/categorys/brand/") ? "brand" : "category");
    setFormTitle(item.title);
    setFormHref(item.href);
    setFormDescription(item.description || "");
    setFormIsActive(item.isActive);
    setOptionSearch("");
    setDialogOpen(true);
  };

  const handleSelectCategory = (cat: CategoryOption) => {
    setFormTitle(cat.name);
    setFormHref(`/categorys/${cat.slug}`);
  };

  const handleSelectBrand = (brand: BrandOption) => {
    setFormTitle(brand.name);
    setFormHref(`/categorys/brand/${brand.slug}`);
  };

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    const title = formTitle.trim();
    const href = formHref.trim();

    if (!title) {
      toast.error("Please enter a display title");
      return;
    }
    if (!href) {
      toast.error("Please enter or select a destination URL path");
      return;
    }

    setSubmitting(true);
    try {
      if (editingItem) {
        const res = await updateNavbarItemAction(editingItem.id, {
          menuType: formMenuType,
          title,
          href,
          description: formDescription.trim() || null,
          isActive: formIsActive,
        });

        if (res?.success && res?.data) {
          setItems((prev) =>
            prev.map((it) => (it.id === editingItem.id ? res.data : it)),
          );
          setSelectedMenuType(formMenuType);
          setDialogOpen(false);
          toast.success(`Updated "${title}" successfully`);
        } else {
          toast.error(res?.message || "Failed to update navbar item");
        }
      } else {
        const res = await createNavbarItemAction({
          menuType: formMenuType,
          title,
          href,
          description: formDescription.trim() || null,
          isActive: formIsActive,
        });

        if (res?.success && res?.data) {
          setItems((prev) => [...prev, res.data]);
          setIsInitialized(true);
          setSelectedMenuType(formMenuType);
          setDialogOpen(false);
          toast.success(`Added "${title}" successfully`);
        } else {
          toast.error(res?.message || "Failed to add navbar item");
        }
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleActive = async (item: NavbarItemRecord) => {
    const nextActive = !item.isActive;
    setItems((prev) =>
      prev.map((it) =>
        it.id === item.id ? { ...it, isActive: nextActive } : it,
      ),
    );

    const res = await updateNavbarItemAction(item.id, { isActive: nextActive });
    if (res?.success) {
      toast.success(
        nextActive
          ? `"${item.title}" is now visible on navbar`
          : `"${item.title}" is now hidden from navbar`,
      );
    } else {
      setItems((prev) =>
        prev.map((it) =>
          it.id === item.id ? { ...it, isActive: item.isActive } : it,
        ),
      );
      toast.error(res?.message || "Failed to update visibility");
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await deleteNavbarItemAction(deleteTarget.id);
      if (res?.success) {
        setItems((prev) => prev.filter((it) => it.id !== deleteTarget.id));
        toast.success(`Deleted "${deleteTarget.title}" from navbar`);
        setDeleteTarget(null);
      } else {
        toast.error(res?.message || "Failed to delete navbar item");
      }
    } finally {
      setDeleting(false);
    }
  };

  const handleMoveItem = async (
    itemId: string,
    direction: "up" | "down",
  ) => {
    const ordered = [...itemsForSelectedMenu];
    const index = ordered.findIndex((i) => i.id === itemId);
    if (index === -1) return;

    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= ordered.length) return;

    const [moved] = ordered.splice(index, 1);
    ordered.splice(targetIndex, 0, moved);

    const reindexed = ordered.map((it, idx) => ({ ...it, order: idx }));
    const reindexedMap = new Map(reindexed.map((it) => [it.id, it]));

    setItems((prev) => prev.map((it) => reindexedMap.get(it.id) || it));

    const res = await reorderNavbarItemsAction(
      reindexed.map((it) => ({ id: it.id, order: it.order })),
    );
    if (!res?.success) {
      toast.error(res?.message || "Failed to save new order");
      loadNavbarData(false);
    }
  };

  const handleImportDefaults = async (mode: "if-empty" | "append-missing") => {
    setSeeding(true);
    try {
      const res = await seedDefaultNavbarItemsAction(mode);
      if (res?.success && res?.data) {
        setItems(res.data.items || []);
        setIsInitialized(true);
        toast.success(
          res.data.insertedCount > 0
            ? `Imported ${res.data.insertedCount} default navbar items`
            : "All default items are already synced",
        );
      } else {
        toast.error(res?.message || "Failed to import default items");
      }
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-pink-50 border border-pink-100 flex items-center justify-center text-[#ca428b] shrink-0">
              <Menu className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-black tracking-tight text-slate-900">
                Navbar Menu Management
              </h1>
              <p className="text-slate-500 text-sm font-medium mt-0.5">
                Parent menus remain fixed. Manage, add, reorder, or hide dropdown links per menu type.
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="outline"
            onClick={() => handleImportDefaults("append-missing")}
            disabled={seeding || loading}
            className="rounded-xl h-11 px-4 border-slate-200 cursor-pointer"
          >
            {seeding ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Database className="w-4 h-4 mr-2 text-slate-600" />
            )}
            Sync Default Items
          </Button>
          <Button
            variant="outline"
            onClick={() => loadNavbarData(false)}
            disabled={loading}
            className="rounded-xl h-11 px-4 border-slate-200 cursor-pointer"
          >
            <RefreshCw
              className={`w-4 h-4 mr-2 text-slate-600 ${loading ? "animate-spin" : ""}`}
            />
            Refresh
          </Button>
          <Button
            onClick={openCreateDialog}
            className="rounded-xl h-11 px-5 font-bold shadow-lg shadow-pink-500/20 text-white cursor-pointer"
            style={{
              background: "linear-gradient(135deg, #ca428b, #db2777)",
            }}
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Menu Item
          </Button>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="rounded-3xl border border-slate-100 shadow-xs bg-white">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-pink-50 flex items-center justify-center text-[#ca428b] shrink-0">
              <Layers className="w-6 h-6" />
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Fixed Parent Menus
              </p>
              <div className="flex items-baseline gap-2 mt-0.5">
                <h3 className="text-2xl font-black text-slate-900">
                  {editableMenus.length}
                </h3>
                <span className="text-xs font-medium text-slate-400">
                  + HOME
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-3xl border border-slate-100 shadow-xs bg-white">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-600 shrink-0">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Total Active Links
              </p>
              <div className="flex items-baseline gap-2 mt-0.5">
                <h3 className="text-2xl font-black text-slate-900">
                  {totalActiveLinks}
                </h3>
                <span className="text-xs font-medium text-slate-400">
                  of {items.length} total
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-3xl border border-slate-100 shadow-xs bg-white">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-purple-50 flex items-center justify-center text-purple-600 shrink-0">
              <FolderTree className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Selected Menu
              </p>
              <div className="flex items-baseline gap-2 mt-0.5">
                <h3 className="text-lg font-black text-slate-900 truncate">
                  {activeMenuDefinition.title}
                </h3>
                <span className="text-xs font-semibold text-[#ca428b] shrink-0">
                  ({itemsForSelectedMenu.length})
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Database Not Yet Seeded Notice */}
      {!loading && !isInitialized && (
        <Card className="rounded-3xl border border-amber-200 bg-amber-50/80 shadow-xs">
          <CardContent className="p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-amber-950">
                Live Fallback Mode Active — Database Needs Initial Sync
              </h3>
              <p className="text-xs text-amber-800 leading-relaxed max-w-2xl">
                Your live storefront is currently serving the built-in menu links safely with zero downtime. Click{" "}
                <strong>Import Current Menu Items</strong> to populate your database table and start editing from here.
              </p>
            </div>
            <Button
              onClick={() => handleImportDefaults("if-empty")}
              disabled={seeding}
              className="rounded-xl h-10 px-5 font-bold bg-amber-600 hover:bg-amber-700 text-white shrink-0 cursor-pointer shadow-sm"
            >
              {seeding ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Database className="w-4 h-4 mr-2" />
              )}
              Import Current Menu Items
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Fixed Parent Menu Type Selector */}
      <Card className="rounded-3xl border border-slate-100 shadow-xs bg-white overflow-hidden">
        <CardContent className="p-5 space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-slate-800">
                Select Parent Menu Type
              </h2>
              <p className="text-xs text-slate-500">
                Choose a fixed storefront category tab to view, reorder, or customize its dropdown links.
              </p>
            </div>
            <Badge
              variant="outline"
              className="rounded-full px-3 py-1 text-xs font-medium text-slate-500 border-slate-200 bg-slate-50"
            >
              HOME (/) is fixed with no dropdown
            </Badge>
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            {editableMenus.map((def) => {
              const isSelected = def.menuType === selectedMenuType;
              const stat = countsByMenu[def.menuType] || {
                total: 0,
                active: 0,
              };

              return (
                <button
                  key={def.menuType}
                  type="button"
                  onClick={() => {
                    setSelectedMenuType(def.menuType);
                    setSearchQuery("");
                  }}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold transition-all cursor-pointer border whitespace-nowrap ${
                    isSelected
                      ? "text-white border-transparent shadow-md shadow-pink-500/20"
                      : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-pink-50/60 hover:text-[#ca428b] hover:border-pink-200"
                  }`}
                  style={
                    isSelected
                      ? { background: "linear-gradient(135deg, #ca428b, #db2777)" }
                      : undefined
                  }
                >
                  <span>{def.title}</span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                      isSelected
                        ? "bg-white/20 text-white"
                        : "bg-white text-slate-600 border border-slate-200"
                    }`}
                  >
                    {stat.active}
                  </span>
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Active Menu Items Table Card */}
      <Card className="rounded-3xl border border-slate-100 shadow-xs bg-white overflow-hidden">
        <div className="p-5 md:p-6 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h2 className="text-lg font-black text-slate-900">
                {activeMenuDefinition.title}
              </h2>
              <Badge
                variant="secondary"
                className="rounded-full font-mono text-xs bg-pink-50 text-[#ca428b] border border-pink-100"
              >
                {activeMenuDefinition.href}
              </Badge>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              {activeMenuDefinition.description} • Showing{" "}
              <span className="font-semibold text-slate-700">
                {filteredItems.length}
              </span>{" "}
              of {itemsForSelectedMenu.length} items
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={`Search in ${activeMenuDefinition.title}...`}
                className="pl-10 h-11 rounded-2xl border-slate-200 text-sm"
              />
            </div>

            <Button
              type="button"
              onClick={openCreateDialog}
              variant="outline"
              className="h-11 rounded-2xl px-4 border-pink-200 text-[#ca428b] hover:bg-pink-50 hover:text-[#b5377b] font-semibold cursor-pointer shrink-0"
            >
              <Plus className="w-4 h-4 mr-1.5" />
              Add to {activeMenuDefinition.title}
            </Button>
          </div>
        </div>

        <CardContent className="p-0">
          {loading ? (
            <div className="py-16 flex flex-col items-center justify-center text-slate-500 gap-3">
              <Loader2 className="w-8 h-8 animate-spin text-[#ca428b]" />
              <p className="text-sm font-semibold">Loading navigation items...</p>
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="py-16 text-center space-y-3 px-4 flex flex-col items-center">
              <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400">
                <Menu className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-slate-800">
                  {searchQuery
                    ? `No matching links in ${activeMenuDefinition.title}`
                    : `No dropdown items in ${activeMenuDefinition.title}`}
                </h3>
                <p className="text-xs text-slate-500 max-w-sm">
                  {searchQuery
                    ? `Try a different keyword or clear the search filter.`
                    : `Add categories, brands, or custom routes to display under ${activeMenuDefinition.title}.`}
                </p>
              </div>
              {!searchQuery && (
                <Button
                  size="sm"
                  onClick={openCreateDialog}
                  className="rounded-xl mt-2 bg-[#ca428b] hover:bg-[#b5377b] text-white cursor-pointer"
                >
                  <Plus className="w-4 h-4 mr-1.5" />
                  Add First Item
                </Button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-slate-50/70">
                  <TableRow>
                    <TableHead className="w-28 font-bold text-xs uppercase tracking-wider text-slate-500">
                      Order
                    </TableHead>
                    <TableHead className="font-bold text-xs uppercase tracking-wider text-slate-500">
                      Display Title
                    </TableHead>
                    <TableHead className="font-bold text-xs uppercase tracking-wider text-slate-500">
                      Destination Route
                    </TableHead>
                    <TableHead className="w-36 font-bold text-xs uppercase tracking-wider text-slate-500 text-center">
                      Visibility
                    </TableHead>
                    <TableHead className="w-28 font-bold text-xs uppercase tracking-wider text-slate-500 text-right">
                      Actions
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredItems.map((item) => {
                    const fullIndex = itemsForSelectedMenu.findIndex(
                      (i) => i.id === item.id,
                    );
                    const isFirst = fullIndex === 0;
                    const isLast = fullIndex === itemsForSelectedMenu.length - 1;

                    return (
                      <TableRow
                        key={item.id}
                        className={`transition-colors ${
                          !item.isActive
                            ? "bg-slate-50/70 opacity-65"
                            : "hover:bg-pink-50/20"
                        }`}
                      >
                        <TableCell>
                          <div className="inline-flex items-center gap-1 bg-slate-100/80 rounded-xl p-1">
                            <span className="text-[11px] font-bold text-slate-500 px-1.5 min-w-6 text-center">
                              {fullIndex + 1}
                            </span>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7 rounded-lg hover:bg-white cursor-pointer"
                              disabled={isFirst || Boolean(searchQuery)}
                              onClick={() => handleMoveItem(item.id, "up")}
                              title="Move up"
                            >
                              <ArrowUp className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7 rounded-lg hover:bg-white cursor-pointer"
                              disabled={isLast || Boolean(searchQuery)}
                              onClick={() => handleMoveItem(item.id, "down")}
                              title="Move down"
                            >
                              <ArrowDown className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </TableCell>

                        <TableCell>
                          <div className="font-semibold text-slate-900 text-sm">
                            {item.title}
                          </div>
                          {item.description && (
                            <div className="text-xs text-slate-400 truncate max-w-xs mt-0.5">
                              {item.description}
                            </div>
                          )}
                        </TableCell>

                        <TableCell>
                          <a
                            href={item.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs font-mono text-slate-600 hover:text-[#ca428b] bg-slate-100 hover:bg-pink-50 px-2.5 py-1.5 rounded-lg transition-colors"
                          >
                            <span>{item.href}</span>
                            <ExternalLink className="h-3 w-3 shrink-0" />
                          </a>
                        </TableCell>

                        <TableCell>
                          <div className="flex items-center justify-center gap-2">
                            <Switch
                              checked={item.isActive}
                              onCheckedChange={() => handleToggleActive(item)}
                            />
                            <span
                              className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                                item.isActive
                                  ? "bg-emerald-50 text-emerald-700"
                                  : "bg-slate-200 text-slate-600"
                              }`}
                            >
                              {item.isActive ? (
                                <>
                                  <Eye className="w-3 h-3" />
                                  Live
                                </>
                              ) : (
                                <>
                                  <EyeOff className="w-3 h-3" />
                                  Hidden
                                </>
                              )}
                            </span>
                          </div>
                        </TableCell>

                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 rounded-xl text-slate-600 hover:text-[#ca428b] hover:bg-pink-50 cursor-pointer"
                              onClick={() => openEditDialog(item)}
                              title="Edit item"
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 rounded-xl text-red-500 hover:text-red-700 hover:bg-red-50 cursor-pointer"
                              onClick={() => setDeleteTarget(item)}
                              title="Delete item"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Clean 2-Column Add / Edit Modal (fits comfortably without outer scrolling) */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-3xl p-0 overflow-hidden rounded-3xl border border-slate-200 gap-0">
          <DialogHeader className="px-6 py-4 border-b border-slate-100 bg-slate-50/70">
            <DialogTitle className="text-lg font-black text-slate-900">
              {editingItem ? "Edit Navbar Item" : "Add New Navbar Item"}
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500">
              Pick an existing Category or Brand on the right to auto-fill, or enter custom details on the left.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmitForm}>
            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Left Column: Form Fields */}
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <Label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Parent Menu Type
                  </Label>
                  <Select
                    value={formMenuType}
                    onValueChange={(val) => setFormMenuType(val as NavMenuType)}
                  >
                    <SelectTrigger className="h-10 rounded-xl border-slate-200 font-semibold text-sm">
                      <SelectValue placeholder="Select parent menu" />
                    </SelectTrigger>
                    <SelectContent>
                      {editableMenus.map((def) => (
                        <SelectItem key={def.menuType} value={def.menuType}>
                          {def.title} ({def.href})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label
                    htmlFor="nav-item-title"
                    className="text-xs font-bold uppercase tracking-wider text-slate-500"
                  >
                    Display Title *
                  </Label>
                  <Input
                    id="nav-item-title"
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    placeholder="e.g. Facewash or Anua"
                    className="h-10 rounded-xl border-slate-200"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <Label
                    htmlFor="nav-item-href"
                    className="text-xs font-bold uppercase tracking-wider text-slate-500"
                  >
                    Destination URL Path *
                  </Label>
                  <Input
                    id="nav-item-href"
                    value={formHref}
                    onChange={(e) => setFormHref(e.target.value)}
                    placeholder="/categorys/facewash"
                    className="h-10 rounded-xl border-slate-200 font-mono text-sm"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <Label
                    htmlFor="nav-item-desc"
                    className="text-xs font-bold uppercase tracking-wider text-slate-500"
                  >
                    Description (Optional)
                  </Label>
                  <Input
                    id="nav-item-desc"
                    value={formDescription}
                    onChange={(e) => setFormDescription(e.target.value)}
                    placeholder="Short optional note"
                    className="h-10 rounded-xl border-slate-200"
                  />
                </div>

                <div className="flex items-center justify-between rounded-2xl border border-slate-200 p-3.5 bg-slate-50/70">
                  <div className="space-y-0.5">
                    <Label className="text-sm font-semibold text-slate-800">
                      Visible on Navbar
                    </Label>
                    <p className="text-xs text-slate-500">
                      Show this item in storefront dropdown
                    </p>
                  </div>
                  <Switch
                    checked={formIsActive}
                    onCheckedChange={setFormIsActive}
                  />
                </div>
              </div>

              {/* Right Column: Searchable Category / Brand Quick Picker */}
              <div className="flex flex-col space-y-3">
                <Label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Quick Pick Target Link
                </Label>

                <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-slate-100">
                  <button
                    type="button"
                    onClick={() => {
                      setSourceMode("category");
                      setOptionSearch("");
                    }}
                    className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      sourceMode === "category"
                        ? "bg-white text-[#ca428b] shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    <FolderTree className="w-3.5 h-3.5" />
                    Category
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSourceMode("brand");
                      setOptionSearch("");
                    }}
                    className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      sourceMode === "brand"
                        ? "bg-white text-[#ca428b] shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    <Tag className="w-3.5 h-3.5" />
                    Brand
                  </button>
                  <button
                    type="button"
                    onClick={() => setSourceMode("custom")}
                    className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      sourceMode === "custom"
                        ? "bg-white text-[#ca428b] shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    <Link2 className="w-3.5 h-3.5" />
                    Custom
                  </button>
                </div>

                {sourceMode === "custom" ? (
                  <div className="flex-1 rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-4 flex flex-col justify-center space-y-2.5 text-xs text-slate-600">
                    <p className="font-bold text-slate-800">
                      Custom Route Tips
                    </p>
                    <p>Type any title & internal path on the left:</p>
                    <ul className="space-y-1.5 font-mono text-[11px] text-slate-500">
                      <li className="bg-white px-2.5 py-1.5 rounded-lg border border-slate-100">
                        /product
                      </li>
                      <li className="bg-white px-2.5 py-1.5 rounded-lg border border-slate-100">
                        /categorys/skin-care-combo
                      </li>
                      <li className="bg-white px-2.5 py-1.5 rounded-lg border border-slate-100">
                        /categorys/brand/cosrx
                      </li>
                    </ul>
                  </div>
                ) : (
                  <div className="flex-1 rounded-2xl border border-slate-200 bg-slate-50/60 p-3 flex flex-col space-y-2.5">
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <Input
                        value={optionSearch}
                        onChange={(e) => setOptionSearch(e.target.value)}
                        placeholder={`Search ${sourceMode === "category" ? "categories" : "brands"}...`}
                        className="pl-8 h-9 text-xs bg-white rounded-xl border-slate-200"
                      />
                    </div>

                    <div className="h-56 overflow-y-auto space-y-1 pr-1">
                      {sourceMode === "category" ? (
                        filteredCategories.length === 0 ? (
                          <p className="text-xs text-slate-400 text-center py-10">
                            No matching categories found
                          </p>
                        ) : (
                          filteredCategories.map((cat) => {
                            const selected =
                              formHref === `/categorys/${cat.slug}`;
                            return (
                              <button
                                key={cat.id}
                                type="button"
                                onClick={() => handleSelectCategory(cat)}
                                className={`w-full text-left px-3 py-2 rounded-xl text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                                  selected
                                    ? "bg-pink-50 text-[#ca428b] font-bold border border-pink-200"
                                    : "hover:bg-white text-slate-700"
                                }`}
                              >
                                <span className="truncate flex items-center gap-1.5">
                                  {selected && (
                                    <Check className="w-3.5 h-3.5 shrink-0" />
                                  )}
                                  {cat.name}
                                </span>
                                <span className="text-[10px] text-slate-400 font-mono truncate max-w-36 shrink-0">
                                  /categorys/{cat.slug}
                                </span>
                              </button>
                            );
                          })
                        )
                      ) : filteredBrands.length === 0 ? (
                        <p className="text-xs text-slate-400 text-center py-10">
                          No matching brands found
                        </p>
                      ) : (
                        filteredBrands.map((brand) => {
                          const selected =
                            formHref === `/categorys/brand/${brand.slug}`;
                          return (
                            <button
                              key={brand.id}
                              type="button"
                              onClick={() => handleSelectBrand(brand)}
                              className={`w-full text-left px-3 py-2 rounded-xl text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                                selected
                                  ? "bg-pink-50 text-[#ca428b] font-bold border border-pink-200"
                                  : "hover:bg-white text-slate-700"
                              }`}
                            >
                              <span className="truncate flex items-center gap-1.5">
                                {selected && (
                                  <Check className="w-3.5 h-3.5 shrink-0" />
                                )}
                                {brand.name}
                              </span>
                              <span className="text-[10px] text-slate-400 font-mono truncate max-w-36 shrink-0">
                                /categorys/brand/{brand.slug}
                              </span>
                            </button>
                          );
                        })
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <DialogFooter className="px-6 py-4 border-t border-slate-100 bg-slate-50/70 flex items-center justify-end gap-2.5">
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
                disabled={submitting}
                className="rounded-xl h-10 px-5 cursor-pointer"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={submitting}
                className="rounded-xl h-10 px-6 font-bold text-white cursor-pointer shadow-md shadow-pink-500/20"
                style={{
                  background: "linear-gradient(135deg, #ca428b, #db2777)",
                }}
              >
                {submitting && (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                )}
                {editingItem ? "Save Changes" : "Add to Navbar"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Modal */}
      <Dialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
      >
        <DialogContent className="sm:max-w-md rounded-3xl border border-slate-200">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-slate-900">
              Remove Navbar Item?
            </DialogTitle>
            <DialogDescription className="text-sm text-slate-600">
              Are you sure you want to remove{" "}
              <span className="font-bold text-slate-900">
                {deleteTarget?.title}
              </span>{" "}
              (<code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">{deleteTarget?.href}</code>)
              from the live navigation bar? Products inside this category will remain untouched.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeleteTarget(null)}
              disabled={deleting}
              className="rounded-xl cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleConfirmDelete}
              disabled={deleting}
              className="rounded-xl font-bold cursor-pointer"
            >
              {deleting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Delete Item
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
