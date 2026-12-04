/**
 * Safe, isomorphic HTML sanitizer & rich-text utilities for product descriptions and ingredients.
 * Preserves Quill v2 formatting tags, classes (alignment, indentation, colors, lists), and safe inline styles
 * while stripping scripts, iframes, event handlers, and unsafe URLs.
 */

const ALLOWED_TAGS = new Set([
  "p",
  "br",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "s",
  "strike",
  "del",
  "ul",
  "ol",
  "li",
  "blockquote",
  "pre",
  "code",
  "a",
  "span",
  "div",
  "sub",
  "sup",
  "hr",
]);

const STRIP_WITH_CONTENT_TAGS = new Set([
  "script",
  "style",
  "iframe",
  "object",
  "embed",
  "noscript",
  "svg",
  "math",
  "form",
  "input",
  "textarea",
  "select",
  "button",
]);

const SAFE_CLASS_PREFIXES = [
  "ql-align-",
  "ql-indent-",
  "ql-color-",
  "ql-bg-",
  "ql-font-",
  "ql-size-",
  "ql-direction-",
];

const SAFE_STYLE_PROPS = new Set([
  "color",
  "background-color",
  "text-align",
  "font-weight",
  "font-style",
  "text-decoration",
]);

export function isHtmlContent(value?: string | null): boolean {
  if (!value || typeof value !== "string") return false;
  return /<\/?[a-z][\s\S]*>/i.test(value.trim());
}

export function hasRichTextContent(value?: string | null): boolean {
  if (!value || typeof value !== "string") return false;
  const plain = value
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/gi, " ")
    .trim();
  return plain.length > 0;
}

function sanitizeStyleValue(styleAttr: string): string {
  const lower = styleAttr.toLowerCase();
  if (
    lower.includes("expression") ||
    lower.includes("javascript:") ||
    lower.includes("vbscript:") ||
    lower.includes("url(") ||
    lower.includes("@import")
  ) {
    return "";
  }

  const safeDeclarations: string[] = [];
  for (const decl of styleAttr.split(";")) {
    const colonIndex = decl.indexOf(":");
    if (colonIndex === -1) continue;
    const prop = decl.slice(0, colonIndex).trim().toLowerCase();
    const val = decl.slice(colonIndex + 1).trim();
    if (SAFE_STYLE_PROPS.has(prop) && val) {
      // Allow safe color strings, keywords, alignment keywords
      if (/^[a-zA-Z0-9#(),.\s%-]+$/.test(val)) {
        safeDeclarations.push(`${prop}: ${val}`);
      }
    }
  }
  return safeDeclarations.join("; ");
}

function sanitizeClassValue(classAttr: string): string {
  return classAttr
    .split(/\s+/)
    .filter(
      (cls) =>
        cls === "ql-ui" ||
        SAFE_CLASS_PREFIXES.some((prefix) => cls.startsWith(prefix)),
    )
    .join(" ");
}

function isSafeHref(href: string): boolean {
  const trimmed = href.trim().toLowerCase();
  if (!trimmed) return false;
  if (
    trimmed.startsWith("https://") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("mailto:") ||
    trimmed.startsWith("tel:") ||
    trimmed.startsWith("/") ||
    trimmed.startsWith("#")
  ) {
    return true;
  }
  return false;
}

export function sanitizeRichTextHtml(html?: string | null): string {
  if (!html || typeof html !== "string") return "";

  let clean = html;

  // Strip dangerous tags along with their inner content
  for (const tag of STRIP_WITH_CONTENT_TAGS) {
    const pairRegex = new RegExp(
      `<${tag}\\b[^>]*>[\\s\\S]*?<\\/${tag}>`,
      "gi",
    );
    clean = clean.replace(pairRegex, "");
    const selfRegex = new RegExp(`<${tag}\\b[^>]*\\/?>`, "gi");
    clean = clean.replace(selfRegex, "");
  }

  // Strip HTML comments
  clean = clean.replace(/<!--[\s\S]*?-->/g, "");

  // Sanitize remaining tags & attributes
  clean = clean.replace(
    /<(\/?)([a-zA-Z0-9-]+)([^>]*)>/g,
    (fullMatch, slash: string, rawTagName: string, rawAttrs: string) => {
      const tagName = rawTagName.toLowerCase();
      if (!ALLOWED_TAGS.has(tagName)) {
        return "";
      }

      if (slash === "/") {
        return `</${tagName}>`;
      }

      const attrs: string[] = [];

      // Parse attributes safely (double-quoted, single-quoted, or unquoted)
      const attrRegex =
        /([a-zA-Z0-9-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
      let match: RegExpExecArray | null;

      let hasHref = false;
      while ((match = attrRegex.exec(rawAttrs)) !== null) {
        const attrName = match[1].toLowerCase();
        const attrVal = match[2] ?? match[3] ?? match[4] ?? "";

        if (attrName.startsWith("on")) continue;

        if (attrName === "class") {
          const safeCls = sanitizeClassValue(attrVal);
          if (safeCls) attrs.push(`class="${safeCls}"`);
        } else if (attrName === "style") {
          const safeStyle = sanitizeStyleValue(attrVal);
          if (safeStyle) attrs.push(`style="${safeStyle}"`);
        } else if (attrName === "data-list" && tagName === "li") {
          if (
            attrVal === "bullet" ||
            attrVal === "ordered" ||
            attrVal === "checked" ||
            attrVal === "unchecked"
          ) {
            attrs.push(`data-list="${attrVal}"`);
          }
        } else if (attrName === "href" && tagName === "a") {
          if (isSafeHref(attrVal)) {
            const escaped = attrVal.replace(/"/g, "&quot;");
            attrs.push(`href="${escaped}"`);
            hasHref = true;
          }
        } else if (attrName === "target" && tagName === "a") {
          if (attrVal === "_blank") {
            attrs.push(`target="_blank"`);
          }
        }
      }

      if (tagName === "a" && hasHref) {
        if (!attrs.some((a) => a.startsWith("target="))) {
          attrs.push(`target="_blank"`);
        }
        attrs.push(`rel="noopener noreferrer"`);
      }

      const selfClosing = tagName === "br" || tagName === "hr" ? " /" : "";
      const attrString = attrs.length > 0 ? ` ${attrs.join(" ")}` : "";
      return `<${tagName}${attrString}${selfClosing}>`;
    },
  );

  return clean;
}
