// components/admin/orders/AdminOrdersDashboard.tsx
"use client";

import React, { useState, useEffect } from"react";
import { useSearchParams, useRouter } from"next/navigation";
import {
 Card,
 CardContent,
 CardDescription,
 CardHeader,
 CardTitle,
} from"@/components/ui/card";
import { Button } from"@/components/ui/button";
import { Input } from"@/components/ui/input";
import {
 Select,
 SelectContent,
 SelectItem,
 SelectTrigger,
 SelectValue,
} from"@/components/ui/select";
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
import { Badge } from"@/components/ui/badge";
import {
 Search,
 MoreHorizontal,
 Eye,
 Edit,
 Trash2,
 Filter,
 Download,
 RefreshCw,
} from"lucide-react";
import {
 Dialog,
 DialogContent,
 DialogDescription,
 DialogFooter,
 DialogHeader,
 DialogTitle,
} from"@/components/ui/dialog";
import { Label } from"@/components/ui/label";
import { toast } from"sonner";
import { IOrder, OrderStatus } from"@/types/order.interface";
import {
 cancelOrder,
 getAllOrders,
 updateOrderStatus,
} from"@/action/order/order.action";
import OrderDetailsDialog from"./OrderDetailsDialog";
import UpdateStatusDialog from"./UpdateStatusDialog";
import DeleteOrderDialog from"./DeleteOrderDialog";
import Pagination from"@/components/Shared/Pagination";

interface OrdersResponse {
 data: IOrder[];
 pagination: {
 page: number;
 limit: number;
 total: number;
 totalPages: number;
 };
}

const AdminOrdersDashboard = () => {
 const router = useRouter();
 const searchParams = useSearchParams();

 const [orders, setOrders] = useState<IOrder[]>([]);
 const [loading, setLoading] = useState(true);
 const [searchTerm, setSearchTerm] = useState("");
 const [statusFilter, setStatusFilter] = useState<string>("all");
 const [selectedOrder, setSelectedOrder] = useState<IOrder | null>(null);
 const [isDetailsOpen, setIsDetailsOpen] = useState(false);
 const [isStatusUpdateOpen, setIsStatusUpdateOpen] = useState(false);
 const [isDeleteOpen, setIsDeleteOpen] = useState(false);

 // Pagination state
 const [pagination, setPagination] = useState({
 page: 1,
 limit: 10,
 total: 0,
 totalPages: 0,
 });

 // Fetch orders
 const fetchOrders = async () => {
 try {
 setLoading(true);

 const queryParams = new URLSearchParams();
 queryParams.set("page", pagination.page.toString());
 queryParams.set("limit", pagination.limit.toString());
 queryParams.set("sortBy","createdAt");
 queryParams.set("sortOrder","desc");

 if (searchTerm) {
 queryParams.set("searchTerm", searchTerm);
 }

 if (statusFilter !=="all") {
 queryParams.set("status", statusFilter);
 }

 const response = await getAllOrders(queryParams.toString());
 console.log(response);

 if (response?.data) {
 const mappedOrders = response.data.map((order: any) => ({
 ...order,
 orderDate: order.orderDate || order.createdAt,
 deliveryDetails: order.deliveryDetails || {},
 })) as IOrder[];
 setOrders(mappedOrders);

 if (response &&"pagination"in response) {
 setPagination((response as unknown as OrdersResponse).pagination);
 }
 }
 } catch (error) {
 console.error("Error fetching orders:", error);
 toast.error("Failed to fetch orders");
 } finally {
 setLoading(false);
 }
 };

 // Initial fetch
 useEffect(() => {
 fetchOrders();
 }, [pagination.page, pagination.limit, statusFilter]);

 // Handle search
 const handleSearch = () => {
 setPagination((prev) => ({ ...prev, page: 1 }));
 fetchOrders();
 };

 // Clear filters
 const clearFilters = () => {
 setSearchTerm("");
 setStatusFilter("all");
 setPagination((prev) => ({ ...prev, page: 1 }));
 };

 // Status badge colors
 const getStatusBadge = (status: OrderStatus) => {
 switch (status) {
 case OrderStatus.PENDING:
 return (
 <Badge
 variant="outline"
 className="bg-yellow-50 text-yellow-700 border-yellow-200"
 >
 Pending
 </Badge>
 );
 case OrderStatus.PAID:
 return (
 <Badge
 variant="outline"
 className="bg-blue-50 text-blue-700 border-blue-200"
 >
 Paid
 </Badge>
 );
 case OrderStatus.SHIPPED:
 return (
 <Badge
 variant="outline"
 className="bg-purple-50 text-purple-700 border-purple-200"
 >
 Shipped
 </Badge>
 );
 case OrderStatus.COMPLETED:
 return (
 <Badge
 variant="outline"
 className="bg-green-50 text-green-700 border-green-200"
 >
 Delivered
 </Badge>
 );
 case OrderStatus.CANCELLED:
 return (
 <Badge
 variant="outline"
 className="bg-red-50 text-red-700 border-red-200"
 >
 Cancelled
 </Badge>
 );
 default:
 return <Badge variant="outline">{status}</Badge>;
 }
 };

 // Format date
 const formatDate = (date: Date | string) => {
 return new Date(date).toLocaleDateString("en-US", {
 year:"numeric",
 month:"short",
 day:"numeric",
 hour:"2-digit",
 minute:"2-digit",
 });
 };

 // Format currency
 const formatCurrency = (amount: number) => {
 return new Intl.NumberFormat("en-US", {
 style:"currency",
 currency:"USD",
 }).format(amount);
 };

 // Handle status update
 const handleStatusUpdate = async (
 orderId: string,
 newStatus: OrderStatus,
 ) => {
 try {
 const response = await updateOrderStatus(orderId, newStatus);

 if (response?.data) {
 toast.success(`Order status updated to ${newStatus}`);
 fetchOrders();
 setIsStatusUpdateOpen(false);
 setSelectedOrder(null);
 }
 } catch (error) {
 console.error("Error updating order status:", error);
 toast.error("Failed to update order status");
 }
 };

 // Handle order cancellation
 const handleCancelOrder = async (orderId: string) => {
 try {
 const response = await cancelOrder(orderId);

 if (response?.data) {
 toast.success("Order cancelled successfully");
 fetchOrders();
 setIsDeleteOpen(false);
 setSelectedOrder(null);
 }
 } catch (error) {
 console.error("Error cancelling order:", error);
 toast.error("Failed to cancel order");
 }
 };

 // Handle page change
 const handlePageChange = (newPage: number) => {
 setPagination((prev) => ({ ...prev, page: newPage }));
 };

 return (
 <div className="space-y-8 animate-in fade-in duration-700 pb-10">


 {/* Filter Matrix */}
 <div className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl p-6 rounded-[2.5rem] border border-white/40 dark:border-slate-800/50 shadow-sm relative z-20">
 <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
 <div className="relative group">
 <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"/>
 <Input
 placeholder="Search by Order ID, Customer..."
 value={searchTerm}
 onChange={(e) => setSearchTerm(e.target.value)}
 onKeyDown={(e) => e.key ==="Enter"&& handleSearch()}
 className="h-14 pl-11 bg-white/60 dark:bg-slate-800/40 backdrop-blur-md border-primary/40 dark:border-primary/40 rounded-2xl shadow-inner focus-visible:ring-primary-custom/30 font-bold transition-all duration-300"
 />
 </div>

 <Select value={statusFilter} onValueChange={setStatusFilter}>
 <SelectTrigger className="h-14 bg-white/60 dark:bg-slate-800/40 backdrop-blur-md border-primary/40 dark:border-primary/40 rounded-2xl shadow-inner focus:ring-primary-custom/30 font-bold transition-all duration-300 text-sm">
 <SelectValue placeholder="Filter by status"/>
 </SelectTrigger>
 <SelectContent className="rounded-2xl border-white/20 dark:border-slate-800/50 backdrop-blur-2xl">
 <SelectItem value="all"className="rounded-xl font-bold text-sm">All Status</SelectItem>
 <SelectItem value="PENDING"className="rounded-xl font-bold text-sm text-amber-500">Pending</SelectItem>
 <SelectItem value="PROCESSING"className="rounded-xl font-bold text-sm text-blue-500">Processing</SelectItem>
 <SelectItem value="SHIPPED"className="rounded-xl font-bold text-sm text-purple-500">Shipped</SelectItem>
 <SelectItem value="DELIVERED"className="rounded-xl font-bold text-sm text-green-500">Delivered</SelectItem>
 <SelectItem value="CANCELLED"className="rounded-xl font-bold text-sm text-rose-500">Cancelled</SelectItem>
 </SelectContent>
 </Select>

 <div className="flex gap-3 h-14">
 <Button 
 onClick={handleSearch} 
 className="flex-1 rounded-2xl h-full bg-primary-custom text-white font-medium text-sm shadow-lg shadow-primary-custom/20 hover:shadow-primary-custom/40 transition-all border-none"
 >
 <Filter className="h-3.5 w-3.5 mr-2"/>
 Apply Filters
 </Button>
 <Button 
 variant="outline"
 onClick={clearFilters}
 className="rounded-2xl h-full px-6 border-rose-500/20 bg-rose-500/10 hover:bg-rose-500/20 text-sm font-medium text-rose-500 transition-all"
 >
 Clear
 </Button>
 </div>
 </div>
 </div>

      {/* Orders Table - Clean White Card */}
      <div className="rounded-2xl border border-slate-200/80 bg-white shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-slate-50/90 border-b border-slate-200/80">
              <TableRow className="hover:bg-transparent">
                <TableHead className="py-3.5 pl-5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Order ID
                </TableHead>
                <TableHead className="py-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Customer
                </TableHead>
                <TableHead className="py-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Date
                </TableHead>
                <TableHead className="py-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Amount
                </TableHead>
                <TableHead className="py-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Status
                </TableHead>
                <TableHead className="py-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Items
                </TableHead>
                <TableHead className="py-3.5 pr-5 text-right text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-16">
                    <div className="flex flex-col items-center gap-3">
                      <RefreshCw className="h-6 w-6 animate-spin text-[#ca428b]" />
                      <span className="text-xs font-semibold text-slate-500">
                        Loading orders...
                      </span>
                    </div>
                  </TableCell>
                </TableRow>
              ) : orders.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-16">
                    <span className="text-sm font-medium text-slate-500">
                      No Orders Found
                    </span>
                  </TableCell>
                </TableRow>
              ) : (
                orders.map((order) => (
                  <TableRow
                    key={order.id}
                    className="border-b border-slate-100 hover:bg-pink-50/25 transition-colors group"
                  >
                    <TableCell className="py-3.5 pl-5 whitespace-nowrap">
                      <span className="text-xs font-semibold font-mono text-[#ca428b] bg-pink-50 px-2.5 py-1 rounded-lg border border-pink-200/70">
                        #{order.id?.slice(-8).toUpperCase()}
                      </span>
                    </TableCell>
                    <TableCell className="py-3.5">
                      <div className="flex flex-col">
                        <span className="text-sm font-semibold text-slate-900 group-hover:text-[#ca428b] transition-colors">
                          {order.deliveryDetails?.name || "Anonymous Entity"}
                        </span>
                        <span className="text-xs text-slate-500 lowercase">
                          {order.deliveryDetails?.email}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="py-3.5 whitespace-nowrap">
                      <div className="flex flex-col">
                        <span className="text-xs font-semibold text-slate-700">
                          {new Date(
                            order.orderDate || order.createdAt,
                          ).toLocaleDateString("en-GB", {
                            day: "2-digit",
                            month: "short",
                          })}
                        </span>
                        <span className="text-[11px] text-slate-400">
                          {new Date(
                            order.orderDate || order.createdAt,
                          ).toLocaleTimeString("en-GB", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="py-3.5 whitespace-nowrap">
                      <span className="text-sm font-bold text-slate-900">
                        {formatCurrency(order.amount)}
                      </span>
                    </TableCell>
                    <TableCell className="py-3.5 whitespace-nowrap">
                      {getStatusBadge(order.status)}
                    </TableCell>
                    <TableCell className="py-3.5 whitespace-nowrap">
                      <span className="inline-flex items-center px-2.5 py-0.5 bg-slate-100 rounded-md font-semibold text-xs text-slate-700 border border-slate-200/70">
                        {order.items?.length || 0} Units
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
                          className="w-44 p-1.5 rounded-xl bg-white border border-slate-200 shadow-lg"
                        >
                          <DropdownMenuLabel className="text-xs font-semibold text-slate-400 px-2.5 py-1.5">
                            Actions
                          </DropdownMenuLabel>
                          <DropdownMenuItem
                            onClick={() => {
                              setSelectedOrder(order);
                              setIsDetailsOpen(true);
                            }}
                            className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-semibold cursor-pointer"
                          >
                            <Eye className="h-3.5 w-3.5 text-blue-600" />
                            View Details
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => {
                              setSelectedOrder(order);
                              setIsStatusUpdateOpen(true);
                            }}
                            disabled={order.status === OrderStatus.CANCELLED}
                            className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-semibold cursor-pointer"
                          >
                            <Edit className="h-3.5 w-3.5 text-amber-600" />
                            Update Status
                          </DropdownMenuItem>
                          <DropdownMenuSeparator className="my-1 bg-slate-100" />
                          <DropdownMenuItem
                            onClick={() => {
                              setSelectedOrder(order);
                              setIsDeleteOpen(true);
                            }}
                            disabled={order.status === OrderStatus.CANCELLED}
                            className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-semibold text-rose-600 focus:text-rose-600 focus:bg-rose-50 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Cancel Order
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
      </div>

 {/* Pagination */}
 {pagination.totalPages > 0 && (
 <Pagination
 currentPage={pagination.page}
 totalPages={pagination.totalPages}
 totalItems={pagination.total}
 itemsPerPage={pagination.limit}
 onPageChange={handlePageChange}
 onItemsPerPageChange={(limit) => setPagination(prev => ({ ...prev, limit, page: 1 }))}
 className="mt-6 pt-2"
 />
 )}

 {/* Dialogs */}
 {selectedOrder && (
 <>
 <OrderDetailsDialog
 order={selectedOrder}
 isOpen={isDetailsOpen}
 onClose={() => {
 setIsDetailsOpen(false);
 setSelectedOrder(null);
 }}
 onStatusUpdate={() => {
 setIsDetailsOpen(false);
 setIsStatusUpdateOpen(true);
 }}
 />

 <UpdateStatusDialog
 order={selectedOrder}
 isOpen={isStatusUpdateOpen}
 onClose={() => {
 setIsStatusUpdateOpen(false);
 setSelectedOrder(null);
 }}
 onUpdate={handleStatusUpdate}
 />

 <DeleteOrderDialog
 order={selectedOrder}
 isOpen={isDeleteOpen}
 onClose={() => {
 setIsDeleteOpen(false);
 setSelectedOrder(null);
 }}
 onConfirm={handleCancelOrder}
 />
 </>
 )}
 </div>
 );
};

export default AdminOrdersDashboard;
