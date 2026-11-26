import {
  LoadingSkeleton,
  SkeletonText,
  SkeletonShape,
} from "../../../shared/components/LoadingSkeleton.jsx";

export function ProjectCatalogSkeleton({ count = 3, showCount = true }) {
  return (
    <LoadingSkeleton label="Cargando proyectos…" variant="catalog">
      {showCount && (
        <p className="catalog-count">
          <SkeletonText width={210} height={14} />
        </p>
      )}
      <div className="project-grid">
        {Array.from({ length: count }, (_, index) => (
          <div className="project-card" key={index}>
            <div className="card-top">
              <SkeletonShape width={51} height={51} />
              <SkeletonShape width={115} height={26} />
            </div>
            <div className="organization">
              <SkeletonText width="60%" height={18} />
            </div>
            <div className="skeleton-card-title">
              <SkeletonText width="85%" height={29} />
            </div>
            <div className="project-description">
              <SkeletonText />
              <SkeletonText width="75%" />
            </div>
            <div className="skill-list">
              <SkeletonShape width={86} height={26} />
              <SkeletonShape width={105} height={26} />
            </div>
            <div className="card-bottom">
              <SkeletonText width="70%" height={20} />
            </div>
            <div className="skeleton-card-link">
              <SkeletonText width={165} height={22} />
            </div>
          </div>
        ))}
      </div>
    </LoadingSkeleton>
  );
}
