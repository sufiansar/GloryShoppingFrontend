// components/admin/categories/CategoryTable.tsx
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
import { useState } from"react";
import { useRouter, useSearchParams } from"next/navigation";
import { Category } from"@/types/categories.interface";
import Pagination from"@/components/Shared/Pagination";
import CategoryDialog from"./CategoryDialog";
import DeleteAlert from"./DeleteAlert";

interface CategoryTableProps {
 categories: Category[];
 currentPage: number;
 totalPages: number;
 totalItems: number;
 itemsPerPage: number;
}

export default function CategoryTable({
 categories,
 currentPage,
 totalPages,
 totalItems,
 itemsPerPage = 10,
}: CategoryTableProps) {
 const router = useRouter();
 const searchParams = useSearchParams();
 const [selectedCategory, setSelectedCategory] = useState<Category | null>(
 null,
 );
 const [deleteAlertOpen, setDeleteAlertOpen] = useState(false);
 const [dialogOpen, setDialogOpen] = useState(false);
 const [dialogMode, setDialogMode] = useState<"view"|"edit">("view");

 const handleDeleteClick = (category: Category) => {
 setSelectedCategory(category);
 setDeleteAlertOpen(true);
 };

 const handleView = (category: Category) => {
 setSelectedCategory(category);
 setDialogMode("view");
 setDialogOpen(true);
 };

 const handleEdit = (category: Category) => {
 setSelectedCategory(category);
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
 router.push(`/admin/dashboard/categories-management?${params.toString()}`);
 };

 const handleItemsPerPageChange = (limit: number) => {
 const params = new URLSearchParams(searchParams);
 params.set("limit", limit.toString());
 params.set("page","1"); // Reset to first page when changing items per page
 router.push(`/admin/dashboard/categories-management?${params.toString()}`);
 };

  if (categories.length === 0) {
    return (
      <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center shadow-xs">
        <p className="text-sm font-medium text-slate-500">
          No categories found
        </p>
        <Button
          className="mt-4 rounded-xl bg-[#ca428b] hover:bg-[#b5377b] text-white"
          asChild
        >
          <a href="/admin/dashboard/categories">Add Your First Category</a>
        </Button>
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
                <TableHead className="py-3.5 pl-5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Name
                </TableHead>
                <TableHead className="py-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Description
                </TableHead>
                <TableHead className="py-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Images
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
              {categories.map((category) => (
                <TableRow
                  key={category.id}
                  className="border-b border-slate-100 hover:bg-pink-50/25 transition-colors group"
                >
                  <TableCell className="py-3.5 pl-5">
                    <span className="text-sm font-semibold text-slate-900 group-hover:text-[#ca428b] transition-colors">
                      {category.name}
                    </span>
                  </TableCell>
                  <TableCell className="py-3.5">
                    <p className="text-xs text-slate-500 max-w-sm line-clamp-2">
                      {category.description || "No description"}
                    </p>
                  </TableCell>
                  <TableCell className="py-3.5 whitespace-nowrap">
                    <span className="inline-flex items-center px-2.5 py-0.5 bg-pink-50 text-[#ca428b] rounded-full text-xs font-semibold border border-pink-200/70">
                      {category.images?.length || 0} Assets
                    </span>
                  </TableCell>
                  <TableCell className="py-3.5 whitespace-nowrap">
                    <span className="text-xs font-medium text-slate-600">
                      {new Date(category?.createdAt!).toLocaleDateString(
                        "en-GB",
                        {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        },
                      )}
                    </span>
                  </TableCell>
                  <TableCell className="py-3.5 pr-5 text-right whitespace-nowrap">
                    <div className="inline-flex items-center justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 rounded-lg text-slate-600 hover:text-blue-600 hover:bg-blue-50 cursor-pointer"
                        onClick={() => handleView(category)}
                        title="View"
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 rounded-lg text-slate-600 hover:text-[#ca428b] hover:bg-pink-50 cursor-pointer"
                        onClick={() => handleEdit(category)}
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
                            onClick={() => handleView(category)}
                            className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold cursor-pointer"
                          >
                            <Eye className="h-3.5 w-3.5 text-blue-600" />
                            View
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => handleEdit(category)}
                            className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold cursor-pointer"
                          >
                            <Edit className="h-3.5 w-3.5 text-amber-600" />
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-rose-600 focus:text-rose-600 focus:bg-rose-50 cursor-pointer"
                            onClick={() => handleDeleteClick(category)}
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

 {/* Reusable Pagination Component */}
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

 {/* Category Dialog */}
 <CategoryDialog
 open={dialogOpen}
 onOpenChange={handleDialogClose}
 category={selectedCategory}
 mode={dialogMode}
 />

 {/* Delete Alert */}
 {selectedCategory && (
 <DeleteAlert
 open={deleteAlertOpen}
 onOpenChange={setDeleteAlertOpen}
 categoryId={selectedCategory.id!}
 categoryName={selectedCategory.name}
 />
 )}
 </>
 );
}
