import { getProductById } from "@/action/product/product.action";
import EditProductForm from "@/components/modules/Admin/Products/EditProductForm";
import { notFound } from "next/navigation";

interface EditProductPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function EditProductPage({
  params,
}: EditProductPageProps) {
  const { id } = await params;

  // Fetch product data
  const response = await getProductById(id);
  const product = response?.data;

  if (!product) {
    notFound();
  }

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white tracking-tight">
          Edit Product: {product.name}
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Follow the 7 simple steps below to update this product in your store.
        </p>
      </div>

      <EditProductForm product={product} />
    </div>
  );
}
