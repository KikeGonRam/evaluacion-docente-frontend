"use client";

import { useCallback, useEffect, useState } from "react";

/**
 * Carga un recurso asincrono al montar y permite recargarlo.
 *
 * `loader` debe ser estable entre renders (por ejemplo una funcion de `api`),
 * de lo contrario la carga se repetiria en cada render.
 */
export function useResource<T>(loader: () => Promise<T>) {
  const [data, setData] = useState<T | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    loader()
      .then((result) => {
        if (cancelled) return;
        setData(result);
        setError(null);
      })
      .catch((caughtError: unknown) => {
        if (cancelled) return;
        setError(
          caughtError instanceof Error
            ? caughtError.message
            : "Ocurrió un error inesperado.",
        );
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [loader, reloadKey]);

  // Vuelve a pedir los datos; el valor anterior se conserva mientras carga.
  const reload = useCallback(async () => {
    setIsLoading(true);
    setReloadKey((key) => key + 1);
  }, []);

  return { data, isLoading, error, reload, setData };
}
