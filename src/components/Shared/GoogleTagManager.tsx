"use client";

import Script from "next/script";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, Suspense } from "react";
import { trackPageView } from "@/lib/gtm";

const GTM_ID = "GTM-K9K4VHZ2";

/**
 * Component to track pageviews automatically on SPA route changes
 */
const GTMPageViewListener = () => {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    const url = searchParams?.toString()
      ? `${pathname}?${searchParams.toString()}`
      : pathname;

    trackPageView(url);
  }, [pathname, searchParams]);

  return null;
};

/**
 * Google Tag Manager component for tracking.
 */
export const GoogleTagManager = () => {
  return (
    <>
      <Suspense fallback={null}>
        <GTMPageViewListener />
      </Suspense>
      {/* Google Tag Manager */}
      <Script
        id="gtm-script"
        src={`https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`}
        strategy="afterInteractive"
      />
      <Script
        id="gtm-gtag-init"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
          `,
        }}
      />
    </>
  );
};
