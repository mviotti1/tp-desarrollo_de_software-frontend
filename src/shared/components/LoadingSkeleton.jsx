import Skeleton from "@mui/material/Skeleton";

export function LoadingSkeleton({
  label = "Cargando…",
  variant = "list",
  count = 3,
}) {
  return (
    <div
      className={`loading-skeleton loading-skeleton--${variant}`}
      role="status"
      aria-label={label}
      aria-busy="true"
    >
      <span className="sr-only">{label}</span>
      <div aria-hidden="true" className="loading-skeleton-items">
        {Array.from({ length: count }, (_, index) => (
          <div className="loading-skeleton-item" key={index}>
            <Skeleton animation="wave" variant="text" width="58%" height={30} />
            <Skeleton animation="wave" variant="text" width="92%" height={22} />
            <Skeleton animation="wave" variant="text" width="75%" height={22} />
            {variant !== "list" && (
              <Skeleton
                animation="wave"
                variant="rounded"
                height={variant === "form" ? 48 : 80}
                sx={{ mt: 1.5 }}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
