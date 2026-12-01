"use client";

import { useEffect, useState } from "react";

/**
 * Toneladas CO2-e compensadas (histórico acumulado) desde /api/avance.
 * `toneladas` es null mientras carga, si la API falla o si el cálculo da 0
 * (configuración incompleta) — el consumidor decide su valor de respaldo.
 * `settled` indica que la petición ya terminó (con o sin éxito).
 */
export function useAvanceToneladas(prog: "EVH" | "GRM" = "EVH") {
  const [toneladas, setToneladas] = useState<number | null>(null);
  const [settled, setSettled] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setToneladas(null);
    setSettled(false);
    fetch(`/api/avance?prog=${prog}`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((json: { toneladas?: number }) => {
        if (cancelled) return;
        const t = json.toneladas;
        setToneladas(typeof t === "number" && t > 0 ? t : null);
      })
      .catch(() => {
        /* la UI usa su valor de respaldo */
      })
      .finally(() => {
        if (!cancelled) setSettled(true);
      });
    return () => {
      cancelled = true;
    };
  }, [prog]);

  return { toneladas, settled };
}
