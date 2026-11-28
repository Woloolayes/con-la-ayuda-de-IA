import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Check, Zap, X } from 'lucide-react';
import { generarCifraFlash } from '../../utils/duras.js';
import { CONFIG_DEFECTO_FLASH, CONFIG_DEFECTO_FLASH_TRAIDOR } from '../registro.js';

export function FlashControles({
  configInicial,
  esTraidor = false,
  alAceptar,
  alCancelar,
}) {
  const [config, setConfig] = useState({ ...configInicial });
  const [visible, setVisible] = useState(true);
  const [cifraPreview, setCifraPreview] = useState(() =>
    generarCifraFlash(configInicial.tamanofijacion),
  );
  const [posPx, setPosPx] = useState({ left: 24, top: 24 });

  const timerRef = useRef(null);
  const previewBoxRef = useRef(null);
  const muestraRef = useRef(null);
  const posRelRef = useRef({ rx: 0.72, ry: 0.25 });

  const dispararDestello = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    posRelRef.current = { rx: Math.random(), ry: Math.random() };
    setCifraPreview(generarCifraFlash(config.tamanofijacion));
    setVisible(true);
    timerRef.current = window.setTimeout(() => {
      setVisible(false);
    }, Math.max(30, config.tiempoExposicion));
  }, [config.tamanofijacion, config.tiempoExposicion]);

  useEffect(() => {
    dispararDestello();
    const ciclo = window.setInterval(
      dispararDestello,
      Math.max(1100, config.tiempoExposicion + 1100),
    );
    return () => {
      window.clearInterval(ciclo);
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, [dispararDestello, config.tiempoExposicion]);

  useLayoutEffect(() => {
    if (!esTraidor || !visible) return;
    const caja = previewBoxRef.current;
    const muestra = muestraRef.current;
    if (!caja || !muestra) return;

    const margen = 18;
    const anchoLibre = Math.max(0, caja.clientWidth - margen * 2 - muestra.offsetWidth);
    const altoLibre = Math.max(0, caja.clientHeight - margen * 2 - muestra.offsetHeight);
    setPosPx({
      left: Math.round(margen + posRelRef.current.rx * anchoLibre),
      top: Math.round(margen + posRelRef.current.ry * altoLibre),
    });
  }, [esTraidor, visible, cifraPreview, config.tamanoFuente]);

  const cambiarEntero = (clave, valor, min, max) => {
    const num = parseInt(valor, 10);
    if (Number.isNaN(num)) return;
    setConfig((prev) => ({ ...prev, [clave]: Math.min(max, Math.max(min, num)) }));
  };

  const etiqueta = esTraidor ? 'Flash Traidor' : 'Flash';
  const defecto = esTraidor ? CONFIG_DEFECTO_FLASH_TRAIDOR : CONFIG_DEFECTO_FLASH;

  return (
    <main className="max-w-6xl mx-auto px-6 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-5 paper-board border border-stone-200 rounded-2xl p-6 space-y-5">
          <div className="space-y-1 border-b border-stone-200 pb-4">
            <div className="text-xs font-semibold text-amber-800">{etiqueta}</div>
            <h1 className="text-2xl font-bold text-stone-900">Controles de {etiqueta}</h1>
            <p className="text-xs text-stone-600">
              Ajusta el tamaño de fuente, la longitud de la cifra y el tiempo exacto de exposición.
            </p>
          </div>

          <div className="space-y-3 text-sm">
            <div className="text-xs font-semibold text-stone-500 pt-1">Exposición y cifra</div>
            <FilaNumero
              id="flash-fuente"
              etiqueta="Tamaño fuente (px)"
              valor={config.tamanoFuente}
              min={20}
              max={140}
              step={1}
              alCambiar={(v) => cambiarEntero('tamanoFuente', v, 20, 140)}
            />
            <FilaNumero
              id="flash-tamfij"
              etiqueta="Tamaño fijación (dígitos)"
              valor={config.tamanofijacion}
              min={1}
              max={12}
              step={1}
              alCambiar={(v) => cambiarEntero('tamanofijacion', v, 1, 12)}
            />
            <FilaNumero
              id="flash-exposicion"
              etiqueta="Tiempo de exposición (ms)"
              valor={config.tiempoExposicion}
              min={30}
              max={2000}
              step={10}
              alCambiar={(v) => cambiarEntero('tiempoExposicion', v, 30, 2000)}
            />

            <div className="text-xs font-semibold text-stone-500 pt-3 border-t border-stone-200">
              Duración del ejercicio
            </div>
            <FilaNumero
              id="flash-ensayos"
              etiqueta="Cifras / Test"
              valor={config.fijacionesportest}
              min={3}
              max={50}
              step={1}
              alCambiar={(v) => cambiarEntero('fijacionesportest', v, 3, 50)}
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
              onClick={() => setConfig({ ...defecto })}
              className="text-xs text-stone-500 hover:text-stone-800 py-1 transition-colors cursor-pointer"
            >
              Restaurar valores por defecto
            </button>
          </div>
        </section>

        <section className="lg:col-span-7 paper-board border border-stone-200 rounded-2xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-500">
            <span>
              Vista previa del destello{esTraidor ? ' (posición aleatoria)' : ''}
            </span>
            <span className="font-mono-tabular">
              {config.tamanofijacion} dígitos · {config.tiempoExposicion} ms · {config.tamanoFuente} px
            </span>
          </div>

          <div className="flex flex-col gap-3">
            <div
              ref={previewBoxRef}
              className="relative bg-white border border-stone-200 rounded-xl p-6 min-h-[340px] flex items-center justify-center overflow-hidden"
            >
              {esTraidor ? (
                <>
                  <span
                    aria-hidden="true"
                    className="text-3xl font-light text-stone-300 select-none pointer-events-none"
                  >
                    +
                  </span>
                  {visible && (
                    <span
                      ref={muestraRef}
                      className="absolute font-mono-tabular font-bold text-stone-900 select-none leading-none tracking-wider whitespace-nowrap"
                      style={{
                        fontSize: `${config.tamanoFuente}px`,
                        left: `${posPx.left}px`,
                        top: `${posPx.top}px`,
                      }}
                    >
                      {cifraPreview}
                    </span>
                  )}
                </>
              ) : visible ? (
                <span
                  className="font-mono-tabular font-bold text-stone-900 select-none leading-none tracking-wider whitespace-nowrap"
                  style={{ fontSize: `${config.tamanoFuente}px` }}
                >
                  {cifraPreview}
                </span>
              ) : (
                <span
                  aria-hidden="true"
                  className="text-3xl font-light text-stone-300 select-none"
                >
                  +
                </span>
              )}
            </div>

            <div className="flex justify-center">
              <button
                type="button"
                onClick={dispararDestello}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-stone-300 bg-white text-stone-800 text-xs font-semibold hover:bg-stone-100 transition-colors cursor-pointer"
              >
                <Zap className="w-3.5 h-3.5 text-amber-700" />
                <span>Probar destello ({config.tiempoExposicion} ms)</span>
              </button>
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
