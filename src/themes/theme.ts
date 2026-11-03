import { createTheme } from "@mui/material/styles";

declare module "@mui/material/styles" {
  interface Palette {
    tertiary: Palette["primary"];
    surfaceContainerLowest: string;
    surfaceContainerLow: string;
    surfaceContainer: string;
    surfaceContainerHigh: string;
    surfaceContainerHighest: string;
    surfaceDim: string;
    surfaceBright: string;
    outline: string;
    outlineVariant: string;
  }
  interface PaletteOptions {
    tertiary?: PaletteOptions["primary"];
    surfaceContainerLowest?: string;
    surfaceContainerLow?: string;
    surfaceContainer?: string;
    surfaceContainerHigh?: string;
    surfaceContainerHighest?: string;
    surfaceDim?: string;
    surfaceBright?: string;
    outline?: string;
    outlineVariant?: string;
  }
}

export const theme = createTheme({
  palette: {
    primary: {
      main: "#92400e", // Mộc Mật Warm Honey
      contrastText: "#ffffff",
      light: "#d97706",
      dark: "#78350f",
    },
    secondary: {
      main: "#d97706",
      contrastText: "#ffffff",
    },
    tertiary: {
      main: "#15803d",
      contrastText: "#ffffff",
    },
    error: {
      main: "#ba1a1a",
    },
    background: {
      default: "#fdfbf7",
      paper: "#ffffff",
    },
    text: {
      primary: "#1f1a16",
      secondary: "#6b5a47",
    },
    surfaceContainerLowest: "#ffffff",
    surfaceContainerLow: "#faf7f0",
    surfaceContainer: "#f7f4ed",
    surfaceContainerHigh: "#f2ece1",
    surfaceContainerHighest: "#ebe3d5",
    surfaceDim: "#e8dec9",
    surfaceBright: "#fdfbf7",
    outline: "#a89c8d",
    outlineVariant: "#e8dec9",
    divider: "#e8dec9",
  },
  typography: {
    fontFamily: '"Plus Jakarta Sans", "Inter", "Roboto", sans-serif',
    h1: {
      fontFamily: '"Playfair Display", Georgia, serif',
      fontWeight: 700,
      color: "#1f1a16",
    },
    h2: {
      fontFamily: '"Playfair Display", Georgia, serif',
      fontWeight: 700,
      color: "#1f1a16",
    },
    h3: {
      fontFamily: '"Playfair Display", Georgia, serif',
      fontWeight: 700,
      color: "#1f1a16",
    },
    h4: {
      fontFamily: '"Playfair Display", Georgia, serif',
      fontWeight: 700,
      color: "#1f1a16",
    },
    h5: {
      fontFamily: '"Playfair Display", Georgia, serif',
      fontWeight: 700,
      color: "#1f1a16",
    },
    h6: {
      fontFamily: '"Playfair Display", Georgia, serif',
      fontWeight: 700,
      color: "#1f1a16",
    },
    button: {
      textTransform: "none",
      fontWeight: 600,
    },
  },
  shape: {
    borderRadius: 12,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 10,
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          borderColor: "#e8dec9",
        },
      },
    },
  },
});
