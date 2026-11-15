import { useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { paginate } from "../utils/paginate.js";

export function useClientPagination(items, ready = true) {
  const [params, setParams] = useSearchParams();
  const rawPage = params.get("page");
  const result = paginate(items, rawPage || 1);
  useEffect(() => {
    if (ready && rawPage !== null && rawPage !== String(result.page)) {
      setParams(
        (current) => {
          const next = new URLSearchParams(current);
          if (next.get("page") === rawPage)
            next.set("page", String(result.page));
          return next;
        },
        { replace: true },
      );
    }
  }, [ready, rawPage, result.page, setParams]);
  function changePage(page) {
    setParams((current) => {
      const next = new URLSearchParams(current);
      next.set("page", String(page));
      return next;
    });
  }
  return { ...result, changePage };
}
