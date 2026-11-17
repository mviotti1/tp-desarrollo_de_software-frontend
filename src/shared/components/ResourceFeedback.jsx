import Alert from "@mui/material/Alert";
import { LoadingSkeleton } from "./LoadingSkeleton.jsx";
import { UiButton } from "./UiButton.jsx";

export function ResourceFeedback({
  loading,
  error,
  onRetry,
  skeleton = "list",
  data,
  loadingContent,
}) {
  if (loading)
    return data ? (
      <p className="muted-copy" role="status">
        Actualizando…
      </p>
    ) : (
      loadingContent || <LoadingSkeleton variant={skeleton} />
    );
  if (error)
    return (
      <Alert severity="error" sx={{ my: 2 }}>
        <p>{error}</p>
        {onRetry && (
          <UiButton type="button" onClick={onRetry}>
            Volver a intentar
          </UiButton>
        )}
      </Alert>
    );
  return null;
}
