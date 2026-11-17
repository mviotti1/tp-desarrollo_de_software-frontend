import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";

export function UiButton({
  children,
  pending = false,
  disabled,
  variant = "outlined",
  ...props
}) {
  return (
    <Button
      variant={variant}
      disabled={disabled || pending}
      aria-busy={pending || undefined}
      startIcon={
        pending ? <CircularProgress size={16} color="inherit" /> : undefined
      }
      {...props}
    >
      {children}
    </Button>
  );
}
