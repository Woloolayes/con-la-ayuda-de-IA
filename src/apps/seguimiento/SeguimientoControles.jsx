import { useEffect, useState } from 'react';
import { Check, X } from 'lucide-react';
import {
  ajustarAnchoDivisible,
  formaantiobjetivo,
  formaobjetivo,
  turnosmuestra,
} from '../../utils/duras.js';
import { CONFIG_DEFECTO_SEGUIMIENTO } from '../registro.js';

export function SeguimientoControles({ configInicial, alAceptar, alCancelar }) {
  const [config, setConfig] = useState(() => ({
    ...configInicial,
    anchopizarra: ajustarAnchoDivisible(
      configInicial.anchopizarra,
      configInicial.tamanofijacion,
    ),
  }));

  const [previewTurno, setPreviewTurno] = useState(0);
  const [previewMuestra, setPreviewMuestra] = useState(() =>
    formaobjetivo(config.tamanofijacion),
  );

  useEffect(() => {
    const objetivo = formaobjetivo(config.tamanofijacion);
    const turnosAnti = turnosmuestra(
      config.fijacionesportest,
      config.proporcionmuestras,
      config.intervalorespuesta,
    );
    const total = config.anchopizarra * config.altopizarra;
    let turno = 0;
    let cuenta = 0;
    let sigAnti = 0;

    setPreviewTurno(0);
    setPreviewMuestra(objetivo);

    const ms = Math.max(80, Math.round(1000 / Math.max(0.25, config.fijacionesporsegundo)));
    const timer = window.setInterval(() => {
      if (turnosAnti[sigAnti] === cuenta) {
        setPreviewMuestra(formaantiobjetivo(objetivo));
        sigAnti++;
      } else {
        setPreviewMuestra(objetivo);
      }
      setPreviewTurno(turno);

      cuenta++;
      if (cuenta > config.fijacionesportest) {
        cuenta = 0;
        sigAnti = 0;
      }

      turno += config.tamanofijacion;
      if (turno >= total) {
        turno = 0;
      }
    }, ms);

    return () => window.clearInterval(timer);
  }, [
    config.anchopizarra,
    config.altopizarra,
    config.tamanofijacion,
    config.fijacionesporsegundo,
    config.fijacionesportest,
    config.proporcionmuestras,
    config.intervalorespuesta,
  ]);

  const cambiarEntero = (clave, valor, min, max) => {
    const num = parseInt(valor, 10);
    if (Number.isNaN(num)) return;
    const limitado = Math.min(max, Math.max(min, num));

    setConfig((prev) => {
      const siguiente = { ...prev, [clave]: limitado };
      if (clave === 'tamanofijacion' || clave === 'anchopizarra') {
        siguiente.anchopizarra = ajustarAnchoDivisible(
          siguiente.anchopizarra,
          siguiente.tamanofijacion,
        );
      }
      return siguiente;
    });
  };

  const cambiarDecimal = (clave, valor, min, max) => {
    const num = parseFloat(valor);
    if (Number.isNaN(num)) return;
    const limitado = Math.min(max, Math.max(min, num));
    setConfig((prev) => ({ ...prev, [clave]: limitado }));
  };

  const totalLetras = config.anchopizarra * config.altopizarra;
  const celdas = Array.from({ length: totalLetras }, (_, idx) => {
    if (idx >= previewTurno && idx < previewTurno + config.tamanofijacion) {
      return previewMuestra[idx - previewTurno] ?? '-';
    }
    return '-';
  });

  const fijacionesPorRenglon = Math.floor(
    config.anchopizarra / Math.max(1, config.tamanofijacion),
  );

  return (
    <main className="max-w-7xl mx-auto px-6 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-4 paper-board border border-stone-200 rounded-2xl p-6 space-y-5">
          <div className="space-y-1 border-b border-stone-200 pb-4">
            <div className="text-xs font-semibold text-amber-800">Seguimiento</div>
            <h1 className="text-2xl font-bold text-stone-900">Controles de Lectura</h1>
            <p className="text-xs text-stone-600">
              Ancho Lectura se ajusta automáticamente como múltiplo de Tamaño Fijación (ideal: 4–5
              fijaciones por renglón).
            </p>
          </div>

          <div className="space-y-3 text-sm">
            <div className="text-xs font-semibold text-stone-500 pt-1">Pizarra</div>
            <FilaNumero
              id="seg-ancho"
              etiqueta="Ancho Lectura"
              valor={config.anchopizarra}
              min={config.tamanofijacion}
              max={60}
              step={config.tamanofijacion}
              alCambiar={(v) => cambiarEntero('anchopizarra', v, config.tamanofijacion, 60)}
            />
            <FilaNumero
              id="seg-alto"
              etiqueta="Alto Lectura (renglones)"
              valor={config.altopizarra}
              min={1}
              max={15}
              step={1}
              alCambiar={(v) => cambiarEntero('altopizarra', v, 1, 15)}
            />
            <FilaNumero
              id="seg-fuente"
              etiqueta="Tamaño fuente (px)"
              valor={config.ancholetra}
              min={14}
              max={96}
              step={1}
              alCambiar={(v) => cambiarEntero('ancholetra', v, 14, 96)}
            />
            <FilaNumero
              id="seg-separletras"
              etiqueta="Separación Caracteres (px)"
              valor={config.separletras}
              min={14}
              max={96}
              step={1}
              alCambiar={(v) => cambiarEntero('separletras', v, 14, 96)}
            />
            <FilaNumero
              id="seg-altorenglon"
              etiqueta="Separación Renglones (px)"
              valor={config.altorenglon}
              min={20}
              max={110}
              step={1}
              alCambiar={(v) => cambiarEntero('altorenglon', v, 20, 110)}
            />

            <div className="text-xs font-semibold text-stone-500 pt-3 border-t border-stone-200">
              Dinámica del test
            </div>
            <FilaNumero
              id="seg-fijtest"
              etiqueta="Fijaciones / Test"
              valor={config.fijacionesportest}
              min={10}
              max={300}
              step={1}
              alCambiar={(v) => cambiarEntero('fijacionesportest', v, 10, 300)}
            />
            <FilaNumero
              id="seg-tamfij"
              etiqueta="Tamaño Fijación"
              valor={config.tamanofijacion}
              min={1}
              max={12}
              step={1}
              alCambiar={(v) => cambiarEntero('tamanofijacion', v, 1, 12)}
            />
            <FilaNumero
              id="seg-fijseg"
              etiqueta="Fijaciones / Segundo"
              valor={config.fijacionesporsegundo}
              min={0.25}
              max={20}
              step={0.25}
              alCambiar={(v) => cambiarDecimal('fijacionesporsegundo', v, 0.25, 20)}
            />
            <FilaNumero
              id="seg-tasa"
              etiqueta="Tasa de Muestras (%)"
              valor={config.proporcionmuestras}
              min={1}
              max={35}
              step={1}
              alCambiar={(v) => cambiarEntero('proporcionmuestras', v, 1, 35)}
            />
            <FilaNumero
              id="seg-intervalo"
              etiqueta="Intervalo Respuesta"
              valor={config.intervalorespuesta}
              min={1}
              max={9}
              step={1}
              alCambiar={(v) => cambiarEntero('intervalorespuesta', v, 1, 9)}
            />
          </div>

          <div className="pt-2 flex flex-col gap-2">
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => alAceptar(config)}
                className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-emerald-700 text-white text-sm font-bold hover:bg-emerald-800 transition-colors cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>Aceptar</span>
              </button>
              <button
                type="button"
                onClick={alCancelar}
                className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-red-600 text-white text-sm font-bold hover:bg-red-700 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
                <span>Cancelar</span>
              </button>
            </div>
            <button
              type="button"
              onClick={() => setConfig({ ...CONFIG_DEFECTO_SEGUIMIENTO })}
              className="text-xs text-stone-500 hover:text-stone-800 py-1 transition-colors cursor-pointer"
            >
              Restaurar valores por defecto
            </button>
          </div>
        </section>

        <section className="lg:col-span-8 paper-board border border-stone-200 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between text-xs text-stone-500">
            <span>Vista previa en vivo de la pizarra</span>
            <span className="font-mono-tabular">
              {config.anchopizarra}×{config.altopizarra} ({fijacionesPorRenglon} fij./renglón) ·{' '}
              {config.fijacionesporsegundo} fij/s
            </span>
          </div>

          <div className="bg-white border border-stone-200 rounded-xl p-6 min-h-[420px] flex items-center justify-center overflow-auto">
            <div
              className="grid font-mono-tabular font-bold text-stone-900 select-none"
              style={{
                gridTemplateColumns: `repeat(${config.anchopizarra}, ${config.separletras}px)`,
              }}
            >
              {celdas.map((ch, idx) => {
                const activo = idx >= previewTurno && idx < previewTurno + config.tamanofijacion;
                return (
                  <span
                    key={idx}
                    className={`flex items-center justify-center ${
                      activo ? 'text-stone-950' : 'text-stone-400'
                    }`}
                    style={{
                      width: `${config.separletras}px`,
                      height: `${config.altorenglon}px`,
                      fontSize: `${config.ancholetra}px`,
                      lineHeight: 1,
                    }}
                  >
                    {ch === ' ' ? '\u00a0' : ch}
                  </span>
                );
              })}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

function FilaNumero({ id, etiqueta, valor, min, max, step, alCambiar }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <label htmlFor={id} className="text-stone-800 font-medium">
        {etiqueta}
      </label>
      <input
        id={id}
        type="number"
        min={min}
        max={max}
        step={step}
        value={valor}
        onChange={(e) => alCambiar(e.target.value)}
        className="w-24 px-2.5 py-1.5 text-right font-mono-tabular text-sm font-bold rounded-lg border border-stone-300 bg-white text-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-600"
      />
    </div>
  );
}
