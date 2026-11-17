import Skeleton from "@mui/material/Skeleton";

export function SkeletonText({ width = "100%", height = 22 }) {
  return (
    <Skeleton animation="wave" variant="text" width={width} height={height} />
  );
}

export function SkeletonShape({ width = "100%", height = 44 }) {
  return (
    <Skeleton
      animation="wave"
      variant="rounded"
      width={width}
      height={height}
    />
  );
}

function Placeholder({ variant }) {
  if (variant === "choices")
    return (
      <div className="skeleton-inline">
        <SkeletonShape width={18} height={18} />
        <SkeletonText width="65%" />
      </div>
    );
  if (variant === "field") return <SkeletonShape height={52} />;
  if (variant === "action")
    return (
      <>
        <SkeletonText width="85%" />
        <SkeletonShape width={170} />
      </>
    );
  if (variant === "inbox" || variant === "notice")
    return (
      <>
        <SkeletonShape width={85} height={24} />
        {variant === "inbox" && <SkeletonText width="54%" height={32} />}
        <SkeletonText width="92%" />
        <SkeletonText width="65%" />
        {variant === "notice" && <SkeletonShape width={155} />}
      </>
    );
  if (variant === "team")
    return (
      <>
        <SkeletonText width="65%" height={25} />
        <SkeletonText width="80%" />
        <SkeletonText width="58%" />
        <SkeletonShape width={120} />
      </>
    );
  if (variant === "application")
    return (
      <>
        <div className="skeleton-inline skeleton-spread">
          <SkeletonText width="45%" height={26} />
          <SkeletonShape width={80} height={24} />
        </div>
        <SkeletonText />
        <SkeletonText width="80%" />
        <SkeletonText width="65%" />
        <div className="skeleton-inline">
          <SkeletonShape width={90} />
          <SkeletonShape width={95} />
        </div>
      </>
    );
  return (
    <>
      <SkeletonText width="60%" height={26} />
      <SkeletonText width="90%" />
      <SkeletonText width="48%" height={20} />
      {variant !== "notice-row" && <SkeletonText width="42%" height={20} />}
    </>
  );
}

export function LoadingSkeleton({
  label = "Cargando…",
  variant = "list",
  count = variant === "action" || variant === "field" ? 1 : 3,
  children,
}) {
  return (
    <div
      className={`loading-skeleton loading-skeleton--${variant}`}
      role="status"
    >
      <span className="sr-only">{label}</span>
      <div aria-hidden="true" className="loading-skeleton-items">
        {children ||
          Array.from({ length: count }, (_, index) => (
            <div className="loading-skeleton-item" key={index}>
              <Placeholder variant={variant} />
            </div>
          ))}
      </div>
    </div>
  );
}
