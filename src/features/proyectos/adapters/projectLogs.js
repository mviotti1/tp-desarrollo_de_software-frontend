export function sortProjectLogs(logs) {
  const time = (value) => {
    const parsed = new Date(value || 0).getTime();
    return Number.isFinite(parsed) ? parsed : 0;
  };
  return [...logs].sort(
    (a, b) =>
      time(b.fecha) - time(a.fecha) ||
      String(b._id).localeCompare(String(a._id)),
  );
}
