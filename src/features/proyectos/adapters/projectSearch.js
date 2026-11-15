const normalize = (value) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

export function filterOpenProjects(projects, query = "", ownerId) {
  return projects.filter(
    (item) =>
      (ownerId ? item.ownerId === ownerId : item.openProfileCount > 0) &&
      normalize(
        [item.title, item.description, item.organization, ...item.skills].join(
          " ",
        ),
      ).includes(normalize(query.trim())),
  );
}
