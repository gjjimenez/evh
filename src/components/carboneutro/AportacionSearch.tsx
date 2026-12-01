"use client";

import { useEffect, useState } from "react";
import { Input, Dropdown, Menu, Button } from "@atomizeui/core";
import { Download, ChevronDown } from "lucide-react";

type Programa = "EVH" | "GRM";

/** Los folios son de 12 a 16 caracteres alfanuméricos (ej. HUXS002F007307). */
const FOLIO_RE = /^[A-Za-z0-9]{12,16}$/;
/** Tiempo de espera tras dejar de escribir antes de validar el folio. */
const DEBOUNCE_MS = 2000;

const COPY = {
  es: {
    label: "DESCARGA TU RECONOCIMIENTO DE APORTACIÓN",
    placeholder: "Escribe tu folio (ej. HUXS002F007307)",
    descargar: "Descargar",
    hint: "Escribe tu folio (12 a 16 caracteres) y se validará automáticamente.",
    invalid: "El folio debe tener entre 12 y 16 caracteres alfanuméricos.",
    notFound: "No encontramos una aportación con ese folio. Verifica el folio y el programa.",
    error: "No se pudo generar el certificado. Inténtalo de nuevo.",
    network: "Error de conexión. Revisa tu internet e inténtalo de nuevo.",
  },
  en: {
    label: "DOWNLOAD YOUR CONTRIBUTION",
    placeholder: "Type your folio (e.g. HUXS002F007307)",
    descargar: "Download",
    hint: "Type your folio (12–16 characters); it validates automatically.",
    invalid: "The folio must be 12 to 16 alphanumeric characters.",
    notFound: "We couldn't find a contribution with that folio. Check the folio and program.",
    error: "The certificate could not be generated. Please try again.",
    network: "Connection error. Check your internet and try again.",
  },
} as const;

export function AportacionSearch({ locale = "es" }: { locale?: "es" | "en" }) {
  const t = COPY[locale === "en" ? "en" : "es"];

  const [folio, setFolio] = useState("");
  const [prog, setProg] = useState<Programa>("EVH");
  const [ready, setReady] = useState(false); // se habilita tras validar el folio
  const [invalid, setInvalid] = useState(false); // patrón inválido tras el debounce
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const trimmed = folio.trim();

  // Debounce: 2s después de dejar de escribir, valida el patrón del folio y
  // habilita el botón. Mientras se escribe, el botón permanece deshabilitado.
  useEffect(() => {
    setReady(false);
    setInvalid(false);
    const value = folio.trim();
    if (!value) return;
    const id = setTimeout(() => {
      if (FOLIO_RE.test(value)) {
        setReady(true);
        setInvalid(false);
      } else {
        setReady(false);
        setInvalid(true);
      }
    }, DEBOUNCE_MS);
    return () => clearTimeout(id);
  }, [folio]);

  async function descargar() {
    if (!trimmed) return;
    setLoading(true);
    setError(null);
    try {
      const url = `/api/certificado/${encodeURIComponent(trimmed)}?prog=${prog}`;
      const res = await fetch(url);
      if (!res.ok) {
        setError(res.status === 404 ? t.notFound : t.error);
        return;
      }
      const blob = await res.blob();
      const objectUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = objectUrl;
      a.download = `certificado-${trimmed}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(objectUrl);
    } catch {
      setError(t.network);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full">
      <label className="block text-[#1C2B1A] text-xs md:text-sm font-bold uppercase tracking-widest mb-2">
        {t.label}
      </label>

      <div className="flex flex-col sm:flex-row items-stretch gap-2">
        <div className="flex-1">
          <Input
            size="large"
            value={folio}
            placeholder={t.placeholder}
            allowClear
            onChange={(e) => {
              setFolio(e.target.value);
              setError(null);
            }}
            onKeyDown={(e) => {
              // Enter: valida al instante (salta el debounce) y descarga si es válido.
              if (e.key === "Enter" && FOLIO_RE.test(folio.trim())) {
                e.preventDefault();
                setReady(true);
                setInvalid(false);
                descargar();
              }
            }}
            prefix={
              <Dropdown
                trigger={["click"]}
                placement="bottomLeft"
                overlay={
                  <Menu
                    selectable
                    selectedKeys={[prog]}
                    onClick={(info) => {
                      setProg(info.key as Programa);
                      setError(null);
                    }}
                    items={[
                      { key: "EVH", label: "EVH" },
                      { key: "GRM", label: "GRM" },
                    ]}
                  />
                }
              >
                <button
                  type="button"
                  className="flex items-center gap-1 pr-3 mr-2 border-r border-gray-200 text-[#1C2B1A] font-semibold text-sm focus:outline-none cursor-pointer select-none"
                >
                  {prog}
                  <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
                </button>
              </Dropdown>
            }
          />
        </div>

        <Button
          type="primary"
          size="large"
          loading={loading}
          disabled={!ready || !trimmed}
          onClick={descargar}
          icon={<Download className="w-4 h-4" />}
        >
          {t.descargar}
        </Button>
      </div>

      {error ? (
        <p className="mt-2 text-sm text-red-600">{error}</p>
      ) : invalid ? (
        <p className="mt-2 text-sm text-red-600">{t.invalid}</p>
      ) : (
        <p className="mt-2 text-xs text-gray-400">{t.hint}</p>
      )}
    </div>
  );
}
