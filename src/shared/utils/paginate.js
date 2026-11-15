export function paginate(items, requestedPage = 1, pageSize = 9) {
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const number = Number(requestedPage);
  const page = Math.min(
    totalPages,
    Number.isSafeInteger(number) && number > 0 ? number : 1,
  );
  const offset = (page - 1) * pageSize;
  return {
    items: items.slice(offset, offset + pageSize),
    page,
    total,
    totalPages,
    start: total ? offset + 1 : 0,
    end: Math.min(offset + pageSize, total),
  };
}
