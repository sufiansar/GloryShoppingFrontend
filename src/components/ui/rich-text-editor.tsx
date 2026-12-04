"use client";

import dynamic from "next/dynamic";
import "react-quill-new/dist/quill.snow.css";
import { cn } from "@/lib/utils";

const QuillEditor = dynamic(() => import("react-quill-new"), {
  ssr: false,
  loading: () => (
    <div className="h-[240px] w-full bg-gray-50 dark:bg-slate-800/50 animate-pulse rounded-xl border border-gray-200 dark:border-slate-700" />
  ),
});

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  minHeight?: number;
}

const TOOLBAR_OPTIONS = [
  [{ header: [1, 2, 3, false] }],
  ["bold", "italic", "underline", "strike"],
  [{ color: [] }, { background: [] }],
  [{ list: "ordered" }, { list: "bullet" }],
  [{ align: [] }],
  ["link"],
  ["clean"],
];

export default function RichTextEditor({
  value,
  onChange,
  placeholder = "Start typing...",
  className,
  minHeight = 200,
}: RichTextEditorProps) {
  return (
    <div
      className={cn(
        "rich-text-editor-wrapper rounded-xl overflow-hidden border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800/60 focus-within:border-[#ca428b] focus-within:ring-1 focus-within:ring-[#ca428b] transition-all",
        className,
      )}
      style={{ ["--editor-min-height" as any]: `${minHeight}px` }}
    >
      <QuillEditor
        theme="snow"
        value={value || ""}
        onChange={onChange}
        modules={{
          toolbar: TOOLBAR_OPTIONS,
        }}
        placeholder={placeholder}
      />
    </div>
  );
}
