"use client";

import { MantineProvider as MantineCoreProvider, createTheme } from "@mantine/core";
import type { ReactNode } from "react";

const theme = createTheme({
  primaryColor: "kraft",
  primaryShade: 4,
  colors: {
    kraft: [
      "#f6eee3",
      "#eadcc8",
      "#ddc7a8",
      "#d0b189",
      "#c8a27a",
      "#b88f63",
      "#9c764f",
      "#7e5e3f",
      "#604630",
      "#42302a",
    ],
  },
  defaultRadius: "xs",
  fontFamily: "var(--font-atkinson), system-ui, sans-serif",
  headings: {
    fontFamily: "var(--font-spectral), Georgia, serif",
  },
});

type MantineProviderProps = Readonly<{
  children: ReactNode;
}>;

/**
 * Provider de Mantine. Se usa solo para componentes accesibles complejos
 * (Combobox del buscador, Skeleton…). El resto de la interfaz usa Tailwind
 * y componentes propios con los tokens de atls.
 */
export function MantineProvider({ children }: MantineProviderProps) {
  return (
    <MantineCoreProvider theme={theme} forceColorScheme="dark">
      {children}
    </MantineCoreProvider>
  );
}
