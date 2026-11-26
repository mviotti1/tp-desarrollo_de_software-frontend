import {
  LoadingSkeleton,
  SkeletonText,
  SkeletonShape,
} from "../../shared/components/LoadingSkeleton.jsx";

export function CollaborationsSkeleton() {
  return (
    <LoadingSkeleton label="Cargando colaboraciones…" variant="collaborations">
      <div className="collaboration-grid">
        {[0, 1].map((index) => (
          <div className="collaboration-card skeleton-stack" key={index}>
            <SkeletonText width={145} height={18} />
            <SkeletonText width="70%" height={32} />
            <SkeletonText width="80%" />
            <SkeletonText />
            <SkeletonText width="65%" />
            <div className="collaboration-actions">
              <SkeletonText width={100} />
              <SkeletonShape width={120} />
            </div>
          </div>
        ))}
      </div>
    </LoadingSkeleton>
  );
}
