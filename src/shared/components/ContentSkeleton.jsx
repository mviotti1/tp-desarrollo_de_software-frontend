import {
  LoadingSkeleton,
  SkeletonText,
  SkeletonShape,
} from "./LoadingSkeleton.jsx";

/** Mirrors the two-column content-section layout used by account/detail pages. */
export function ContentSkeleton({
  label = "Cargando datos…",
  heading = false,
  sections = 2,
}) {
  return (
    <LoadingSkeleton label={label} variant="content">
      {heading && <SkeletonText width="55%" height={52} />}
      <div className={sections === 1 ? "skeleton-stack" : "content-grid"}>
        {Array.from({ length: sections }, (_, index) => (
          <div className="content-section skeleton-stack" key={index}>
            <SkeletonText width="65%" height={32} />
            <SkeletonText />
            <SkeletonText width="80%" />
            <SkeletonText width="55%" />
            <SkeletonShape width={145} height={30} />
          </div>
        ))}
      </div>
    </LoadingSkeleton>
  );
}
