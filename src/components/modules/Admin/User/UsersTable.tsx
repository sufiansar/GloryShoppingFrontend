"use client";

import { useState } from"react";
import { format } from"date-fns";
import {
 Table,
 TableBody,
 TableCell,
 TableHead,
 TableHeader,
 TableRow,
} from"@/components/ui/table";
import { Button } from"@/components/ui/button";
import { Badge } from"@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from"@/components/ui/avatar";
import {
 DropdownMenu,
 DropdownMenuContent,
 DropdownMenuItem,
 DropdownMenuLabel,
 DropdownMenuSeparator,
 DropdownMenuTrigger,
} from"@/components/ui/dropdown-menu";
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
 MoreHorizontal,
 User,
 Mail,
 Phone,
 Edit,
 Trash2,
 Shield,
 Eye, // Add Eye icon import
} from"lucide-react";
import { IUser } from"@/types/User.interface";
import { UserRole } from"@/lib/navItems.confiq";
import RoleChangeDialog from"./RoleChangeDialog";
import UserEditDialog from"./UserEditDialog";
import UserDetailsDialog from"./UserDetailsDialog";
import { deleteUserAccount } from"@/action/user/user.action";

interface UsersTableProps {
 users: IUser[];
 onUserUpdated: () => void;
}

export default function UsersTable({ users, onUserUpdated }: UsersTableProps) {
 const [selectedUser, setSelectedUser] = useState<IUser | null>(null);
 const [isRoleDialogOpen, setIsRoleDialogOpen] = useState(false);
 const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
 const [isDetailsDialogOpen, setIsDetailsDialogOpen] = useState(false); // Add this state
 const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
 const [isLoading, setIsLoading] = useState(false);

 const getRoleColor = (role: UserRole) => {
 switch (role) {
 case"SUPER_ADMIN":
 return"bg-red-100 text-red-800 hover:bg-red-100";
 case"ADMIN":
 return"bg-blue-100 text-blue-800 hover:bg-blue-100";
 case"USER":
 return"bg-green-100 text-green-800 hover:bg-green-100";
 default:
 return"bg-gray-100 text-gray-800 hover:bg-gray-100";
 }
 };

 const getStatusColor = (isActive: boolean, isVerified: boolean) => {
 if (!isActive) return"bg-gray-100 text-gray-800";
 if (!isVerified) return"bg-yellow-100 text-yellow-800";
 return"bg-green-100 text-green-800";
 };

 const handleViewDetails = (user: IUser) => {
 setSelectedUser(user);
 setIsDetailsDialogOpen(true);
 };

 const handleRoleChange = (user: IUser) => {
 setSelectedUser(user);
 setIsRoleDialogOpen(true);
 };

 const handleEditUser = (user: IUser) => {
 setSelectedUser(user);
 setIsEditDialogOpen(true);
 };

 const handleDeleteUser = (user: IUser) => {
 setSelectedUser(user);
 setIsDeleteDialogOpen(true);
 };

 const confirmDelete = async () => {
 if (!selectedUser) return;

 setIsLoading(true);
 try {
 await deleteUserAccount(selectedUser.id);

 onUserUpdated();
 setIsDeleteDialogOpen(false);
 } catch (error) {
 console.error("Error deleting user:", error);
 } finally {
 setIsLoading(false);
 }
 };

 const getInitials = (name: string) => {
 return name
 .split("")
 .map((part) => part[0])
 .join("")
 .toUpperCase()
 .slice(0, 2);
 };

 return (
 <>
      {/* Users Table - Clean White Card */}
      <div className="rounded-2xl border border-slate-200/80 bg-white shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-slate-50/90 border-b border-slate-200/80">
              <TableRow className="hover:bg-transparent">
                <TableHead className="py-3.5 pl-5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  User
                </TableHead>
                <TableHead className="py-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Contact
                </TableHead>
                <TableHead className="py-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Role
                </TableHead>
                <TableHead className="py-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Status
                </TableHead>
                <TableHead className="py-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Joined
                </TableHead>
                <TableHead className="py-3.5 pr-5 text-right text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users?.map((user) => (
                <TableRow
                  key={user.id}
                  className="border-b border-slate-100 hover:bg-pink-50/25 transition-colors group"
                >
                  <TableCell className="py-3.5 pl-5">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-10 w-10 rounded-xl border border-slate-200/80 shrink-0">
                        <AvatarImage
                          src={user.profileImage || ""}
                          className="object-cover"
                        />
                        <AvatarFallback className="bg-pink-50 text-[#ca428b] font-bold text-xs">
                          {getInitials(user.name)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900 truncate group-hover:text-[#ca428b] transition-colors">
                          {user.name}
                        </p>
                        <code className="text-[10px] font-mono text-slate-400">
                          ID: {user.id.substring(0, 8)}...
                        </code>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="py-3.5">
                    <div className="flex flex-col gap-1">
                      <div className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700">
                        <Mail className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                        <span className="truncate max-w-[200px]">
                          {user.email}
                        </span>
                      </div>
                      {user.phone && (
                        <div className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                          <Phone className="h-3 w-3 text-slate-400 shrink-0" />
                          <span>{user.phone}</span>
                        </div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="py-3.5 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-semibold ${
                        user.role === "SUPER_ADMIN"
                          ? "bg-rose-50 border-rose-200 text-rose-700"
                          : user.role === "ADMIN"
                            ? "bg-blue-50 border-blue-200 text-blue-700"
                            : "bg-emerald-50 border-emerald-200 text-emerald-700"
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          user.role === "SUPER_ADMIN"
                            ? "bg-rose-500"
                            : user.role === "ADMIN"
                              ? "bg-blue-500"
                              : "bg-emerald-500"
                        }`}
                      />
                      {user.role}
                    </span>
                  </TableCell>
                  <TableCell className="py-3.5 whitespace-nowrap">
                    <div className="flex flex-col gap-1">
                      <span
                        className={`inline-flex items-center justify-center px-2.5 py-0.5 rounded-full text-xs font-semibold w-fit border ${
                          user.isActive && user.isVerified
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : !user.isActive
                              ? "bg-slate-100 text-slate-600 border-slate-200"
                              : "bg-amber-50 text-amber-700 border-amber-200"
                        }`}
                      >
                        {user.isActive
                          ? user.isVerified
                            ? "Active"
                            : "Pending"
                          : "Inactive"}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        {user.addresses.length} address
                        {user.addresses.length !== 1 ? "es" : ""}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="py-3.5 whitespace-nowrap">
                    <span className="text-xs font-medium text-slate-600">
                      {format(new Date(user.createdAt), "MMM dd, yyyy")}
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
                          Actions
                        </DropdownMenuLabel>
                        <DropdownMenuItem
                          onClick={() => handleViewDetails(user)}
                          className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-semibold cursor-pointer"
                        >
                          <Eye className="h-3.5 w-3.5 text-blue-600" />
                          View Details
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => handleEditUser(user)}
                          className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-semibold cursor-pointer"
                        >
                          <Edit className="h-3.5 w-3.5 text-amber-600" />
                          Edit Profile
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => handleRoleChange(user)}
                          className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-semibold cursor-pointer"
                        >
                          <Shield className="h-3.5 w-3.5 text-purple-600" />
                          Change Role
                        </DropdownMenuItem>
                        <DropdownMenuSeparator className="my-1 bg-slate-100" />
                        <DropdownMenuItem
                          className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-semibold text-rose-600 focus:text-rose-600 focus:bg-rose-50 cursor-pointer"
                          onClick={() => handleDeleteUser(user)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete User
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

 <RoleChangeDialog
 open={isRoleDialogOpen}
 onOpenChange={setIsRoleDialogOpen}
 user={selectedUser}
 onSuccess={onUserUpdated}
 />

 <UserEditDialog
 open={isEditDialogOpen}
 onOpenChange={setIsEditDialogOpen}
 user={selectedUser}
 onSuccess={onUserUpdated}
 />

 <UserDetailsDialog
 open={isDetailsDialogOpen}
 onOpenChange={setIsDetailsDialogOpen}
 user={selectedUser}
 />

 <AlertDialog
 open={isDeleteDialogOpen}
 onOpenChange={setIsDeleteDialogOpen}
 >
 <AlertDialogContent>
 <AlertDialogHeader>
 <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
 <AlertDialogDescription>
 This action cannot be undone. This will permanently delete the
 user account and remove all associated data including addresses
 and reviews.
 </AlertDialogDescription>
 </AlertDialogHeader>
 <AlertDialogFooter>
 <AlertDialogCancel disabled={isLoading}>Cancel</AlertDialogCancel>
 <AlertDialogAction
 onClick={confirmDelete}
 disabled={isLoading}
 className="bg-red-600 hover:bg-red-700"
 >
 {isLoading ?"Deleting...":"Delete User"}
 </AlertDialogAction>
 </AlertDialogFooter>
 </AlertDialogContent>
 </AlertDialog>
 </>
 );
}
