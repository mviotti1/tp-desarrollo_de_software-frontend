import { useSearchParams } from "react-router-dom";

/*
Paginado hecho por el backend: la página sale de la URL (?page=) y el total, de la respuesta.
Devuelve lo mismo que useClientPagination (page, totalPages, start, end, total, changePage) para
usar el mismo componente <Pagination>.
*/
export function useServerPagination(limit) {
  const [params, setParams] = useSearchParams();
  const requested = Number(params.get("page"));
  const page = Number.isSafeInteger(requested) && requested > 0 ? requested : 1;
  function changePage(next) {
    setParams((current) => {
      const updated = new URLSearchParams(current);
      updated.set("page", String(next));
      return updated;
    });
  }
  // result es null mientras carga: cuenta como página vacía.
  function fromResult(result) {
    const { total = 0, totalPages = 0 } = result || {};
    const start = total ? (page - 1) * limit + 1 : 0;
    return {
      page,
      totalPages,
      total,
      start,
      end: Math.min(page * limit, total),
      changePage,
    };
  }
  return { page, limit, fromResult };
}
