import {
  LoadingSkeleton,
  SkeletonText,
  SkeletonShape,
} from "../../../shared/components/LoadingSkeleton.jsx";

function ProfilePlaceholder({ organization }) {
  return (
    <div className="project-profile-card skeleton-profile-card skeleton-stack">
      <div className="profile-card-heading">
        <SkeletonText width="65%" height={28} />
        <SkeletonShape width={95} height={24} />
      </div>
      <SkeletonText width="70%" />
      <div className="profile-required-skills">
        <SkeletonShape width={110} height={28} />
        <SkeletonShape width={80} height={28} />
      </div>
      <SkeletonShape height={48} />
      {!organization && <SkeletonShape width={185} />}
      {organization && (
        <div className="profile-context-actions">
          <SkeletonShape width={80} />
          <SkeletonShape width={110} />
        </div>
      )}
    </div>
  );
}

export function ProjectDetailSkeleton({ organization = false }) {
  return (
    <LoadingSkeleton
      label="Cargando el proyecto, su equipo y perfiles…"
      variant="detail"
    >
      <div className="page-head skeleton-project-heading">
        <div className="detail-heading skeleton-stack">
          <SkeletonText width="75%" height={52} />
          <SkeletonShape width={145} height={26} />
          <SkeletonText width="45%" />
          <SkeletonText width="90%" />
        </div>
      </div>
      <div className="project-task-nav">
        <SkeletonShape width={110} />
        <SkeletonShape width={115} />
        <SkeletonShape width={120} />
      </div>
      <div className="project-team-section">
        <div className="section-heading-row">
          <h2>
            <SkeletonText width={220} height={34} />
          </h2>
        </div>
        <p>
          <SkeletonText width="60%" />
        </p>
      </div>
      <div className="project-detail-columns">
        <div>
          <p className="muted-copy project-guide">
            <SkeletonText width="92%" height={20} />
          </p>
          <div className="section-heading-row">
            <h2>
              <SkeletonText width={210} height={34} />
            </h2>
            {organization && <SkeletonShape width={180} />}
          </div>
          <div className="project-profiles-grid">
            <ProfilePlaceholder organization={organization} />
            <ProfilePlaceholder organization={organization} />
          </div>
        </div>
        <div className="content-section skeleton-progress">
          <SkeletonText width="85%" height={30} />
          <SkeletonText width={110} height={65} />
          <SkeletonShape height={8} />
          <SkeletonText />
          <SkeletonText width="70%" />
          <SkeletonText width="55%" />
        </div>
      </div>
    </LoadingSkeleton>
  );
}
