"use client";

import { useState } from"react";
import { useRouter, useSearchParams } from"next/navigation";
import { Card } from"@/components/ui/card";
import {
 Table,
 TableBody,
 TableCell,
 TableHead,
 TableHeader,
 TableRow,
} from"@/components/ui/table";
import {
 DropdownMenu,
 DropdownMenuContent,
 DropdownMenuItem,
 DropdownMenuLabel,
 DropdownMenuSeparator,
 DropdownMenuTrigger,
} from"@/components/ui/dropdown-menu";
import { Button } from"@/components/ui/button";
import { Badge } from"@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from"@/components/ui/avatar";
import {
 MoreVertical,
 Eye,
 Edit,
 Trash2,
 CheckCircle2,
 XCircle,
 Star,
 MessageSquare,
 Package,
 Calendar,
 Filter,
 User,
 History,
 ShoppingBag
} from"lucide-react";

import { deleteReview, updateReview } from"@/action/review/review.action";
import { ReviewDetailsModal } from"./review-details-modal";
import { ReviewEditModal } from"./review-edit-modal";
import { ReviewDeleteModal } from"./review-delete-modal";
import { toast } from"sonner";
import Pagination from"@/components/Shared/Pagination";
import { formatDate } from"date-fns";
import { Separator } from"@/components/ui/separator";

interface Review {
 id: string;
 rating: number;
 comment: string;
 title?: string;
 status:"published"|"pending"|"hidden";
 createdAt: string;
 updatedAt: string;
 user: {
 id: string;
 name: string;
 email: string;
 avatar?: string;
 };
 product: {
 id: string;
 name: string;
 image?: string;
 };
}

interface ReviewsTableProps {
 initialData: Review[];
 pagination: {
 total: number;
 page: number;
 limit: number;
 totalPages: number;
 };
}

export function ReviewsTable({ initialData, pagination }: ReviewsTableProps) {
 const router = useRouter();
 const searchParams = useSearchParams();

 const [reviews, setReviews] = useState<Review[]>(initialData);
 const [selectedReview, setSelectedReview] = useState<Review | null>(null);
 const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
 const [isEditModalOpen, setIsEditModalOpen] = useState(false);
 const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

 const getRatingStars = (rating: number) => {
 return (
 <div className="flex items-center gap-0.5">
 {[1, 2, 3, 4, 5].map((star) => (
 <Star
 key={star}
 className={`h-3 w-3 ${star <= rating
 ?"fill-yellow-400 text-yellow-400"
 :"fill-slate-200 dark:fill-slate-700 text-slate-200 dark:text-slate-700"
 }`}
 />
 ))}
 </div>
 );
 };

 const handlePageChange = (page: number) => {
 const params = new URLSearchParams(searchParams.toString());
 params.set("page", page.toString());
 router.push(`/admin/dashboard/reviews?${params.toString()}`);
 };

 function onItemsPerPageChange(limit: number): void {
 const params = new URLSearchParams(searchParams.toString());
 params.set("limit", limit.toString());
 params.set("page","1");
 router.push(`/admin/dashboard/reviews?${params.toString()}`);
 }

 return (
 <div className="space-y-8">
      {/* Reviews Table - Clean White Card */}
      <div className="rounded-2xl border border-slate-200/80 bg-white shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-slate-50/90 border-b border-slate-200/80">
              <TableRow className="hover:bg-transparent">
                <TableHead className="py-3.5 pl-5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Customer
                </TableHead>
                <TableHead className="py-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Rating &amp; Review
                </TableHead>
                <TableHead className="py-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Product
                </TableHead>
                <TableHead className="py-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Date
                </TableHead>
                <TableHead className="py-3.5 pr-5 text-right text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {reviews.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-16">
                    <div className="flex flex-col items-center gap-1.5">
                      <span className="text-sm font-semibold text-slate-700">
                        No Reviews Found
                      </span>
                      <p className="text-xs text-slate-500">
                        No reviews match the selected filters.
                      </p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                reviews.map((review) => (
                  <TableRow
                    key={review.id}
                    className="border-b border-slate-100 hover:bg-pink-50/25 transition-colors group"
                  >
                    <TableCell className="py-3.5 pl-5">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-10 w-10 rounded-xl border border-slate-200/80 shrink-0">
                          <AvatarImage
                            src={review.user.avatar}
                            className="object-cover"
                          />
                          <AvatarFallback className="bg-pink-50 text-[#ca428b] font-bold text-xs">
                            {review.user.name.charAt(0).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-slate-900 truncate max-w-[140px]">
                            {review.user.name}
                          </p>
                          <p className="text-xs text-slate-500 truncate max-w-[160px]">
                            {review.user.email}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="py-3.5">
                      <div className="flex flex-col gap-1.5 max-w-[300px]">
                        <div className="flex items-center gap-2.5">
                          {getRatingStars(review.rating)}
                          <Badge
                            variant="outline"
                            className={`rounded-full text-[10px] font-semibold px-2 py-0 ${
                              review.status === "published"
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                : review.status === "pending"
                                  ? "bg-amber-50 text-amber-700 border-amber-200"
                                  : "bg-slate-100 text-slate-600 border-slate-200"
                            }`}
                          >
                            {review.status}
                          </Badge>
                        </div>
                        <div className="bg-slate-50/80 px-3 py-2 rounded-xl border border-slate-200/60">
                          {review.title && (
                            <p className="text-xs font-semibold text-slate-900 mb-0.5">
                              {review.title}
                            </p>
                          )}
                          <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                            {review.comment}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="py-3.5">
                      <div className="flex items-center gap-2.5">
                        <div className="h-10 w-10 rounded-xl bg-slate-50 border border-slate-200/80 overflow-hidden shrink-0">
                          {review.product.image ? (
                            <img
                              src={review.product.image}
                              alt={review.product.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <Package className="h-full w-full p-2 text-slate-300" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-slate-800 truncate max-w-[150px] group-hover:text-[#ca428b] transition-colors">
                            {review.product.name}
                          </p>
                          <code className="text-[10px] font-mono text-slate-400">
                            {review.product.id.slice(0, 8)}...
                          </code>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="py-3.5 whitespace-nowrap">
                      <div className="flex flex-col gap-0.5">
                        <div className="flex items-center gap-1.5 text-slate-700">
                          <Calendar className="h-3.5 w-3.5 text-slate-400" />
                          <span className="text-xs font-medium">
                            {formatDate(new Date(review.createdAt), "MMM d, yyyy")}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 text-slate-400">
                          <History className="h-3 w-3" />
                          <span className="text-[11px]">
                            Updated{" "}
                            {formatDate(new Date(review.updatedAt), "HH:mm")}
                          </span>
                        </div>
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
                          className="w-44 p-1.5 rounded-xl bg-white border border-slate-200 shadow-lg"
                        >
                          <DropdownMenuLabel className="text-xs font-semibold text-slate-400 px-2.5 py-1.5">
                            Operations
                          </DropdownMenuLabel>
                          <DropdownMenuItem
                            onClick={() => {
                              setSelectedReview(review);
                              setIsDetailsModalOpen(true);
                            }}
                            className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-semibold cursor-pointer"
                          >
                            <Eye className="h-3.5 w-3.5 text-blue-600" />
                            View Dossier
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => {
                              setSelectedReview(review);
                              setIsEditModalOpen(true);
                            }}
                            className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-semibold cursor-pointer"
                          >
                            <Edit className="h-3.5 w-3.5 text-amber-600" />
                            Update Record
                          </DropdownMenuItem>
                          <DropdownMenuSeparator className="my-1 bg-slate-100" />
                          <DropdownMenuItem
                            onClick={() => {
                              setSelectedReview(review);
                              setIsDeleteModalOpen(true);
                            }}
                            className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-semibold text-rose-600 focus:text-rose-600 focus:bg-rose-50 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Delete Entry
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

 {pagination && (
 <div className="p-8 bg-slate-50/30 dark:bg-slate-900/10 border-t border-slate-100 dark:border-slate-800/30">
 <Pagination
 currentPage={pagination.page}
 totalPages={pagination.totalPages}
 totalItems={pagination.total}
 itemsPerPage={pagination.limit}
 itemsPerPageOptions={[12, 24, 48, 96]}
 onPageChange={handlePageChange}
 onItemsPerPageChange={onItemsPerPageChange}
 />
 </div>
 )}
 </div>

 {/* View Modal */}
 <ReviewDetailsModal
 isOpen={isDetailsModalOpen}
 onClose={() => setIsDetailsModalOpen(false)}
 review={selectedReview}
 />

 {/* Edit Modal */}
 <ReviewEditModal
 isOpen={isEditModalOpen}
 onClose={() => setIsEditModalOpen(false)}
 review={selectedReview}
 onSave={(updated) => {
 setReviews((prev) =>
 prev.map((r) => (r.id === updated.id ? { ...r, ...updated } : r)),
 );
 }}
 />

 {/* Delete Modal */}
 <ReviewDeleteModal
 isOpen={isDeleteModalOpen}
 onClose={() => setIsDeleteModalOpen(false)}
 review={selectedReview}
 onDelete={() => {
 setReviews((prev) => prev.filter((r) => r.id !== selectedReview?.id));
 }}
 />
 </div>
 );
}
