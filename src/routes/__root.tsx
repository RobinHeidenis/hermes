import {
  ColorSchemeScript,
  createTheme,
  mantineHtmlProps,
  MantineProvider,
  v8CssVariablesResolver,
} from "@mantine/core";
import { modals, ModalsProvider } from "@mantine/modals";
import { Notifications } from "@mantine/notifications";
import type { QueryClient } from "@tanstack/react-query";
import {
  createRootRouteWithContext,
  HeadContent,
  Outlet,
  Scripts,
  useLocation,
} from "@tanstack/react-router";
import { type PropsWithChildren, useEffect } from "react";
import { userQuery } from "~/lib/queries";
import styles from "~/styles/globals.css?url";

const theme = createTheme({
  defaultRadius: "sm",
  breakpoints: {
    sm: "40em",
    md: "47em",
    lg: "64em",
    xl: "80em",
    "2xl": "96em",
    "3xl": "131.25em",
  },
});

export const Route = createRootRouteWithContext<{
  queryClient: QueryClient;
}>()({
  beforeLoad: async ({ context }) => ({
    user: await context.queryClient.query(userQuery),
  }),
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Hermes" },
      {
        name: "description",
        content: "Shopping list and expenses tracker app",
      },
    ],
    links: [
      { rel: "stylesheet", href: styles },
      {
        rel: "apple-touch-icon",
        sizes: "180x180",
        href: "/apple-touch-icon.png",
      },
      {
        rel: "icon",
        type: "image/png",
        sizes: "32x32",
        href: "/favicon-32x32.png",
      },
      {
        rel: "icon",
        type: "image/png",
        sizes: "16x16",
        href: "/favicon-16x16.png",
      },
      { rel: "manifest", href: "/site.webmanifest" },
    ],
  }),
  shellComponent: RootDocument,
  component: RootComponent,
});

function RootDocument({ children }: PropsWithChildren) {
  return (
    <html lang="en" {...mantineHtmlProps}>
      <head>
        <ColorSchemeScript defaultColorScheme={"dark"} />
        <HeadContent />
      </head>
      <body>
        <MantineProvider
          theme={theme}
          defaultColorScheme={"dark"}
          cssVariablesResolver={v8CssVariablesResolver}
        >
          {children}
        </MantineProvider>
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const pathname = useLocation({ select: (location) => location.pathname });
  useEffect(() => modals.closeAll(), [pathname]);

  return (
    <>
      <Notifications />
      <ModalsProvider>
        <Outlet />
      </ModalsProvider>
    </>
  );
}
