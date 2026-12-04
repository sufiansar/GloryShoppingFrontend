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
 Tag,
 Star,
 TrendingUp,
 Award,
 Search,
 X,
 Filter,
} from"lucide-react";
import DeleteAlert from"./DeleteAlert";

import { useState, useCallback } from"react";
import { useRouter, useSearchParams } from"next/navigation";

import Image from"next/image";
import { useDebouncedCallback } from"use-debounce";
import { Product } from"@/types/product.interface";
import Pagination from"@/components/Shared/Pagination";

interface ProductsTableProps {
 products: Product[];
 currentPage: number;
 totalPages: number;
 totalItems: number;
 itemsPerPage: number;
 searchTerm?: string;
 brandId?: string;
 categoryId?: string;
 isActive?: string;
 sortBy?: string;
 sortOrder?: string;
}

export default function ProductsTable({
 products,
 currentPage,
 totalPages,
 totalItems,
 itemsPerPage,
 searchTerm: initialSearchTerm ="",
 brandId: initialBrandId ="",
 categoryId: initialCategoryId ="",
 isActive: initialIsActive ="",
 sortBy: initialSortBy ="createdAt",
 sortOrder: initialSortOrder ="desc",
}: ProductsTableProps) {
 const router = useRouter();
 const searchParams = useSearchParams();

 const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
 const [deleteAlertOpen, setDeleteAlertOpen] = useState(false);
 const [localSearchTerm, setLocalSearchTerm] = useState(initialSearchTerm);

 const handleDeleteClick = (product: Product) => {
 setSelectedProduct(product);
 setDeleteAlertOpen(true);
 };

 const handleViewDetails = (product: Product) => {
 router.push(`/admin/dashboard/products/${product.id}`);
 };

 const handleEdit = (product: Product) => {
 router.push(`/admin/dashboard/products/${product.id}/edit`);
 };

 const handleSearch = useDebouncedCallback((term: string) => {
 const params = new URLSearchParams(searchParams);

 if (term) {
 params.set("searchTerm", term);
 } else {
 params.delete("searchTerm");
 }
 params.set("page","1");
 router.push(`/admin/dashboard/products?${params.toString()}`);
 }, 500);

 const handleClearSearch = () => {
 setLocalSearchTerm("");
 const params = new URLSearchParams(searchParams);
 params.delete("searchTerm");
 params.set("page","1");
 router.push(`/admin/dashboard/products?${params.toString()}`);
 };

 const handlePageChange = (page: number) => {
 const params = new URLSearchParams(searchParams);
 params.set("page", page.toString());
 router.push(`/admin/dashboard/products?${params.toString()}`);
 };

 const handleItemsPerPageChange = (limit: number) => {
 const params = new URLSearchParams(searchParams);
 params.set("limit", limit.toString());
 params.set("page","1");
 router.push(`/admin/dashboard/products?${params.toString()}`);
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
 router.push(`/admin/dashboard/products?${params.toString()}`);
 };

 const handleFilterChange = (filterName: string, value: string) => {
 const params = new URLSearchParams(searchParams);

 if (value) {
 params.set(filterName, value);
 } else {
 params.delete(filterName);
 }
 params.set("page","1");
 router.push(`/admin/dashboard/products?${params.toString()}`);
 };

 const hasActiveFilters =
 localSearchTerm || initialBrandId || initialCategoryId || initialIsActive;

  if (products.length === 0) {
    return (
      <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center shadow-xs">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-pink-50 text-[#ca428b]">
          <Package className="h-6 w-6" />
        </div>
        <h3 className="text-base font-bold text-slate-900">No products found</h3>
        <p className="mt-1 text-sm text-slate-500">
          Try clearing your filters or create a new product.
        </p>
        <Button
          className="mt-4 rounded-xl bg-[#ca428b] hover:bg-[#b5377b] text-white"
          asChild
        >
          <a href="/admin/dashboard/products/create">
            Create Your First Product
          </a>
        </Button>
      </div>
    );
  }

  return (
    <>
      {/* Search and Filter Controls */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs mb-5 space-y-4">
        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
            <Input
              placeholder="Search products by name, SKU..."
              value={localSearchTerm}
              onChange={(e) => {
                setLocalSearchTerm(e.target.value);
                handleSearch(e.target.value);
              }}
              className="pl-10 pr-9 h-10 bg-slate-50/70 border-slate-200 rounded-xl text-sm focus-visible:ring-[#ca428b]/25"
            />
            {localSearchTerm && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="absolute right-2 top-1/2 -translate-y-1/2 h-7 w-7 p-0 hover:bg-slate-200/60 rounded-lg"
                onClick={handleClearSearch}
              >
                <X className="h-3.5 w-3.5" />
              </Button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Sort Pills */}
            <div className="flex items-center gap-1 bg-slate-100/80 p-1 rounded-xl border border-slate-200/60">
              <span className="text-xs font-semibold text-slate-500 px-2">
                Sort:
              </span>
              {[
                { id: "name", label: "Name" },
                { id: "createdAt", label: "Date" },
                { id: "price", label: "Price" },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSortChange(item.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    initialSortBy === item.id
                      ? "bg-white text-[#ca428b] shadow-2xs border border-pink-100"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {item.label}
                  {initialSortBy === item.id && (
                    <span className="ml-1 opacity-75">
                      {initialSortOrder === "asc" ? "↑" : "↓"}
                    </span>
                  )}
                </button>
              ))}
            </div>

            <Button
              variant="outline"
              onClick={() => {
                const params = new URLSearchParams(searchParams);
                params.set(
                  "isActive",
                  initialIsActive === "true" ? "false" : "true",
                );
                params.set("page", "1");
                router.push(`/admin/dashboard/products?${params.toString()}`);
              }}
              className={`h-10 px-4 rounded-xl border-slate-200 text-xs font-semibold cursor-pointer ${
                initialIsActive
                  ? "border-pink-200 bg-pink-50 text-[#ca428b]"
                  : "bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              <Filter className="mr-1.5 h-3.5 w-3.5" />
              Status:{" "}
              {initialIsActive === "true"
                ? "Active"
                : initialIsActive === "false"
                  ? "Inactive"
                  : "All"}
            </Button>
          </div>
        </div>

        {/* Active Filters Display */}
        {hasActiveFilters && (
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
            <span className="text-xs font-medium text-slate-500">
              Active filters:
            </span>

            {localSearchTerm && (
              <div className="inline-flex items-center gap-1 px-2.5 py-1 bg-blue-50 text-blue-700 border border-blue-200 rounded-full text-xs font-medium">
                Search: &quot;{localSearchTerm}&quot;
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-4 w-4 p-0 hover:bg-blue-100 rounded-full"
                  onClick={handleClearSearch}
                >
                  <X className="h-3 w-3" />
                </Button>
              </div>
            )}

            {initialBrandId && (
              <div className="inline-flex items-center gap-1 px-2.5 py-1 bg-slate-100 text-slate-700 rounded-full text-xs font-medium">
                Brand: {initialBrandId}
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-4 w-4 p-0 hover:bg-slate-200 rounded-full"
                  onClick={() => handleFilterChange("brandId", "")}
                >
                  <X className="h-3 w-3" />
                </Button>
              </div>
            )}

            {initialCategoryId && (
              <div className="inline-flex items-center gap-1 px-2.5 py-1 bg-slate-100 text-slate-700 rounded-full text-xs font-medium">
                Category: {initialCategoryId}
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-4 w-4 p-0 hover:bg-slate-200 rounded-full"
                  onClick={() => handleFilterChange("categoryId", "")}
                >
                  <X className="h-3 w-3" />
                </Button>
              </div>
            )}

            {initialIsActive && (
              <div className="inline-flex items-center gap-1 px-2.5 py-1 bg-pink-50 text-[#ca428b] border border-pink-200 rounded-full text-xs font-medium">
                Status: {initialIsActive === "true" ? "Active" : "Inactive"}
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-4 w-4 p-0 hover:bg-pink-100 rounded-full"
                  onClick={() => handleFilterChange("isActive", "")}
                >
                  <X className="h-3 w-3" />
                </Button>
              </div>
            )}

            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-7 text-xs text-rose-600 hover:bg-rose-50 hover:text-rose-700"
              onClick={() => {
                const params = new URLSearchParams();
                params.set("page", "1");
                params.set("limit", itemsPerPage.toString());
                router.push(`/admin/dashboard/products?${params.toString()}`);
                setLocalSearchTerm("");
              }}
            >
              <X className="mr-1 h-3 w-3" />
              Clear All
            </Button>
          </div>
        )}
      </div>

      {/* Products Table - Clean Aligned White Card */}
      <div className="rounded-2xl border border-slate-200/80 bg-white shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-slate-50/90 border-b border-slate-200/80">
              <TableRow className="hover:bg-transparent">
                <TableHead className="py-3.5 pl-5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Product
                </TableHead>
                <TableHead className="py-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Category
                </TableHead>
                <TableHead className="py-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Price
                </TableHead>
                <TableHead className="py-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Stock
                </TableHead>
                <TableHead className="py-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Status
                </TableHead>
                <TableHead className="py-3.5 pr-5 text-right text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.map((product) => (
                <TableRow
                  key={product.id}
                  className="border-b border-slate-100 hover:bg-pink-50/25 transition-colors group"
                >
                  {/* Product: Thumbnail + Name + Badges + Slug */}
                  <TableCell className="py-3.5 pl-5">
                    <div className="flex items-center gap-3.5 min-w-[230px] max-w-[340px]">
                      <div className="relative h-12 w-12 rounded-xl overflow-hidden border border-slate-200/80 bg-slate-50 shrink-0">
                        {product.thumbleImage ? (
                          <Image
                            src={product.thumbleImage}
                            alt={product.name}
                            fill
                            className="object-cover"
                            sizes="48px"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Package className="h-5 w-5 text-slate-400" />
                          </div>
                        )}
                      </div>

                      <div className="min-w-0 flex-1 space-y-1">
                        <p className="text-sm font-semibold text-slate-900 truncate group-hover:text-[#ca428b] transition-colors">
                          {product.name}
                        </p>
                        <div className="flex flex-wrap items-center gap-1">
                          {product.slug && (
                            <code className="px-1.5 py-0.5 rounded bg-slate-100 text-[10px] font-mono text-slate-500 truncate max-w-[140px]">
                              {product.slug}
                            </code>
                          )}
                          {product.isNew && (
                            <span className="px-1.5 py-0.5 rounded bg-blue-50 text-blue-600 text-[10px] font-semibold border border-blue-200/70">
                              New
                            </span>
                          )}
                          {product.isFeatured && (
                            <span className="px-1.5 py-0.5 rounded bg-amber-50 text-amber-600 text-[10px] font-semibold border border-amber-200/70 inline-flex items-center gap-0.5">
                              <Star className="h-2.5 w-2.5 fill-amber-500" />{" "}
                              Featured
                            </span>
                          )}
                          {product.isTrending && (
                            <span className="px-1.5 py-0.5 rounded bg-pink-50 text-[#ca428b] text-[10px] font-semibold border border-pink-200/70 inline-flex items-center gap-0.5">
                              <TrendingUp className="h-2.5 w-2.5" /> Trending
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </TableCell>

                  {/* Category */}
                  <TableCell className="py-3.5">
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-slate-100/80 rounded-lg border border-slate-200/70 text-xs font-medium text-slate-700 whitespace-nowrap">
                      <Tag className="w-3 h-3 text-[#ca428b]" />
                      <span>
                        {product.categoryName ||
                          (product.categoryId
                            ? `Cat-${product.categoryId.substring(0, 8)}`
                            : "Uncategorized")}
                      </span>
                    </div>
                  </TableCell>

                  {/* Price */}
                  <TableCell className="py-3.5 whitespace-nowrap">
                    <div className="flex flex-col">
                      <span className="text-sm font-bold text-slate-900">
                        ৳{product.price?.toFixed(2) || "0.00"}
                      </span>
                      {product.discount && product.discount > 0 ? (
                        <span className="text-[11px] font-medium text-rose-500 line-through">
                          ৳
                          {((product.price || 0) * (1 + product.discount / 100)).toFixed(2)}
                        </span>
                      ) : null}
                    </div>
                  </TableCell>

                  {/* Stock */}
                  <TableCell className="py-3.5 whitespace-nowrap">
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`h-2 w-2 rounded-full ${
                            product.stock === 0
                              ? "bg-rose-500"
                              : product.stock < 10
                                ? "bg-amber-500"
                                : "bg-emerald-500"
                          }`}
                        />
                        <span className="text-xs font-semibold text-slate-700">
                          {product.stock || 0} Units
                        </span>
                      </div>
                      <div className="w-20 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            product.stock === 0
                              ? "bg-rose-500"
                              : product.stock < 10
                                ? "bg-amber-500"
                                : "bg-emerald-500"
                          }`}
                          style={{
                            width: `${Math.min((product.stock || 0) * 2, 100)}%`,
                          }}
                        />
                      </div>
                    </div>
                  </TableCell>

                  {/* Status */}
                  <TableCell className="py-3.5 whitespace-nowrap">
                    <Badge
                      variant="outline"
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold gap-1.5 ${
                        product.isActive
                          ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                          : "bg-slate-100 border-slate-200 text-slate-600"
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          product.isActive ? "bg-emerald-500" : "bg-slate-400"
                        }`}
                      />
                      {product.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </TableCell>

                  {/* Actions */}
                  <TableCell className="py-3.5 pr-5 text-right whitespace-nowrap">
                    <div className="inline-flex items-center justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 rounded-lg text-slate-600 hover:text-blue-600 hover:bg-blue-50 cursor-pointer"
                        onClick={() => handleViewDetails(product)}
                        title="View Details"
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 rounded-lg text-slate-600 hover:text-[#ca428b] hover:bg-pink-50 cursor-pointer"
                        onClick={() => handleEdit(product)}
                        title="Edit Product"
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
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
                            onClick={() => handleViewDetails(product)}
                            className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold cursor-pointer"
                          >
                            <Eye className="h-3.5 w-3.5 text-blue-600" />
                            View Details
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => handleEdit(product)}
                            className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold cursor-pointer"
                          >
                            <Edit className="h-3.5 w-3.5 text-amber-600" />
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-rose-600 focus:text-rose-600 focus:bg-rose-50 cursor-pointer"
                            onClick={() => handleDeleteClick(product)}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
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
      {selectedProduct && (
        <DeleteAlert
          open={deleteAlertOpen}
          onOpenChange={setDeleteAlertOpen}
          productId={selectedProduct.id!}
          productName={selectedProduct.name}
        />
      )}
    </>
  );
}
