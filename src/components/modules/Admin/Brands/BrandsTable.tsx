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
import {
 DropdownMenu,
 DropdownMenuContent,
 DropdownMenuItem,
 DropdownMenuTrigger,
} from"@/components/ui/dropdown-menu";
import { Eye, Edit, Trash2, MoreVertical } from"lucide-react";
import BrandDialog from"./BrandDialog";
import DeleteAlert from"./DeleteAlert";

import { useState } from"react";
import { useRouter, useSearchParams } from"next/navigation";

import Image from"next/image";
import { Brand } from"@/types/brand.interface";
import Pagination from"@/components/Shared/Pagination";

interface BrandsTableProps {
 brands: Brand[];
 currentPage: number;
 totalPages: number;
 totalItems: number;
 itemsPerPage: number;
}

export default function BrandsTable({
 brands,
 currentPage,
 totalPages,
 totalItems,
 itemsPerPage,
}: BrandsTableProps) {
 const router = useRouter();
 const searchParams = useSearchParams();
 const [selectedBrand, setSelectedBrand] = useState<Brand | null>(null);
 const [deleteAlertOpen, setDeleteAlertOpen] = useState(false);
 const [dialogOpen, setDialogOpen] = useState(false);
 const [dialogMode, setDialogMode] = useState<"view"|"edit"|"create">(
"view",
 );

 const handleDeleteClick = (brand: Brand) => {
 setSelectedBrand(brand);
 setDeleteAlertOpen(true);
 };

 const handleView = (brand: Brand) => {
 setSelectedBrand(brand);
 setDialogMode("view");
 setDialogOpen(true);
 };

 const handleEdit = (brand: Brand) => {
 setSelectedBrand(brand);
 setDialogMode("edit");
 setDialogOpen(true);
 };

 const handleDialogClose = (refresh = false) => {
 setDialogOpen(false);
 if (refresh) {
 router.refresh();
 }
 };

 const handlePageChange = (page: number) => {
 const params = new URLSearchParams(searchParams);
 params.set("page", page.toString());
 router.push(`/admin/dashboard/brand/brand-management?${params.toString()}`);
 };

 const handleItemsPerPageChange = (limit: number) => {
 const params = new URLSearchParams(searchParams);
 params.set("limit", limit.toString());
 params.set("page","1");
 router.push(`/admin/dashboard/brand/brand-management?${params.toString()}`);
 };

  if (brands.length === 0) {
    return (
      <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center shadow-xs">
        <p className="text-sm font-medium text-slate-500">No brands found</p>
      </div>
    );
  }

  return (
    <>
      <div className="rounded-2xl border border-slate-200/80 bg-white shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-slate-50/90 border-b border-slate-200/80">
              <TableRow className="hover:bg-transparent">
                <TableHead className="w-20 py-3.5 pl-5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Logo
                </TableHead>
                <TableHead className="py-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Name
                </TableHead>
                <TableHead className="py-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Slug
                </TableHead>
                <TableHead className="py-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Country
                </TableHead>
                <TableHead className="py-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Created At
                </TableHead>
                <TableHead className="py-3.5 pr-5 text-right text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {brands.map((brand) => (
                <TableRow
                  key={brand.id}
                  className="border-b border-slate-100 hover:bg-pink-50/25 transition-colors group"
                >
                  <TableCell className="py-3.5 pl-5">
                    <div className="relative w-11 h-11 bg-slate-50 rounded-xl p-1 border border-slate-200/80 shrink-0">
                      {brand.logoUrl ? (
                        <Image
                          src={brand.logoUrl}
                          alt={brand.name}
                          fill
                          className="object-contain p-1"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <span className="text-xs font-bold text-slate-300">
                            ID
                          </span>
                        </div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="py-3.5">
                    <span className="text-sm font-semibold text-slate-900 group-hover:text-[#ca428b] transition-colors">
                      {brand.name}
                    </span>
                  </TableCell>
                  <TableCell className="py-3.5">
                    <code className="px-2 py-0.5 bg-slate-100 rounded font-mono text-xs text-slate-600">
                      {brand.slug || "—"}
                    </code>
                  </TableCell>
                  <TableCell className="py-3.5 whitespace-nowrap">
                    {brand.country ? (
                      <span className="inline-flex items-center px-2.5 py-0.5 bg-pink-50 text-[#ca428b] rounded-full text-xs font-semibold border border-pink-200/70">
                        {brand.country}
                      </span>
                    ) : (
                      <span className="text-xs text-slate-400">—</span>
                    )}
                  </TableCell>
                  <TableCell className="py-3.5 whitespace-nowrap">
                    <span className="text-xs font-medium text-slate-600">
                      {new Date(brand.createdAt).toLocaleDateString("en-GB", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                  </TableCell>
                  <TableCell className="py-3.5 pr-5 text-right whitespace-nowrap">
                    <div className="inline-flex items-center justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 rounded-lg text-slate-600 hover:text-blue-600 hover:bg-blue-50 cursor-pointer"
                        onClick={() => handleView(brand)}
                        title="View"
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 rounded-lg text-slate-600 hover:text-[#ca428b] hover:bg-pink-50 cursor-pointer"
                        onClick={() => handleEdit(brand)}
                        title="Edit"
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
                            onClick={() => handleView(brand)}
                            className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold cursor-pointer"
                          >
                            <Eye className="h-3.5 w-3.5 text-blue-600" />
                            View
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => handleEdit(brand)}
                            className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold cursor-pointer"
                          >
                            <Edit className="h-3.5 w-3.5 text-amber-600" />
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-rose-600 focus:text-rose-600 focus:bg-rose-50 cursor-pointer"
                            onClick={() => handleDeleteClick(brand)}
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
 itemsPerPageOptions={[5, 10, 25, 50, 100]}
 onPageChange={handlePageChange}
 onItemsPerPageChange={handleItemsPerPageChange}
 className="mt-6"
 />
 )}

 {/* Brand Dialog */}
 <BrandDialog
 open={dialogOpen}
 onOpenChange={handleDialogClose}
 brand={selectedBrand}
 mode={dialogMode}
 />

 {/* Delete Alert */}
 {selectedBrand && (
 <DeleteAlert
 open={deleteAlertOpen}
 onOpenChange={setDeleteAlertOpen}
 brandId={selectedBrand.id}
 brandName={selectedBrand.name}
 />
 )}
 </>
 );
}
