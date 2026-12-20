"use client";

import { MantineProvider as MantineCoreProvider, createTheme } from "@mantine/core";
import type { ReactNode } from "react";

const theme = createTheme({
  primaryColor: "indigo",
  defaultRadius: "md",
  fontFamily:
    "var(--font-sans), ui-sans-serif, system-ui, -apple-system, sans-serif",
  headings: {
    fontFamily:
      "var(--font-sans), ui-sans-serif, system-ui, -apple-system, sans-serif",
  },
});

type MantineProviderProps = Readonly<{
  children: ReactNode;
}>;

/**
 * Provider de Mantine. Se usa para los componentes de "aplicación"
 * (controles, paneles, tablas, etc.). El resto del sitio usa shadcn/ui.
 */
export function MantineProvider({ children }: MantineProviderProps) {
  return (
    <MantineCoreProvider theme={theme} forceColorScheme="dark">
      {children}
    </MantineCoreProvider>
  );
}
