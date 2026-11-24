"use client";

import CreateProductForm from "./CreateProductForm";

interface EditProductFormProps {
  product: any;
}

export default function EditProductForm({ product }: EditProductFormProps) {
  return <CreateProductForm initialProduct={product} mode="edit" />;
}
