"use client";

import React, { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  ChevronLeft,
  ChevronRight,
  MoreHorizontal,
  Search,
  Edit,
  Trash2,
  Eye,
  LinkIcon,
} from "lucide-react";

import { useRouter } from "next/navigation";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import { IIngredient } from "@/types/ingrediant.interface";
import { deleteIngredient } from "@/action/ingredian/ingrediant.action";

interface IngredientTableProps {
  ingredients: IIngredient[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
  currentSearch: string;
}

export default function IngredientTable({
  ingredients,
  pagination,
  currentSearch,
}: IngredientTableProps) {
  const router = useRouter();
  const [search, setSearch] = useState(currentSearch);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [ingredientToDelete, setIngredientToDelete] = useState<string | null>(
    null,
  );
  const [isDeleting, setIsDeleting] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    router.push(`/admin/dashboard/ingredients?${params.toString()}`);
  };

  const handleDelete = async () => {
    if (!ingredientToDelete) return;

    setIsDeleting(true);
    try {
      await deleteIngredient(ingredientToDelete);
      toast.success("Ingredient deleted successfully");
      router.refresh();
    } catch (error) {
      toast.error("Failed to delete ingredient");
    } finally {
      setIsDeleting(false);
      setDeleteDialogOpen(false);
      setIngredientToDelete(null);
    }
  };

  const handlePageChange = (page: number) => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    params.set("page", page.toString());
    router.push(`/admin/dashboard/ingredients?${params.toString()}`);
  };

  const getSafetyLevelColor = (level: string) => {
    switch (level) {
      case "SAFE":
        return "bg-green-100 text-green-800 hover:bg-green-100";
      case "MODERATE":
        return "bg-yellow-100 text-yellow-800 hover:bg-yellow-100";
      case "CAUTION":
        return "bg-orange-100 text-orange-800 hover:bg-orange-100";
      case "UNSAFE":
        return "bg-red-100 text-red-800 hover:bg-red-100";
      default:
        return "bg-gray-100 text-gray-800 hover:bg-gray-100";
    }
  };

  return (
    <div className="animate-in fade-in duration-700">
      <form
        onSubmit={handleSearch}
        className="mb-5 flex flex-wrap items-center gap-3 bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs"
      >
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            placeholder="Search ingredients..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 h-10 bg-slate-50/70 border-slate-200 rounded-xl text-sm focus-visible:ring-[#ca428b]/25"
          />
        </div>
        <Button
          type="submit"
          className="h-10 px-6 rounded-xl bg-[#ca428b] hover:bg-[#b5377b] text-white font-semibold cursor-pointer"
        >
          Search
        </Button>
        {currentSearch && (
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setSearch("");
              router.push("/admin/dashboard/ingredients");
            }}
            className="h-10 px-4 rounded-xl border-slate-200 text-slate-600 cursor-pointer"
          >
            Clear
          </Button>
        )}
      </form>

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
                  Safety Level
                </TableHead>
                <TableHead className="py-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Status
                </TableHead>
                <TableHead className="py-3.5 pr-5 text-right text-[11px] font-bold uppercase tracking-wider text-slate-500 w-24">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {ingredients.map((ingredient) => (
                <TableRow
                  key={ingredient.id}
                  className="border-b border-slate-100 hover:bg-pink-50/25 transition-colors group"
                >
                  <TableCell className="py-3.5 pl-5 font-semibold text-sm text-slate-900 group-hover:text-[#ca428b] transition-colors">
                    {ingredient.name}
                  </TableCell>
                  <TableCell className="py-3.5 max-w-xs truncate text-xs text-slate-500">
                    {ingredient.description || "No description provided"}
                  </TableCell>
                  <TableCell className="py-3.5 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full font-semibold text-xs border ${
                        ingredient.safetyLevel === "SAFE"
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : ingredient.safetyLevel === "MODERATE"
                            ? "bg-amber-50 text-amber-700 border-amber-200"
                            : ingredient.safetyLevel === "RESTRICTED"
                              ? "bg-rose-50 text-rose-700 border-rose-200"
                              : "bg-slate-100 text-slate-600 border-slate-200"
                      }`}
                    >
                      {ingredient.safetyLevel}
                    </span>
                  </TableCell>
                  <TableCell className="py-3.5 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                        ingredient.isActive
                          ? "bg-pink-50 text-[#ca428b] border-pink-200"
                          : "bg-slate-100 text-slate-600 border-slate-200"
                      }`}
                    >
                      {ingredient.isActive ? "Active" : "Inactive"}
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
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent
                        align="end"
                        className="w-48 p-1.5 rounded-xl bg-white border border-slate-200 shadow-lg"
                      >
                        <DropdownMenuLabel className="text-xs font-semibold text-slate-400 px-2.5 py-1.5">
                          Operations
                        </DropdownMenuLabel>
                        <DropdownMenuItem
                          className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-semibold cursor-pointer"
                          onClick={() =>
                            router.push(
                              `/admin/dashboard/ingredients/${ingredient.id}`,
                            )
                          }
                        >
                          <Eye className="h-3.5 w-3.5 text-blue-600" />
                          View
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-semibold cursor-pointer"
                          onClick={() =>
                            router.push(
                              `/admin/dashboard/ingredients/${ingredient.id}/edit`,
                            )
                          }
                        >
                          <Edit className="h-3.5 w-3.5 text-emerald-600" />
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-semibold cursor-pointer"
                          onClick={() =>
                            router.push(`/admin/dashboard/ingredients/join`)
                          }
                        >
                          <LinkIcon className="h-3.5 w-3.5 text-amber-600" />
                          Link to Products
                        </DropdownMenuItem>
                        <DropdownMenuSeparator className="my-1 bg-slate-100" />
                        <DropdownMenuItem
                          className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-semibold text-rose-600 focus:text-rose-600 focus:bg-rose-50 cursor-pointer"
                          onClick={() => {
                            setIngredientToDelete(ingredient.id!);
                            setDeleteDialogOpen(true);
                          }}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
              {ingredients.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-16">
                    <div className="flex flex-col items-center gap-2">
                      <Search className="h-8 w-8 text-slate-300" />
                      <span className="text-sm font-semibold text-slate-600">
                        No ingredients found
                      </span>
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      {pagination.totalPages > 1 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-6 pt-6 border-t border-slate-200/50 dark:border-slate-800/50 px-4">
          <div className="text-[10px] font-black uppercase tracking-widest text-slate-400">
            Showing <span className="text-primary-custom">{ingredients.length}</span> of {pagination.totalItems} ingredients
          </div>
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              className="rounded-xl h-10 px-4 bg-white/50 dark:bg-slate-800/50 hover:bg-white text-[10px] font-black uppercase tracking-widest transition-all shadow-sm border border-slate-200/50 disabled:opacity-50"
              onClick={() => handlePageChange(pagination.currentPage - 1)}
              disabled={!pagination.hasPrev}
            >
              <ChevronLeft className="h-4 w-4 mr-1" />
              Prev
            </Button>
            <div className="flex items-center gap-1 bg-white/30 dark:bg-slate-800/30 p-1 rounded-xl border border-slate-200/30">
              {Array.from({ length: pagination.totalPages }, (_, i) => i + 1)
                .slice(
                  Math.max(0, pagination.currentPage - 3),
                  Math.min(pagination.totalPages, pagination.currentPage + 2),
                )
                .map((pageNum) => (
                  <Button
                    key={pageNum}
                    variant={
                      pageNum === pagination.currentPage ? "default" : "ghost"
                    }
                    size="sm"
                    onClick={() => handlePageChange(pageNum)}
                    className={`h-8 w-8 rounded-lg font-black transition-all ${
                      pageNum === pagination.currentPage
                        ? "bg-primary-custom text-white shadow-md border-none"
                        : "text-slate-500 hover:bg-white dark:hover:bg-slate-700"
                    }`}
                  >
                    {pageNum}
                  </Button>
                ))}
            </div>
            <Button
              variant="ghost"
              className="rounded-xl h-10 px-4 bg-white/50 dark:bg-slate-800/50 hover:bg-white text-[10px] font-black uppercase tracking-widest transition-all shadow-sm border border-slate-200/50 disabled:opacity-50"
              onClick={() => handlePageChange(pagination.currentPage + 1)}
              disabled={!pagination.hasNext}
            >
              Next
              <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          </div>
        </div>
      )}

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent className="rounded-[2rem] border-white/20 p-8 glass-card">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-2xl font-black uppercase tracking-tight text-rose-500">Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription className="text-slate-500 font-medium leading-relaxed">
              This action cannot be undone. This will permanently delete the
              ingredient and remove it from our servers.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="mt-8 gap-4 sm:gap-2">
            <AlertDialogCancel disabled={isDeleting} className="rounded-xl h-12 px-6 font-bold">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={isDeleting}
              className="rounded-xl h-12 px-8 font-black uppercase text-[10px] tracking-widest bg-rose-600 hover:bg-rose-700 text-white shadow-lg shadow-rose-600/20 border-none transition-all"
            >
              {isDeleting ? "Terminating..." : "Terminate"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
