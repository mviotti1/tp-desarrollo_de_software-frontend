import { createTheme } from "@mui/material/styles";

export const theme = createTheme({
  palette: {
    primary: { main: "#244e37" },
    secondary: { main: "#8b6849" },
    background: { default: "#f7f5ee", paper: "#fffdf7" },
    text: { primary: "#263a2d", secondary: "#59634f" },
    error: { main: "#a83e2c" },
    divider: "#c5cbb8",
  },
  typography: {
    fontFamily: '"DM Sans", sans-serif',
    button: { textTransform: "none", fontWeight: 700 },
    h1: { fontFamily: "Manrope, sans-serif" },
    h2: { fontFamily: "Manrope, sans-serif" },
    h3: { fontFamily: "Manrope, sans-serif" },
  },
  shape: { borderRadius: 12 },
  components: {
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: { minHeight: 44, borderRadius: "11px 14px 5px 11px" },
      },
    },
    MuiCard: {
      defaultProps: { variant: "outlined" },
      styleOverrides: {
        root: {
          borderColor: "#b7c2a8",
          borderRadius: "17px 20px 7px 17px",
          boxShadow: "none",
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { fontSize: 12, height: "auto", minHeight: 27 },
        label: { whiteSpace: "normal", paddingBlock: 5 },
      },
    },
    MuiAccordion: {
      defaultProps: { disableGutters: true, elevation: 0 },
      styleOverrides: {
        root: { background: "transparent", "&::before": { display: "none" } },
      },
    },
    MuiTabs: { styleOverrides: { root: { minHeight: 48, borderBottom: "1px solid #9b9d87" }, indicator: { display: "none" } } },
    MuiTab: {
      styleOverrides: { root: { textTransform: "none", fontWeight: 700, minHeight: 48, marginRight: 8, border: "1px solid #9b9d87", borderRadius: "13px 17px 0 0", background: "#eeecdf", "&.Mui-selected": { background: "#f7f5ee", borderBottomColor: "#f7f5ee", color: "#263a2d" } } },
    },
  },
});
