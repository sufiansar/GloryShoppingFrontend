import { cn } from "@/lib/utils";
import { isHtmlContent, sanitizeRichTextHtml } from "@/lib/sanitizeHtml";

interface RichTextViewerProps {
  content?: string | null;
  className?: string;
}

export default function RichTextViewer({ content, className }: RichTextViewerProps) {
  if (!content || !content.trim()) return null;

  if (!isHtmlContent(content)) {
    const normalized = content.replace(/\r\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
    return (
      <div
        className={cn(
          "rich-text-plain text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line text-sm sm:text-base",
          className,
        )}
      >
        {normalized}
      </div>
    );
  }

  const sanitized = sanitizeRichTextHtml(content);

  return (
    <div
      className={cn("rich-text-content text-slate-700 dark:text-slate-300", className)}
      dangerouslySetInnerHTML={{ __html: sanitized }}
    />
  );
}
