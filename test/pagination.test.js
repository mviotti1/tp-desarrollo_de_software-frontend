import { test } from "node:test";
import assert from "node:assert/strict";
import { paginate } from "../src/shared/utils/paginate.js";

test("paginación no pierde ni repite resultados entre páginas", () => {
  const items = Array.from({ length: 23 }, (_, id) => id);
  const pages = [1, 2, 3].map((page) => paginate(items, page));
  assert.deepEqual(
    pages.map((page) => page.items.length),
    [9, 9, 5],
  );
  assert.deepEqual(
    pages.flatMap((page) => page.items),
    items,
  );
  assert.deepEqual(
    [pages[2].start, pages[2].end, pages[2].totalPages],
    [19, 23, 3],
  );
});

test("página inválida o fuera de rango y listado vacío producen un estado navegable", () => {
  assert.equal(paginate([1, 2], "texto").page, 1);
  assert.equal(paginate([1, 2], -1).page, 1);
  assert.equal(paginate([1, 2], 999).page, 1);
  const empty = paginate([], 2);
  assert.deepEqual(
    [empty.items, empty.page, empty.start, empty.end],
    [[], 1, 0, 0],
  );
});
