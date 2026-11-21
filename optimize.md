# Complete Website Performance Optimization & Speed Enhancement

Act as a Senior Performance Engineer, Next.js Expert, and Technical SEO Specialist.

I want you to perform a complete performance optimization of my existing website. The primary goal is to make the website extremely fast, lightweight, responsive, SEO-friendly, and optimized for Google Core Web Vitals.

**IMPORTANT: Do not just provide recommendations. Inspect the entire existing project and implement the optimizations directly.**

## 1. Project Inspection
- Inspect the entire existing codebase before making changes.
- Identify the current framework, architecture, rendering strategy, dependencies, and performance bottlenecks.
- Check unnecessary JavaScript, CSS, large assets, and unused packages.
- Identify slow API requests and inefficient components.
- Preserve all existing features, functionality, API integrations, and business logic.

## 2. Image Optimization
Implement comprehensive image optimization:

- Use Next.js Image component wherever appropriate.
- Enable modern image formats such as WebP and AVIF.
- Implement lazy loading for below-the-fold images.
- Use priority loading for the main hero/LCP image only.
- Add appropriate width, height, and aspect ratios.
- Prevent image layout shifts.
- Generate responsive image sizes.
- Avoid loading unnecessarily large images.
- Optimize thumbnails and gallery images.
- Use appropriate image quality settings.
- Add meaningful ALT text to content images.
- Avoid lazy loading above-the-fold critical images.

## 3. Lazy Loading & Code Splitting
- Implement dynamic imports for heavy components.
- Lazy-load below-the-fold sections where appropriate.
- Lazy-load modals, galleries, maps, charts, and other heavy components.
- Split large JavaScript bundles.
- Remove unnecessary client-side rendering.
- Avoid loading unnecessary third-party scripts on initial page load.
- Use React Suspense and appropriate loading fallbacks.
- Ensure critical content remains accessible to search engines.

## 4. Next.js Performance Optimization
Apply framework-specific best practices:

- Use Server Components by default where applicable.
- Minimize unnecessary "use client" directives.
- Optimize server-side rendering and static generation.
- Use ISR where appropriate.
- Implement efficient data fetching.
- Avoid duplicate API requests.
- Reduce unnecessary component re-renders.
- Optimize React component structure.
- Use appropriate caching and revalidation strategies.
- Optimize route-level loading.
- Use production builds and remove development-only overhead.

## 5. CSS & JavaScript Optimization
- Remove unused CSS and JavaScript.
- Minimize unnecessary dependencies.
- Reduce bundle size.
- Avoid excessive animations.
- Use lightweight CSS transitions.
- Optimize font loading.
- Use font-display: swap.
- Preload only critical fonts.
- Avoid unnecessary layout recalculations.
- Minimize DOM complexity.

## 6. Core Web Vitals Optimization

Optimize the following Google Core Web Vitals:

| Metric | Target |
|---|---|
| LCP | ≤ 2.5 seconds |
| INP | ≤ 200 ms |
| CLS | ≤ 0.1 |
| FCP | ≤ 1.8 seconds |
| TTFB | As low as reasonably achievable |

Focus especially on:
- Largest Contentful Paint
- Interaction to Next Paint
- Cumulative Layout Shift
- Render-blocking resources
- Critical rendering path
- Main-thread blocking
- Network payload size

## 7. Caching & Network Optimization
- Configure appropriate browser caching.
- Implement immutable caching for versioned static assets.
- Configure cache-control headers.
- Optimize API response caching.
- Use CDN-compatible asset delivery.
- Enable Brotli or Gzip compression where supported.
- Optimize HTTP requests.
- Reduce unnecessary network round trips.
- Avoid caching sensitive or user-specific responses incorrectly.

## 8. SEO & Technical Optimization
Ensure performance improvements do not negatively affect SEO.

- Preserve all existing metadata.
- Optimize page titles and meta descriptions.
- Validate canonical URLs.
- Maintain XML sitemap and robots.txt.
- Ensure proper heading hierarchy.
- Preserve structured data and schema markup.
- Optimize internal linking.
- Ensure images have meaningful ALT attributes.
- Prevent accidental noindex directives.
- Maintain crawlable content.
- Avoid rendering critical SEO content exclusively after client-side interactions.

## 9. Third-Party Script Optimization
Inspect and optimize:
- Google Analytics 4
- Google Tag Manager
- Facebook Pixel
- Chat widgets
- External scripts
- Social media integrations

Load non-critical scripts using appropriate strategies such as lazy loading, afterInteractive, or requestIdleCallback where suitable.

Do not remove existing tracking or break conversion events.

## 10. Backend & API Performance
- Inspect slow API endpoints.
- Optimize database queries where applicable.
- Prevent N+1 query problems.
- Implement pagination for large datasets.
- Avoid unnecessary API calls.
- Optimize API payload sizes.
- Add suitable caching for public data.
- Ensure proper error handling and timeouts.
- Preserve authentication and authorization security.

## 11. Accessibility & Mobile Performance
- Optimize mobile-first rendering.
- Reduce layout shifts.
- Ensure buttons and links remain responsive.
- Maintain accessibility standards.
- Avoid oversized mobile assets.
- Ensure responsive images and typography.
- Test on low-end mobile devices and slower network conditions.

## 12. Performance Testing & Verification

After implementation:

1. Run the production build.
2. Fix all build errors and warnings caused by your changes.
3. Test all major website routes.
4. Verify image loading and lazy loading.
5. Verify API integrations.
6. Check mobile and desktop layouts.
7. Test existing forms, buttons, and navigation.
8. Run Lighthouse performance audits.
9. Check Core Web Vitals.
10. Compare performance before and after optimization.

Do not fabricate Lighthouse scores or performance results. Clearly distinguish between locally measured results and real-world field data.

## 13. Final Report

Provide a clear report containing:

- Performance issues discovered.
- Optimizations implemented.
- Files and components modified.
- Image optimization improvements.
- Lazy loading implementation.
- JavaScript and CSS bundle improvements.
- Caching configuration.
- SEO improvements.
- Before-and-after Lighthouse scores, if measured.
- Remaining performance issues.

## STRICT RULES

- Do not redesign the website.
- Do not change the existing UI or branding.
- Do not remove any existing functionality.
- Do not replace real API data with dummy data.
- Do not break existing integrations.
- Do not introduce unnecessary packages.
- Do not blindly enable caching without understanding the data.
- Do not lazy-load critical above-the-fold content.
- Do not claim optimization is complete without testing.

**FINAL OBJECTIVE: Make the existing website as fast and lightweight as reasonably possible while maintaining its current design, functionality, SEO structure, and data integrity.**

Start inspecting the project and implement the complete optimization now.