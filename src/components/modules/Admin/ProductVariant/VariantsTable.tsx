// components/admin/variants/VariantsTable.tsx
"use client";

import {
 Table,
 TableBody,
 TableCell,
 TableHead,
 TableHeader,
 TableRow,
} from"@/components/ui/table";
import { Badge } from"@/components/ui/badge";
import { Button } from"@/components/ui/button";
import { Input } from"@/components/ui/input";
import {
 DropdownMenu,
 DropdownMenuContent,
 DropdownMenuItem,
 DropdownMenuTrigger,
} from"@/components/ui/dropdown-menu";
import {
 Eye,
 Edit,
 Trash2,
 MoreVertical,
 Package,
 Image as ImageIcon,
 Search,
 X,
} from"lucide-react";

import { useState, useCallback } from"react";

import Image from"next/image";
import { useDebouncedCallback } from"use-debounce";
import { ProductVariant } from"@/types/variants.interface";
import { useRouter, useSearchParams } from"next/navigation";
import Pagination from"@/components/Shared/Pagination";
import DeleteAlert from"./DeleteAlert";

interface VariantsTableProps {
 variants: ProductVariant[];
 currentPage: number;
 totalPages: number;
 totalItems: number;
 itemsPerPage: number;
 searchTerm?: string;
 productId?: string;
 sortBy?: string;
 sortOrder?: string;
}

export default function VariantsTable({
 variants,
 currentPage,
 totalPages,
 totalItems,
 itemsPerPage,
 searchTerm: initialSearchTerm ="",
 productId: initialProductId ="",
 sortBy: initialSortBy ="createdAt",
 sortOrder: initialSortOrder ="desc",
}: VariantsTableProps) {
 const router = useRouter();
 const searchParams = useSearchParams();

 const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(
 null,
 );
 const [deleteAlertOpen, setDeleteAlertOpen] = useState(false);
 const [localSearchTerm, setLocalSearchTerm] = useState(initialSearchTerm);

 const handleDeleteClick = (variant: ProductVariant) => {
 setSelectedVariant(variant);
 setDeleteAlertOpen(true);
 };

 const handleViewDetails = (variant: ProductVariant) => {
 router.push(`/admin/dashboard/variants/${variant.id}`);
 };

 const handleEdit = (variant: ProductVariant) => {
 router.push(`/admin/dashboard/variants/${variant.id}/edit`);
 };

 const handleSearch = useDebouncedCallback((term: string) => {
 const params = new URLSearchParams(searchParams);

 if (term) {
 params.set("searchTerm", term);
 } else {
 params.delete("searchTerm");
 }
 params.set("page","1"); // Reset to first page on new search
 router.push(`/admin/dashboard/variants?${params.toString()}`);
 }, 500);

 const handleClearSearch = () => {
 setLocalSearchTerm("");
 const params = new URLSearchParams(searchParams);
 params.delete("searchTerm");
 params.set("page","1");
 router.push(`/admin/dashboard/variants?${params.toString()}`);
 };

 const handlePageChange = (page: number) => {
 const params = new URLSearchParams(searchParams);
 params.set("page", page.toString());
 router.push(`/admin/dashboard/variants?${params.toString()}`);
 };

 const handleItemsPerPageChange = (limit: number) => {
 const params = new URLSearchParams(searchParams);
 params.set("limit", limit.toString());
 params.set("page","1");
 router.push(`/admin/dashboard/variants?${params.toString()}`);
 };

 const handleSortChange = (field: string) => {
 const params = new URLSearchParams(searchParams);
 const currentSortBy = params.get("sortBy") ||"createdAt";
 const currentSortOrder = params.get("sortOrder") ||"desc";

 let newSortOrder ="asc";
 if (currentSortBy === field && currentSortOrder ==="asc") {
 newSortOrder ="desc";
 }

 params.set("sortBy", field);
 params.set("sortOrder", newSortOrder);
 router.push(`/admin/dashboard/variants?${params.toString()}`);
 };

 if (variants.length === 0) {
 return (
 <div className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/40 dark:border-slate-800/50 rounded-[2.5rem] p-16 text-center shadow-inner">
 <div className="flex flex-col items-center gap-4">
 <div className="h-20 w-20 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-2">
 <Package className="h-10 w-10 text-slate-300"/>
 </div>
 <p className="text-[14px] font-medium text-slate-400">No variants found</p>
 <Button className="mt-4 rounded-2xl h-12 px-8 bg-primary-custom text-white font-medium text-sm shadow-lg shadow-primary-custom/20 hover:shadow-primary-custom/40 transition-all border-none"asChild>
 <a href="/admin/dashboard/variants/create">
 Create Your First Variant
 </a>
 </Button>
 </div>
 </div>
 );
 }

 return (
 <>
      {/* Inline Search and Sort Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
          <Input
            placeholder="Search SKU, size..."
            value={localSearchTerm}
            onChange={(e) => {
              setLocalSearchTerm(e.target.value);
              handleSearch(e.target.value);
            }}
            className="h-10 pl-10 pr-9 bg-slate-50/70 border-slate-200 rounded-xl text-sm focus-visible:ring-[#ca428b]/25"
          />
          {localSearchTerm && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 h-7 w-7 hover:bg-slate-200/60 rounded-lg"
              onClick={handleClearSearch}
            >
              <X className="h-3.5 w-3.5 text-slate-500" />
            </Button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-500">Sort by:</span>
          <div className="flex items-center bg-slate-100/80 p-1 rounded-xl border border-slate-200/60">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleSortChange("sku")}
              className={`rounded-lg h-8 px-3 text-xs font-semibold cursor-pointer ${
                initialSortBy === "sku"
                  ? "bg-white shadow-2xs text-[#ca428b]"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              SKU {initialSortBy === "sku" && (initialSortOrder === "asc" ? "↑" : "↓")}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleSortChange("createdAt")}
              className={`rounded-lg h-8 px-3 text-xs font-semibold cursor-pointer ${
                initialSortBy === "createdAt"
                  ? "bg-white shadow-2xs text-[#ca428b]"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Date{" "}
              {initialSortBy === "createdAt" &&
                (initialSortOrder === "asc" ? "↑" : "↓")}
            </Button>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200/80 bg-white shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-slate-50/90 border-b border-slate-200/80">
              <TableRow className="hover:bg-transparent">
                <TableHead className="py-3.5 pl-5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  SKU
                </TableHead>
                <TableHead className="py-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Product
                </TableHead>
                <TableHead className="py-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Size
                </TableHead>
                <TableHead className="py-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Price
                </TableHead>
                <TableHead className="py-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Stock
                </TableHead>
                <TableHead className="py-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Images
                </TableHead>
                <TableHead className="py-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Created
                </TableHead>
                <TableHead className="py-3.5 pr-5 text-right text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {variants.map((variant) => (
                <TableRow
                  key={variant.id}
                  className="border-b border-slate-100 hover:bg-pink-50/25 transition-colors group"
                >
                  <TableCell className="py-3.5 pl-5 whitespace-nowrap">
                    <span className="text-xs font-semibold font-mono text-[#ca428b] bg-pink-50 px-2.5 py-1 rounded-lg border border-pink-200/70">
                      {variant.sku}
                    </span>
                  </TableCell>
                  <TableCell className="py-3.5">
                    <div className="flex items-center gap-2.5">
                      <div className="h-8 w-8 rounded-lg bg-emerald-50 flex items-center justify-center border border-emerald-200/70 shrink-0">
                        <Package className="h-4 w-4 text-emerald-600" />
                      </div>
                      <span className="truncate max-w-[200px] text-sm font-semibold text-slate-800 group-hover:text-[#ca428b] transition-colors">
                        {variant.product?.name || `Product ${variant.productId}`}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="py-3.5 whitespace-nowrap">
                    <span className="font-semibold text-xs px-2.5 py-1 bg-slate-100 rounded-lg text-slate-700">
                      {variant.size}
                    </span>
                  </TableCell>
                  <TableCell className="py-3.5 whitespace-nowrap">
                    <span className="text-sm font-bold text-slate-900">
                      ৳{variant.price?.toFixed(2) || "0.00"}
                    </span>
                  </TableCell>
                  <TableCell className="py-3.5 whitespace-nowrap">
                    <span
                      className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${
                        variant.stock === 0
                          ? "bg-rose-50 text-rose-700 border-rose-200"
                          : variant.stock &&
                              variant.stock < (variant.lowStockThreshold || 10)
                            ? "bg-amber-50 text-amber-700 border-amber-200"
                            : "bg-emerald-50 text-emerald-700 border-emerald-200"
                      }`}
                    >
                      {variant.stock || 0} units
                    </span>
                  </TableCell>
                  <TableCell className="py-3.5 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <div className="relative flex items-center justify-center h-8 w-8 rounded-lg bg-sky-50 border border-sky-200/80">
                        <ImageIcon className="h-4 w-4 text-sky-600" />
                        <span className="absolute -top-1.5 -right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-sky-600 text-[9px] font-bold text-white shadow-xs">
                          {variant.images?.length || 0}
                        </span>
                      </div>
                      {variant.images && variant.images.length > 0 && (
                        <div className="relative w-8 h-8 rounded-lg overflow-hidden border border-slate-200">
                          <Image
                            src={variant.images[0]}
                            alt="Variant image"
                            fill
                            className="object-cover"
                          />
                        </div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="py-3.5 whitespace-nowrap">
                    <span className="text-xs font-medium text-slate-600">
                      {new Date(variant.createdAt).toLocaleDateString("en-GB", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                  </TableCell>
                  <TableCell className="py-3.5 pr-5 text-right whitespace-nowrap">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
                        >
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent
                        align="end"
                        className="w-44 p-1.5 rounded-xl bg-white border border-slate-200 shadow-lg"
                      >
                        <DropdownMenuItem
                          onClick={() => handleViewDetails(variant)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold cursor-pointer"
                        >
                          <Eye className="h-3.5 w-3.5 text-blue-600" />
                          View Details
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => handleEdit(variant)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold cursor-pointer"
                        >
                          <Edit className="h-3.5 w-3.5 text-amber-600" />
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => handleDeleteClick(variant)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-rose-600 focus:text-rose-600 focus:bg-rose-50 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>

 {/* Pagination */}
 {totalPages > 0 && (
 <Pagination
 currentPage={currentPage}
 totalPages={totalPages}
 totalItems={totalItems}
 itemsPerPage={itemsPerPage}
 itemsPerPageOptions={[5, 10, 25, 50]}
 onPageChange={handlePageChange}
 onItemsPerPageChange={handleItemsPerPageChange}
 className="mt-6"
 />
 )}

 {/* Delete Alert */}
 {selectedVariant && (
 <DeleteAlert
 open={deleteAlertOpen}
 onOpenChange={setDeleteAlertOpen}
 variantId={selectedVariant.id}
 variantSKU={selectedVariant.sku}
 />
 )}
 </>
 );
}
