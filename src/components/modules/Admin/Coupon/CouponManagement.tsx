"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
  Ticket,
  Plus,
  Search,
  Edit,
  Trash2,
  Copy,
  Check,
  Percent,
  Coins,
  Calendar,
  Users,
  Package,
  Loader2,
  RefreshCw,
  AlertCircle,
  Clock,
  CheckCircle2,
  XCircle,
  Sparkles,
  Globe,
  Layers,
  ArrowRight,
  Tag,
  SlidersHorizontal,
} from "lucide-react";
import { toast } from "sonner";
import {
  getAllCouponsAction,
  createCouponAction,
  updateCouponAction,
  deleteCouponAction,
  toggleCouponStatusAction,
} from "@/action/coupon/coupon.action";
import { getAllProducts } from "@/action/product/product.action";
import { ICoupon, PromotionType } from "@/types/coupon.interface";

export function CouponManagement() {
  const [coupons, setCoupons] = useState<ICoupon[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState<string>("ALL");
  const [filterStatus, setFilterStatus] = useState<string>("ALL");

  // Dialog State
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState<ICoupon | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // Form Fields State
  const [formData, setFormData] = useState({
    code: "",
    description: "",
    discountType: "PERCENTAGE" as PromotionType,
    discountValue: 0,
    minPurchaseAmount: "",
    maxDiscountAmount: "",
    startDate: "",
    expiryDate: "",
    usageLimit: "",
    perUserLimit: "1",
    isActive: true,
    isAllProducts: true,
    productIds: [] as string[],
  });

  // Products list for picker
  const [availableProducts, setAvailableProducts] = useState<
    Array<{ id: string; name: string; price: number; thumbleImage?: string }>
  >([]);
  const [isLoadingProducts, setIsLoadingProducts] = useState(false);
  const [productSearch, setProductSearch] = useState("");

  const baseColor = "oklch(52.801% 0.15987 344.323)";

  const fetchCoupons = async () => {
    setIsLoading(true);
    try {
      const res = await getAllCouponsAction("limit=100&sortBy=createdAt&sortOrder=desc");
      if (res.success && Array.isArray(res.data)) {
        setCoupons(res.data);
      } else {
        toast.error(res.message || "Failed to load coupons");
      }
    } catch (err: any) {
      toast.error(err?.message || "Error fetching coupons");
    } finally {
      setIsLoading(false);
    }
  };

  const loadProducts = async () => {
    if (availableProducts.length > 0) return;
    setIsLoadingProducts(true);
    try {
      const res = await getAllProducts("limit=100&isActive=true");
      if (res?.data && Array.isArray(res.data)) {
        setAvailableProducts(res.data);
      }
    } catch (err) {
      console.error("Failed to load products for picker", err);
    } finally {
      setIsLoadingProducts(false);
    }
  };

  const generateRandomCode = () => {
    const prefixes = ["SAVE", "OFFER", "GLORY", "FLASH", "DEAL", "SPECIAL", "VIP"];
    const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
    const num = [10, 15, 20, 25, 30, 50, 100, 200][Math.floor(Math.random() * 8)];
    setFormData((prev) => ({ ...prev, code: `${prefix}${num}` }));
  };

  const handleSelectAllProducts = () => {
    setFormData((prev) => ({
      ...prev,
      productIds: availableProducts.map((p) => p.id),
    }));
  };

  const handleClearAllProducts = () => {
    setFormData((prev) => ({
      ...prev,
      productIds: [],
    }));
  };

  useEffect(() => {
    fetchCoupons();
  }, []);

  const openCreateDialog = () => {
    setEditingCoupon(null);
    setFormData({
      code: "",
      description: "",
      discountType: "PERCENTAGE",
      discountValue: 10,
      minPurchaseAmount: "",
      maxDiscountAmount: "",
      startDate: "",
      expiryDate: "",
      usageLimit: "",
      perUserLimit: "1",
      isActive: true,
      isAllProducts: true,
      productIds: [],
    });
    loadProducts();
    setIsDialogOpen(true);
  };

  const openEditDialog = (coupon: ICoupon) => {
    setEditingCoupon(coupon);
    setFormData({
      code: coupon.code,
      description: coupon.description || "",
      discountType: coupon.discountType,
      discountValue: coupon.discountValue,
      minPurchaseAmount:
        coupon.minPurchaseAmount !== null ? String(coupon.minPurchaseAmount) : "",
      maxDiscountAmount:
        coupon.maxDiscountAmount !== null ? String(coupon.maxDiscountAmount) : "",
      startDate: coupon.startDate
        ? new Date(coupon.startDate).toISOString().slice(0, 16)
        : "",
      expiryDate: coupon.expiryDate
        ? new Date(coupon.expiryDate).toISOString().slice(0, 16)
        : "",
      usageLimit: coupon.usageLimit !== null ? String(coupon.usageLimit) : "",
      perUserLimit:
        coupon.perUserLimit !== null ? String(coupon.perUserLimit) : "1",
      isActive: coupon.isActive,
      isAllProducts: coupon.isAllProducts,
      productIds: coupon.products ? coupon.products.map((p) => p.productId) : [],
    });
    loadProducts();
    setIsDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.code.trim()) {
      toast.error("Coupon code is required");
      return;
    }

    if (formData.discountValue <= 0) {
      toast.error("Discount value must be greater than 0");
      return;
    }

    if (
      formData.discountType === "PERCENTAGE" &&
      formData.discountValue > 100
    ) {
      toast.error("Percentage discount cannot exceed 100%");
      return;
    }

    if (!formData.isAllProducts && formData.productIds.length === 0) {
      toast.error("Please select at least one product or set to 'All Products'");
      return;
    }

    setIsSubmitting(true);

    const payload: any = {
      code: formData.code.trim().toUpperCase(),
      description: formData.description.trim() || null,
      discountType: formData.discountType,
      discountValue: Number(formData.discountValue),
      minPurchaseAmount: formData.minPurchaseAmount
        ? Number(formData.minPurchaseAmount)
        : null,
      maxDiscountAmount: formData.maxDiscountAmount
        ? Number(formData.maxDiscountAmount)
        : null,
      startDate: formData.startDate ? new Date(formData.startDate).toISOString() : null,
      expiryDate: formData.expiryDate ? new Date(formData.expiryDate).toISOString() : null,
      usageLimit: formData.usageLimit ? parseInt(formData.usageLimit) : null,
      perUserLimit: formData.perUserLimit ? parseInt(formData.perUserLimit) : 1,
      isActive: formData.isActive,
      isAllProducts: formData.isAllProducts,
      productIds: formData.isAllProducts ? [] : formData.productIds,
    };

    try {
      if (editingCoupon) {
        const res = await updateCouponAction(editingCoupon.id, payload);
        if (res.success) {
          toast.success("Coupon updated successfully");
          setIsDialogOpen(false);
          fetchCoupons();
        } else {
          toast.error(res.message || "Failed to update coupon");
        }
      } else {
        const res = await createCouponAction(payload);
        if (res.success) {
          toast.success("Coupon created successfully");
          setIsDialogOpen(false);
          fetchCoupons();
        } else {
          toast.error(res.message || "Failed to create coupon");
        }
      }
    } catch (err: any) {
      toast.error(err?.message || "An error occurred");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleStatus = async (id: string, currentStatus: boolean) => {
    // Optimistic UI update
    setCoupons((prev) =>
      prev.map((c) => (c.id === id ? { ...c, isActive: !currentStatus } : c)),
    );

    try {
      const res = await toggleCouponStatusAction(id, !currentStatus);
      if (res.success) {
        toast.success(
          `Coupon ${!currentStatus ? "activated" : "deactivated"} successfully`,
        );
      } else {
        // Revert
        setCoupons((prev) =>
          prev.map((c) => (c.id === id ? { ...c, isActive: currentStatus } : c)),
        );
        toast.error(res.message || "Failed to toggle coupon status");
      }
    } catch (err: any) {
      // Revert
      setCoupons((prev) =>
        prev.map((c) => (c.id === id ? { ...c, isActive: currentStatus } : c)),
      );
      toast.error(err?.message || "Failed to update status");
    }
  };

  const handleDelete = async (id: string, code: string) => {
    if (!confirm(`Are you sure you want to delete coupon '${code}'?`)) return;

    try {
      const res = await deleteCouponAction(id);
      if (res.success) {
        toast.success(`Coupon '${code}' deleted successfully`);
        setCoupons((prev) => prev.filter((c) => c.id !== id));
      } else {
        toast.error(res.message || "Failed to delete coupon");
      }
    } catch (err: any) {
      toast.error(err?.message || "Failed to delete coupon");
    }
  };

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    toast.success(`Copied code: ${code}`);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  // Filtered coupons
  const filteredCoupons = useMemo(() => {
    return coupons.filter((coupon) => {
      const matchesSearch =
        coupon.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (coupon.description || "").toLowerCase().includes(searchTerm.toLowerCase());

      const matchesType =
        filterType === "ALL" || coupon.discountType === filterType;

      const matchesStatus =
        filterStatus === "ALL" ||
        (filterStatus === "ACTIVE" && coupon.isActive) ||
        (filterStatus === "INACTIVE" && !coupon.isActive);

      return matchesSearch && matchesType && matchesStatus;
    });
  }, [coupons, searchTerm, filterType, filterStatus]);

  // Quick stats
  const stats = useMemo(() => {
    const total = coupons.length;
    const active = coupons.filter((c) => c.isActive).length;
    const totalUsages = coupons.reduce((sum, c) => sum + (c.usageCount || 0), 0);
    return { total, active, totalUsages };
  }, [coupons]);

  const getValidityBadge = (coupon: ICoupon) => {
    const now = new Date();
    if (!coupon.isActive) {
      return (
        <Badge variant="outline" className="text-slate-400 border-slate-200">
          Inactive
        </Badge>
      );
    }
    if (coupon.startDate && new Date(coupon.startDate) > now) {
      return (
        <Badge className="bg-amber-50 text-amber-700 border-amber-200">
          Upcoming
        </Badge>
      );
    }
    if (coupon.expiryDate && new Date(coupon.expiryDate) < now) {
      return (
        <Badge variant="destructive" className="bg-red-50 text-red-600 border-red-200">
          Expired
        </Badge>
      );
    }
    return (
      <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200">
        Active
      </Badge>
    );
  };

  const filteredPickerProducts = useMemo(() => {
    if (!productSearch) return availableProducts;
    return availableProducts.filter((p) =>
      p.name.toLowerCase().includes(productSearch.toLowerCase()),
    );
  }, [availableProducts, productSearch]);

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
            <Ticket className="w-8 h-8 text-pink-600" />
            Coupon Management
          </h1>
          <p className="text-slate-500 mt-1 text-sm font-medium">
            Create and manage promotional discount codes for selected products or storewide.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={fetchCoupons}
            disabled={isLoading}
            className="rounded-xl h-11 px-4 cursor-pointer"
          >
            <RefreshCw
              className={`w-4 h-4 mr-2 ${isLoading ? "animate-spin" : ""}`}
            />
            Refresh
          </Button>

          <Button
            onClick={openCreateDialog}
            className="rounded-xl h-11 px-5 font-bold shadow-lg shadow-pink-500/20 text-white cursor-pointer"
            style={{
              background: `linear-gradient(135deg, ${baseColor}, #db2777)`,
            }}
          >
            <Plus className="w-4 h-4 mr-2" />
            Create Coupon
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <Card className="rounded-3xl border border-slate-100 shadow-xs bg-white">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-pink-50 flex items-center justify-center text-pink-600 shrink-0">
              <Ticket className="w-7 h-7" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Total Coupons
              </p>
              <h3 className="text-3xl font-black text-slate-900 mt-1">
                {stats.total}
              </h3>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-3xl border border-slate-100 shadow-xs bg-white">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-600 shrink-0">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Active Campaigns
              </p>
              <h3 className="text-3xl font-black text-slate-900 mt-1">
                {stats.active}
              </h3>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-3xl border border-slate-100 shadow-xs bg-white">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-purple-50 flex items-center justify-center text-purple-600 shrink-0">
              <Users className="w-7 h-7" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Total Redemptions
              </p>
              <h3 className="text-3xl font-black text-slate-900 mt-1">
                {stats.totalUsages}
              </h3>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filter and Search Bar */}
      <Card className="rounded-3xl border border-slate-100 shadow-xs bg-white overflow-hidden">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="relative w-full md:w-96">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <Input
                placeholder="Search by code or description..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 h-11 rounded-2xl border-slate-200 text-sm"
              />
            </div>

            <div className="flex items-center gap-3 w-full md:w-auto">
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger className="h-11 rounded-2xl w-37.5">
                  <SelectValue placeholder="Discount Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Types</SelectItem>
                  <SelectItem value="PERCENTAGE">Percentage (%)</SelectItem>
                  <SelectItem value="FLAT">Flat Amount (৳)</SelectItem>
                </SelectContent>
              </Select>

              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="h-11 rounded-2xl w-37.5">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Status</SelectItem>
                  <SelectItem value="ACTIVE">Active Only</SelectItem>
                  <SelectItem value="INACTIVE">Inactive Only</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Coupon Table */}
      <Card className="rounded-3xl border border-slate-100 shadow-xs bg-white overflow-hidden">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-16 text-center text-slate-500 flex flex-col items-center justify-center gap-3">
              <Loader2 className="w-8 h-8 animate-spin text-pink-600" />
              <p className="text-sm font-semibold">Loading coupons...</p>
            </div>
          ) : filteredCoupons.length === 0 ? (
            <div className="p-16 text-center text-slate-500 flex flex-col items-center justify-center gap-3">
              <Ticket className="w-12 h-12 text-slate-300 stroke-1" />
              <h3 className="text-lg font-bold text-slate-800">No coupons found</h3>
              <p className="text-sm text-slate-400 max-w-sm">
                {searchTerm
                  ? "Try adjusting your search criteria"
                  : "Get started by creating your first promotional coupon."}
              </p>
              {!searchTerm && (
                <Button
                  onClick={openCreateDialog}
                  variant="outline"
                  className="rounded-xl mt-2 cursor-pointer"
                >
                  <Plus className="w-4 h-4 mr-2" /> Create Coupon
                </Button>
              )}
            </div>
          ) : (
            <Table>
              <TableHeader className="bg-slate-50/70">
                <TableRow>
                  <TableHead className="font-bold text-xs uppercase tracking-wider text-slate-500">
                    Coupon Code
                  </TableHead>
                  <TableHead className="font-bold text-xs uppercase tracking-wider text-slate-500">
                    Discount
                  </TableHead>
                  <TableHead className="font-bold text-xs uppercase tracking-wider text-slate-500">
                    Applicable Products
                  </TableHead>
                  <TableHead className="font-bold text-xs uppercase tracking-wider text-slate-500">
                    Restrictions
                  </TableHead>
                  <TableHead className="font-bold text-xs uppercase tracking-wider text-slate-500">
                    Validity
                  </TableHead>
                  <TableHead className="font-bold text-xs uppercase tracking-wider text-slate-500">
                    Usage
                  </TableHead>
                  <TableHead className="font-bold text-xs uppercase tracking-wider text-slate-500 text-center">
                    Active
                  </TableHead>
                  <TableHead className="font-bold text-xs uppercase tracking-wider text-slate-500 text-right">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredCoupons.map((coupon) => (
                  <TableRow key={coupon.id} className="hover:bg-slate-50/50">
                    <TableCell className="font-bold">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-sm px-2.5 py-1 rounded-lg bg-pink-50 text-pink-700 border border-pink-200">
                          {coupon.code}
                        </span>
                        <button
                          type="button"
                          onClick={() => copyCode(coupon.code)}
                          title="Copy code"
                          className="text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
                        >
                          {copiedCode === coupon.code ? (
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                      {coupon.description && (
                        <p className="text-xs text-slate-400 font-normal mt-1 line-clamp-1">
                          {coupon.description}
                        </p>
                      )}
                    </TableCell>

                    <TableCell>
                      <div className="flex items-center gap-1.5 font-black text-slate-900">
                        {coupon.discountType === "PERCENTAGE" ? (
                          <>
                            <Percent className="w-4 h-4 text-pink-600" />
                            <span>{coupon.discountValue}% OFF</span>
                          </>
                        ) : (
                          <>
                            <Coins className="w-4 h-4 text-emerald-600" />
                            <span>৳{coupon.discountValue} FLAT</span>
                          </>
                        )}
                      </div>
                      {coupon.maxDiscountAmount && (
                        <span className="text-[10px] text-slate-400 font-semibold block">
                          Cap: ৳{coupon.maxDiscountAmount}
                        </span>
                      )}
                    </TableCell>

                    <TableCell>
                      {coupon.isAllProducts ? (
                        <Badge className="bg-blue-50 text-blue-700 border-blue-200 font-semibold text-xs">
                          All Products
                        </Badge>
                      ) : (
                        <Badge className="bg-amber-50 text-amber-700 border-amber-200 font-semibold text-xs">
                          {coupon.products?.length || 0} Products
                        </Badge>
                      )}
                    </TableCell>

                    <TableCell className="text-xs text-slate-600 space-y-0.5">
                      {coupon.minPurchaseAmount ? (
                        <p>Min: ৳{coupon.minPurchaseAmount}</p>
                      ) : (
                        <p className="text-slate-400">No minimum</p>
                      )}
                      {coupon.perUserLimit && (
                        <p className="text-slate-400 text-[11px]">
                          Limit: {coupon.perUserLimit}/customer
                        </p>
                      )}
                    </TableCell>

                    <TableCell>
                      <div className="space-y-1">
                        {getValidityBadge(coupon)}
                        {coupon.expiryDate && (
                          <p className="text-[11px] text-slate-400">
                            Expires: {new Date(coupon.expiryDate).toLocaleDateString()}
                          </p>
                        )}
                      </div>
                    </TableCell>

                    <TableCell>
                      <div className="space-y-1">
                        <span className="text-xs font-bold text-slate-800">
                          {coupon.usageCount} / {coupon.usageLimit ?? "∞"}
                        </span>
                        {coupon.usageLimit && (
                          <div className="w-20 bg-slate-100 rounded-full h-1.5 overflow-hidden">
                            <div
                              className="bg-pink-600 h-1.5 rounded-full"
                              style={{
                                width: `${Math.min(
                                  100,
                                  (coupon.usageCount / coupon.usageLimit) * 100,
                                )}%`,
                              }}
                            />
                          </div>
                        )}
                      </div>
                    </TableCell>

                    <TableCell className="text-center">
                      <Switch
                        checked={coupon.isActive}
                        onCheckedChange={() =>
                          handleToggleStatus(coupon.id, coupon.isActive)
                        }
                      />
                    </TableCell>

                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => openEditDialog(coupon)}
                          className="h-8 w-8 text-slate-600 hover:text-slate-900 rounded-xl cursor-pointer"
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(coupon.id, coupon.code)}
                          className="h-8 w-8 text-slate-400 hover:text-red-600 rounded-xl cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Create / Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] flex flex-col p-0 gap-0 overflow-hidden rounded-3xl border border-slate-200/80 shadow-2xl bg-white">
          <DialogHeader className="px-6 py-4.5 border-b border-slate-100 shrink-0 bg-white">
            <div className="flex items-center justify-between pr-8">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-pink-50 flex items-center justify-center text-pink-600 shrink-0 border border-pink-100">
                  <Ticket className="w-5 h-5" />
                </div>
                <div>
                  <DialogTitle className="text-lg font-bold text-slate-900">
                    {editingCoupon ? `Edit Coupon: ${editingCoupon.code}` : "Create Coupon"}
                  </DialogTitle>
                  <DialogDescription className="text-xs text-slate-500">
                    Set up discount parameters and product eligibility.
                  </DialogDescription>
                </div>
              </div>

              {/* Live Badge Preview */}
              <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-pink-50 text-pink-700 font-mono text-xs font-bold border border-pink-100">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>{formData.code || "CODE"}</span>
                <span>•</span>
                <span>
                  {formData.discountType === "PERCENTAGE"
                    ? `${formData.discountValue || 0}% OFF`
                    : `৳${formData.discountValue || 0} OFF`}
                </span>
              </div>
            </div>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0 overflow-hidden">
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
            {/* Row 1: Code & Discount Type */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label htmlFor="code" className="text-xs font-semibold text-slate-700">
                  Coupon Code *
                </Label>
                <div className="flex gap-1.5">
                  <Input
                    id="code"
                    placeholder="e.g. SAVE20"
                    value={formData.code}
                    onChange={(e) =>
                      setFormData({ ...formData, code: e.target.value.toUpperCase() })
                    }
                    required
                    className="uppercase font-mono font-bold tracking-wider h-9 rounded-lg bg-white text-xs flex-1"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={generateRandomCode}
                    className="h-9 px-2.5 rounded-lg text-xs font-semibold text-pink-600 border-pink-200 shrink-0 hover:bg-pink-50 cursor-pointer"
                  >
                    <Sparkles className="w-3 h-3 mr-1" />
                    Gen
                  </Button>
                </div>
              </div>

              <div className="space-y-1">
                <Label className="text-xs font-semibold text-slate-700">
                  Discount Type *
                </Label>
                <div className="grid grid-cols-2 p-0.5 bg-slate-100 rounded-lg gap-1 h-9 items-center">
                  <button
                    type="button"
                    onClick={() =>
                      setFormData({ ...formData, discountType: "PERCENTAGE" })
                    }
                    className={`flex items-center justify-center gap-1 h-8 rounded-md text-xs font-bold transition-all cursor-pointer ${
                      formData.discountType === "PERCENTAGE"
                        ? "bg-white text-pink-600 shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    <Percent className="w-3 h-3" /> Percentage
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setFormData({ ...formData, discountType: "FLAT" })
                    }
                    className={`flex items-center justify-center gap-1 h-8 rounded-md text-xs font-bold transition-all cursor-pointer ${
                      formData.discountType === "FLAT"
                        ? "bg-white text-emerald-600 shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    <Coins className="w-3 h-3" /> Flat (৳)
                  </button>
                </div>
              </div>
            </div>

            {/* Row 2: Discount Value & Max Cap */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label htmlFor="discountValue" className="text-xs font-semibold text-slate-700">
                  Discount Value * ({formData.discountType === "PERCENTAGE" ? "%" : "৳"})
                </Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs pointer-events-none">
                    {formData.discountType === "PERCENTAGE" ? "%" : "৳"}
                  </span>
                  <Input
                    id="discountValue"
                    type="number"
                    min="0.1"
                    step="any"
                    placeholder={formData.discountType === "PERCENTAGE" ? "20" : "500"}
                    value={formData.discountValue || ""}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        discountValue: parseFloat(e.target.value) || 0,
                      })
                    }
                    required
                    className="pl-8 h-9 rounded-lg text-xs font-bold"
                  />
                </div>
              </div>

              {formData.discountType === "PERCENTAGE" ? (
                <div className="space-y-1">
                  <Label htmlFor="maxDiscount" className="text-xs font-semibold text-slate-700">
                    Max Discount Cap (৳)
                  </Label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs pointer-events-none">
                      ৳
                    </span>
                    <Input
                      id="maxDiscount"
                      type="number"
                      placeholder="Optional limit"
                      value={formData.maxDiscountAmount}
                      onChange={(e) =>
                        setFormData({ ...formData, maxDiscountAmount: e.target.value })
                      }
                      className="pl-8 h-9 rounded-lg text-xs"
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-1">
                  <Label htmlFor="minPurchase" className="text-xs font-semibold text-slate-700">
                    Min Purchase (৳)
                  </Label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs pointer-events-none">
                      ৳
                    </span>
                    <Input
                      id="minPurchase"
                      type="number"
                      placeholder="Optional min"
                      value={formData.minPurchaseAmount}
                      onChange={(e) =>
                        setFormData({ ...formData, minPurchaseAmount: e.target.value })
                      }
                      className="pl-8 h-9 rounded-lg text-xs"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Row 3: Description */}
            <div className="space-y-1">
              <Label htmlFor="description" className="text-xs font-semibold text-slate-700">
                Campaign Note / Description
              </Label>
              <Input
                id="description"
                placeholder="e.g. 20% discount on summer items"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="h-9 rounded-lg text-xs"
              />
            </div>

            {/* Section 2: Product Scope */}
            <div className="bg-slate-50/70 rounded-3xl p-5 md:p-6 border border-slate-200/60 space-y-4">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                <Layers className="w-3.5 h-3.5 text-pink-600" />
                <span>2. Product Eligibility Scope</span>
              </div>

              {/* Scope Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div
                  onClick={() => setFormData({ ...formData, isAllProducts: true })}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-start gap-3.5 ${formData.isAllProducts
                      ? "bg-white border-pink-500 shadow-sm ring-2 ring-pink-500/10"
                      : "bg-white/60 border-slate-200 hover:border-slate-300 text-slate-600"
                    }`}
                >
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${formData.isAllProducts
                        ? "bg-pink-50 text-pink-600"
                        : "bg-slate-100 text-slate-400"
                      }`}
                  >
                    <Globe className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-bold text-slate-900">
                        All Store Products
                      </h4>
                      {formData.isAllProducts && (
                        <Badge className="bg-pink-100 text-pink-700 text-[10px] px-2 py-0 border-0">
                          Active
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Applies to any product across the entire store.
                    </p>
                  </div>
                </div>

                <div
                  onClick={() => {
                    setFormData({ ...formData, isAllProducts: false });
                    loadProducts();
                  }}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-start gap-3.5 ${!formData.isAllProducts
                      ? "bg-white border-pink-500 shadow-sm ring-2 ring-pink-500/10"
                      : "bg-white/60 border-slate-200 hover:border-slate-300 text-slate-600"
                    }`}
                >
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${!formData.isAllProducts
                        ? "bg-pink-50 text-pink-600"
                        : "bg-slate-100 text-slate-400"
                      }`}
                  >
                    <Package className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-bold text-slate-900">
                        Specific Products
                      </h4>
                      {!formData.isAllProducts && (
                        <Badge className="bg-pink-100 text-pink-700 text-[10px] px-2 py-0 border-0">
                          {formData.productIds.length} Selected
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Restrict coupon to chosen products only.
                    </p>
                  </div>
                </div>
              </div>

              {/* Specific Products Picker (Shown only if isAllProducts === false) */}
              {!formData.isAllProducts && (
                <div className="space-y-3 pt-2">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5">
                    <div className="relative w-full sm:w-72">
                      <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                      <Input
                        placeholder="Search products by name..."
                        value={productSearch}
                        onChange={(e) => setProductSearch(e.target.value)}
                        className="pl-9 h-9 text-xs rounded-xl bg-white border-slate-200"
                      />
                    </div>

                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={handleSelectAllProducts}
                        className="h-8 text-xs font-bold text-slate-600 hover:text-pink-600"
                      >
                        Select All
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={handleClearAllProducts}
                        className="h-8 text-xs font-bold text-slate-400 hover:text-red-600"
                      >
                        Clear
                      </Button>
                    </div>
                  </div>

                  <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1 scrollbar-thin scrollbar-thumb-slate-200">
                    {isLoadingProducts ? (
                      <div className="p-8 text-center text-xs text-slate-500 flex items-center justify-center gap-2">
                        <Loader2 className="w-4 h-4 animate-spin text-pink-600" />
                        Loading product catalog...
                      </div>
                    ) : filteredPickerProducts.length === 0 ? (
                      <div className="p-6 text-center text-xs text-slate-400 bg-white rounded-xl border border-slate-100">
                        No products found.
                      </div>
                    ) : (
                      filteredPickerProducts.map((product) => {
                        const isSelected = formData.productIds.includes(product.id);
                        return (
                          <div
                            key={product.id}
                            onClick={() => {
                              if (isSelected) {
                                setFormData({
                                  ...formData,
                                  productIds: formData.productIds.filter(
                                    (id) => id !== product.id,
                                  ),
                                });
                              } else {
                                setFormData({
                                  ...formData,
                                  productIds: [...formData.productIds, product.id],
                                });
                              }
                            }}
                            className={`flex items-center justify-between p-2.5 rounded-xl text-xs cursor-pointer border transition-all ${isSelected
                                ? "bg-pink-50/80 border-pink-300 font-bold text-pink-900 shadow-2xs"
                                : "bg-white border-slate-200 hover:bg-slate-100/60 text-slate-700"
                              }`}
                          >
                            <div className="flex items-center gap-2.5 truncate max-w-[420px]">
                              <div
                                className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 border transition-colors ${isSelected
                                    ? "bg-pink-600 border-pink-600 text-white"
                                    : "border-slate-300 bg-white"
                                  }`}
                              >
                                {isSelected && <Check className="w-3.5 h-3.5" />}
                              </div>
                              <span className="truncate">{product.name}</span>
                            </div>
                            <span className="text-slate-500 font-semibold shrink-0 ml-2">
                              ৳{product.price}
                            </span>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Section 3: Conditions & Schedule */}
            <div className="bg-slate-50/70 rounded-3xl p-5 md:p-6 border border-slate-200/60 space-y-4">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                <SlidersHorizontal className="w-3.5 h-3.5 text-pink-600" />
                <span>3. Usage Limits & Schedule</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* Min Purchase (If Percentage, flat showed it above) */}
                {formData.discountType === "PERCENTAGE" ? (
                  <div className="space-y-1.5">
                    <Label htmlFor="minPurchase" className="text-xs font-bold text-slate-700">
                      Min Purchase (৳)
                    </Label>
                    <Input
                      id="minPurchase"
                      type="number"
                      placeholder="Optional min"
                      value={formData.minPurchaseAmount}
                      onChange={(e) =>
                        setFormData({ ...formData, minPurchaseAmount: e.target.value })
                      }
                      className="h-11 rounded-xl bg-white border-slate-200 text-sm"
                    />
                  </div>
                ) : null}

                {/* Total Usage Limit */}
                <div className="space-y-1.5">
                  <Label htmlFor="usageLimit" className="text-xs font-bold text-slate-700">
                    Total Usage Limit
                  </Label>
                  <Input
                    id="usageLimit"
                    type="number"
                    placeholder="Unlimited if blank"
                    value={formData.usageLimit}
                    onChange={(e) =>
                      setFormData({ ...formData, usageLimit: e.target.value })
                    }
                    className="h-11 rounded-xl bg-white border-slate-200 text-sm"
                  />
                </div>

                {/* Per-Customer Limit */}
                <div className="space-y-1.5">
                  <Label htmlFor="perUserLimit" className="text-xs font-bold text-slate-700">
                    Per-Customer Limit
                  </Label>
                  <Input
                    id="perUserLimit"
                    type="number"
                    min="1"
                    placeholder="Default: 1"
                    value={formData.perUserLimit}
                    onChange={(e) =>
                      setFormData({ ...formData, perUserLimit: e.target.value })
                    }
                    className="h-11 rounded-xl bg-white border-slate-200 text-sm"
                  />
                </div>
              </div>

              {/* Validity Dates */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                <div className="space-y-1.5">
                  <Label htmlFor="startDate" className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    Start Date & Time
                  </Label>
                  <Input
                    id="startDate"
                    type="datetime-local"
                    value={formData.startDate}
                    onChange={(e) =>
                      setFormData({ ...formData, startDate: e.target.value })
                    }
                    className="h-11 rounded-xl bg-white border-slate-200 text-xs sm:text-sm"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="expiryDate" className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    Expiry Date & Time
                  </Label>
                  <Input
                    id="expiryDate"
                    type="datetime-local"
                    value={formData.expiryDate}
                    onChange={(e) =>
                      setFormData({ ...formData, expiryDate: e.target.value })
                    }
                    className="h-11 rounded-xl bg-white border-slate-200 text-xs sm:text-sm"
                  />
                </div>
              </div>
            </div>

            {/* Section 4: Status Toggle */}
            <div className="p-4 bg-slate-50/70 rounded-2xl border border-slate-200/60 flex items-center justify-between">
              <div>
                <h4 className="text-xs font-bold text-slate-800">
                  Active Immediately
                </h4>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Allow customers to apply this coupon code right after saving.
                </p>
              </div>
              <Switch
                checked={formData.isActive}
                onCheckedChange={(val) =>
                  setFormData({ ...formData, isActive: val })
                }
              />
            </div>

            </div>

            {/* Fixed Modern Footer */}
            <div className="px-6 py-3.5 border-t border-slate-100 bg-slate-50/90 backdrop-blur-xs flex items-center justify-between shrink-0">
              <div className="text-xs text-slate-500 font-medium hidden sm:block">
                Scope:{" "}
                <span className="font-bold text-slate-800">
                  {formData.isAllProducts
                    ? "Storewide (All Items)"
                    : `${formData.productIds.length} Selected Items`}
                </span>
              </div>

              <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsDialogOpen(false)}
                  className="rounded-xl h-10 px-5 border-slate-200 text-slate-600 hover:bg-slate-100 cursor-pointer text-xs font-semibold"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="rounded-xl h-10 px-6 font-bold text-white shadow-md shadow-pink-500/25 cursor-pointer text-xs"
                  style={{
                    background: `linear-gradient(135deg, ${baseColor}, #db2777)`,
                  }}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 mr-2 animate-spin" />
                      Saving...
                    </>
                  ) : editingCoupon ? (
                    "Update Coupon"
                  ) : (
                    "Create Coupon"
                  )}
                </Button>
              </div>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
