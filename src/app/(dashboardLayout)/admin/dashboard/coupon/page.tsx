import { Metadata } from "next";
import { CouponManagement } from "@/components/modules/Admin/Coupon/CouponManagement";

export const metadata: Metadata = {
  title: "Coupon Management | Admin Dashboard",
  description: "Manage dynamic promotional coupon codes and product-level discounts.",
};

export default function AdminCouponSingularPage() {
  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto">
      <CouponManagement />
    </div>
  );
}
