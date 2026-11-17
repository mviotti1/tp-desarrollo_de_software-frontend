import {
  LoadingSkeleton,
  SkeletonText,
  SkeletonShape,
} from "../../shared/components/LoadingSkeleton.jsx";

export function CollaboratorsSkeleton() {
  return (
    <LoadingSkeleton label="Cargando colaboradoras…" variant="catalog">
      <p className="catalog-count">
        <SkeletonText width={180} height={14} />
      </p>
      <div className="project-grid">
        {[0, 1, 2].map((index) => (
          <div className="project-card" key={index}>
            <div className="skeleton-card-title">
              <SkeletonText width="70%" height={32} />
            </div>
            <div className="project-description">
              <SkeletonText />
              <SkeletonText width="70%" />
            </div>
            <div className="skill-list">
              <SkeletonShape width={90} height={26} />
              <SkeletonShape width={100} height={26} />
            </div>
            <div className="skeleton-card-link">
              <SkeletonText width={100} />
            </div>
          </div>
        ))}
      </div>
    </LoadingSkeleton>
  );
}
