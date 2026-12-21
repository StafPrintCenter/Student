import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Outlet, createRootRouteWithContext, HeadContent, Scripts } from "@tanstack/react-router";
import { type ReactNode } from "react";
import { Toaster } from "sonner";
import appCss from "../styles.css?url";
import { SITE } from "@/data/site";
import logo from "@/assets/logos";
import { NotFoundComponent, ErrorComponent } from "@/components/errors";
import { HealthAutoRefresh } from "@/components/pages/health/AutoRefresh";
import { useSpcPageContext } from "@/lib/spc-intelligence";

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => {
    const PAGE_TITLE = `${SITE.tool} - Formez-vous et progressez à votre rythme | ${SITE.name}`;
    const PAGE_DESC = `Suivez vos formations, retrouvez vos sessions et développez vos compétences à votre rythme avec ${SITE.name}.`;

    return {
      meta: [
        { charSet: "utf-8" },
        { name: "viewport", content: "width=device-width, initial-scale=1, maximum-scale=5" },
        { name: "robots", content: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" },
        { title: PAGE_TITLE },
        { name: "description", content: PAGE_DESC },
        { name: "author", content: SITE.name },
        { name: "theme-color", content: "#0070B0" },

        /* Open Graph / Facebook / WhatsApp */
        { property: "og:title", content: PAGE_TITLE },
        { property: "og:description", content: PAGE_DESC },
        { property: "og:type", content: "website" },
        { property: "og:site_name", content: SITE.name },
        { property: "og:logo", content: `${logo.mc}` },
        { property: "og:image", content: `${logo.meta}` },
        { property: "og:image:width", content: "1200" },
        { property: "og:image:height", content: "630" },
        { property: "og:image:alt", content: `${SITE.name} - ${SITE.activity}` },
        { property: "og:locale", content: "fr_BJ" },

        /* Twitter / X */
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:image", content: `${logo.meta}` },
        { name: "twitter:title", content: PAGE_TITLE },
        { name: "twitter:description", content: PAGE_DESC },
        { name: "twitter:site", content: "@StafPrintCenter" },

        /* Google */
        { name: "google-site-verification", content: "OdKxHpVkBSxk0mj4vD4OTmZPdVi5pWzyCu4QPIMHy9A" },
      ],
      links: [
        { rel: "stylesheet", href: appCss },
        { rel: "icon", href: "/favicon.ico", type: "image/x-icon" },
        { rel: "preconnect", href: "https://fonts.googleapis.com" },
        { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "" },
        { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Inter:wght@300;400;500;600;700&display=swap" },
      ],
      scripts: [
        // { src: "https://ai.stafprint.com/widget.js", "data-app": "spc-student", async: true } as { src: string; async: boolean },
      ],
    };
  },

  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="fr">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      <HealthAutoRefresh />
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <Outlet />
      <Toaster richColors position="top-right" closeButton />
    </QueryClientProvider>
  );
}
