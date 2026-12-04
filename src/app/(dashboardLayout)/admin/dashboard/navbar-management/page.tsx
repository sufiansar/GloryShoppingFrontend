import { Metadata } from "next";
import { NavbarManagement } from "@/components/modules/Admin/Navbar/NavbarManagement";

export const metadata: Metadata = {
  title: "Navbar Management | Admin Dashboard",
  description:
    "Manage dynamic dropdown links inside the fixed storefront navigation menus.",
};

export default function AdminNavbarManagementPage() {
  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto">
      <NavbarManagement />
    </div>
  );
}
