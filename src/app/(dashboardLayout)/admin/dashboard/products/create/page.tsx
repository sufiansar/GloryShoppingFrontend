import CreateProductForm from "@/components/modules/Admin/Products/CreateProductForm";

export default function CreateProductPage() {
  return (
    <div className="w-full space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white tracking-tight">
          Create Product
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Follow the 7 simple steps below to add a new product to your store.
        </p>
      </div>

      <CreateProductForm />
    </div>
  );
}
