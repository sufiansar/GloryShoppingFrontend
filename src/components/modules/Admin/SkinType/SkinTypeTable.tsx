// components/skin-management/SkinTypeTable.tsx
"use client";

import { useState, useEffect } from"react";
import {
 Table,
 TableBody,
 TableCell,
 TableHead,
 TableHeader,
 TableRow,
} from"@/components/ui/table";
import { Button } from"@/components/ui/button";
import { Input } from"@/components/ui/input";
import {
 DropdownMenu,
 DropdownMenuContent,
 DropdownMenuItem,
 DropdownMenuTrigger,
 DropdownMenuLabel,
 DropdownMenuSeparator
} from"@/components/ui/dropdown-menu";
import { MoreVertical, Search, Trash2, Edit3, Calendar, FileText, Fingerprint, ShieldCheck, RefreshCw } from"lucide-react";

import {
 AlertDialog,
 AlertDialogAction,
 AlertDialogCancel,
 AlertDialogContent,
 AlertDialogDescription,
 AlertDialogFooter,
 AlertDialogHeader,
 AlertDialogTitle,
} from"@/components/ui/alert-dialog";
import {
 deleteSkinTypeByID,
 getAllSkinType,
} from"@/action/skinType/skin.action";
import { SkinTypeForm } from"./SkinTypeForm";
import Pagination from"@/components/Shared/Pagination";

export default function SkinTypeTable() {
 const [skinTypes, setSkinTypes] = useState<any[]>([]);
 const [loading, setLoading] = useState(true);
 const [searchTerm, setSearchTerm] = useState("");
 const [deleteId, setDeleteId] = useState<string | null>(null);
 const [currentPage, setCurrentPage] = useState(1);
 const [totalPages, setTotalPages] = useState(1);

 const fetchSkinTypes = async (page = 1) => {
 setLoading(true);
 try {
 const queryString = `?page=${page}&limit=10&searchTerm=${searchTerm}`;
 const result = (await getAllSkinType(queryString)) as any;
 setSkinTypes(result.data || []);
 setTotalPages(result.pagination?.totalPages || 1);
 setCurrentPage(page);
 } catch (error) {
 console.error("Failed to fetch skin types:", error);
 } finally {
 setLoading(false);
 }
 };

 useEffect(() => {
 fetchSkinTypes();
 }, [searchTerm]);

 const handleDelete = async (id: string) => {
 try {
 await deleteSkinTypeByID(id);
 fetchSkinTypes(currentPage);
 setDeleteId(null);
 } catch (error) {
 console.error("Failed to delete skin type:", error);
 }
 };

 return (
 <div className="space-y-6">
      {/* Search and Action Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
        <div className="relative w-full sm:w-80">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <Input
            placeholder="Search skin types..."
            className="pl-10 h-10 bg-slate-50/70 border-slate-200 rounded-xl text-sm focus-visible:ring-[#ca428b]/25"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <SkinTypeForm mode="create" onSuccess={() => fetchSkinTypes()} />
      </div>

      {/* Table Container */}
      <div className="rounded-2xl border border-slate-200/80 bg-white shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-slate-50/90 border-b border-slate-200/80">
              <TableRow className="hover:bg-transparent">
                <TableHead className="py-3.5 pl-5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Profile Name
                </TableHead>
                <TableHead className="py-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Description
                </TableHead>
                <TableHead className="py-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Created Date
                </TableHead>
                <TableHead className="py-3.5 pr-5 text-right text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-16">
                    <div className="flex flex-col items-center gap-3">
                      <RefreshCw className="h-6 w-6 animate-spin text-[#ca428b]" />
                      <span className="text-xs font-semibold text-slate-500">
                        Loading skin types...
                      </span>
                    </div>
                  </TableCell>
                </TableRow>
              ) : skinTypes.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-16">
                    <div className="flex flex-col items-center gap-1.5">
                      <Fingerprint className="h-8 w-8 text-slate-300" />
                      <span className="text-sm font-semibold text-slate-700">
                        No Profiles Found
                      </span>
                      <p className="text-xs text-slate-500">
                        No data matches your query.
                      </p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                skinTypes.map((skinType) => (
                  <TableRow
                    key={skinType.id}
                    className="border-b border-slate-100 hover:bg-pink-50/25 transition-colors group"
                  >
                    <TableCell className="py-3.5 pl-5">
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 rounded-xl bg-pink-50 flex items-center justify-center border border-pink-100 text-[#ca428b] shrink-0">
                          <Fingerprint className="h-4 w-4" />
                        </div>
                        <div className="flex flex-col">
                          <span className="text-sm font-semibold text-slate-900">
                            {skinType.name}
                          </span>
                          <code className="text-[10px] font-mono text-slate-400">
                            ID: {skinType.id.slice(0, 8)}
                          </code>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="py-3.5">
                      <p className="text-xs text-slate-600 line-clamp-2 max-w-md">
                        {skinType.description || "No description provided."}
                      </p>
                    </TableCell>
                    <TableCell className="py-3.5 whitespace-nowrap">
                      <div className="flex items-center gap-1.5 text-slate-600">
                        <Calendar className="h-3.5 w-3.5 text-slate-400" />
                        <span className="text-xs font-medium">
                          {new Date(skinType.createdAt).toLocaleDateString(
                            undefined,
                            {
                              year: "numeric",
                              month: "short",
                              day: "numeric",
                            },
                          )}
                        </span>
                      </div>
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
                          className="w-48 p-1.5 rounded-xl bg-white border border-slate-200 shadow-lg"
                        >
                          <DropdownMenuLabel className="text-xs font-semibold text-slate-400 px-2.5 py-1.5">
                            Actions
                          </DropdownMenuLabel>
                          <DropdownMenuItem asChild className="p-0 focus:bg-transparent">
                            <SkinTypeForm
                              mode="edit"
                              initialData={skinType}
                              onSuccess={() => fetchSkinTypes(currentPage)}
                            />
                          </DropdownMenuItem>
                          <DropdownMenuSeparator className="my-1 bg-slate-100" />
                          <DropdownMenuItem
                            onClick={() => setDeleteId(skinType.id)}
                            className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-semibold text-rose-600 focus:text-rose-600 focus:bg-rose-50 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Delete Profile
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

 {/* Pagination Console */}
 <Pagination
 currentPage={currentPage}
 totalPages={totalPages}
 totalItems={skinTypes.length > 0 ? (totalPages > 1 ? totalPages * 10 : skinTypes.length) : 0}
 itemsPerPage={10}
 onPageChange={fetchSkinTypes}
 className="p-8 bg-slate-50/30 dark:bg-slate-900/10 border-t border-slate-100 dark:border-slate-800/30"
 />
 </div>

 {/* Delete Confirmation Dialog */}
 <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
 <AlertDialogContent className="max-w-md p-0 overflow-hidden premium-glass-dialog border-none rounded-[3rem]">
 <div className="p-10 flex flex-col items-center text-center gap-8">
 <div className="relative">
 <div className="absolute inset-0 bg-rose-500/20 blur-2xl rounded-full scale-110"/>
 <div className="relative h-20 w-20 rounded-[2rem] bg-rose-500/10 border border-rose-500/20 flex items-center justify-center">
 <Trash2 className="h-10 w-10 text-rose-500"/>
 </div>
 </div>

 <div className="space-y-2">
 <span className="text-sm font-medium tracking-[0.3em] text-rose-500">System Alert: Purge Sequence</span>
 <AlertDialogTitle className="text-3xl font-medium text-slate-900 dark:text-white leading-tight">Confirm Purge</AlertDialogTitle>
 <AlertDialogDescription className="font-medium text-slate-500 text-sm max-w-[300px] mx-auto leading-relaxed">
 Are you absolutely sure you want to purge this bio-classification? This action is non-reversible and will permanently erase the data.
 </AlertDialogDescription>
 </div>

 <div className="flex flex-col w-full gap-3">
 <Button 
 variant="destructive"
 onClick={() => deleteId && handleDelete(deleteId)}
 className="h-16 rounded-2xl bg-rose-500 text-white font-medium text-sm hover:bg-rose-600 transition-all shadow-xl shadow-rose-500/20 active:scale-[0.98]"
 >
 Execute Purge
 </Button>
 <AlertDialogCancel className="h-14 rounded-2xl border-slate-200 dark:border-slate-800 font-medium text-sm hover:bg-slate-100 dark:hover:bg-slate-800 transition-all active:scale-[0.98] bg-transparent">
 Abort Command
 </AlertDialogCancel>
 </div>
 </div>
 </AlertDialogContent>
 </AlertDialog>
 </div>
 );
}
