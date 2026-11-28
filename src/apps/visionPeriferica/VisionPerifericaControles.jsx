import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Check, X } from 'lucide-react';
import { generarColoresVisionPeriferica, turnosmuestra } from '../../utils/duras.js';
import { CONFIG_DEFECTO_VISION_PERIFERICA } from '../registro.js';

export function VisionPerifericaControles({ configInicial, alAceptar, alCancelar }) {
  const [config, setConfig] = useState({
    ...CONFIG_DEFECTO_VISION_PERIFERICA,
    ...configInicial,
  });
  const [destelloVisible, setDestelloVisible] = useState(false);
  const [esAntiActual, setEsAntiActual] = useState(false);
  const [colores, setColores] = useState(() => generarColoresVisionPeriferica(false).colores);
  const [dimensiones, setDimensiones] = useState({ ancho: 560, alto: 380 });

  const flashTimerRef = useRef(null);
  const tableroRef = useRef(null);

  useLayoutEffect(() => {
    const el = tableroRef.current;
    if (!el) return;
    const medir = () => {
      const rect = el.getBoundingClientRect();
      setDimensiones({ ancho: rect.width, alto: rect.height });
    };
    medir();
    const observer = new ResizeObserver(medir);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const turnosAnti = turnosmuestra(
      config.fijacionesportest,
      config.proporcionmuestras,
      config.intervalorespuesta,
    );
    let cuenta = 0;
    let sigAnti = 0;

    const ms = Math.max(180, Math.round(1000 / Math.max(0.25, config.fijacionesporsegundo)));
    const duracionFlash = Math.max(40, Math.min(config.tiempoExposicion, ms - 70));

    const lanzarTick = () => {
      if (flashTimerRef.current !== null) {
        window.clearTimeout(flashTimerRef.current);
      }
      const esAnti = turnosAnti[sigAnti] === cuenta;
      if (esAnti) {
        sigAnti++;
      }
      const { colores: nuevos } = generarColoresVisionPeriferica(esAnti, config.diferenciaColor);
      setColores(nuevos);
      setEsAntiActual(esAnti);
      setDestelloVisible(true);

      flashTimerRef.current = window.setTimeout(() => {
        setDestelloVisible(false);
      }, duracionFlash);

      cuenta++;
      if (cuenta > config.fijacionesportest) {
        cuenta = 0;
        sigAnti = 0;
      }
    };

    lanzarTick();
    const intervalo = window.setInterval(lanzarTick, ms);

    return () => {
      window.clearInterval(intervalo);
      if (flashTimerRef.current !== null) {
        window.clearTimeout(flashTimerRef.current);
      }
    };
  }, [
    config.diferenciaColor,
    config.tiempoExposicion,
    config.fijacionesporsegundo,
    config.fijacionesportest,
    config.proporcionmuestras,
    config.intervalorespuesta,
  ]);

  const cambiarEntero = (clave, valor, min, max) => {
    const num = parseInt(valor, 10);
    if (Number.isNaN(num)) return;
    setConfig((prev) => ({ ...prev, [clave]: Math.min(max, Math.max(min, num)) }));
  };

  const cambiarDecimal = (clave, valor, min, max) => {
    const num = parseFloat(valor);
    if (Number.isNaN(num)) return;
    setConfig((prev) => ({ ...prev, [clave]: Math.min(max, Math.max(min, num)) }));
  };

  const tam = config.tamanoCirculo;
  const distanciaPct = config.distanciaCirculos ?? 100;
  const radioMax = Math.max(
    tam + 6,
    Math.floor(Math.min(dimensiones.ancho, dimensiones.alto) / 2 - tam / 2 - 2),
  );
  const radio = Math.min(
    radioMax,
    Math.max(tam + 8, Math.round((radioMax * distanciaPct) / 100)),
  );

  return (
    <main className="max-w-6xl mx-auto px-6 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-5 paper-board border border-stone-200 rounded-2xl p-6 space-y-5">
          <div className="space-y-1 border-b border-stone-200 pb-4">
            <div className="text-xs font-semibold text-amber-800">Visión periférica</div>
            <h1 className="text-2xl font-bold text-stone-900">Controles de Visión periférica</h1>
            <p className="text-xs text-stone-600">
              Gradúa el tamaño de los círculos, la duración del flash y la sutileza de la diferencia
              cromática.
            </p>
          </div>

          <div className="space-y-3 text-sm">
            <div className="text-xs font-semibold text-stone-500 pt-1">Círculos y flash</div>
            <FilaNumero
              id="vp-circulo"
              etiqueta="Tamaño círculo (px)"
              valor={config.tamanoCirculo}
              min={8}
              max={64}
              step={1}
              alCambiar={(v) => cambiarEntero('tamanoCirculo', v, 8, 64)}
            />
            <FilaNumero
              id="vp-distancia"
              etiqueta="Distancia al centro (%)"
              valor={distanciaPct}
              min={20}
              max={100}
              step={5}
              alCambiar={(v) => cambiarEntero('distanciaCirculos', v, 20, 100)}
            />
            <FilaNumero
              id="vp-exposicion"
              etiqueta="Tiempo de flash (ms)"
              valor={config.tiempoExposicion}
              min={40}
              max={1500}
              step={10}
              alCambiar={(v) => cambiarEntero('tiempoExposicion', v, 40, 1500)}
            />
            <FilaNumero
              id="vp-diferencia"
              etiqueta="Diferencia de color (°)"
              valor={config.diferenciaColor}
              min={10}
              max={90}
              step={2}
              alCambiar={(v) => cambiarEntero('diferenciaColor', v, 10, 90)}
            />

            <div className="text-xs font-semibold text-stone-500 pt-3 border-t border-stone-200">
              Dinámica del test
            </div>
            <FilaNumero
              id="vp-fijtest"
              etiqueta="Fijaciones / Test"
              valor={config.fijacionesportest}
              min={10}
              max={300}
              step={1}
              alCambiar={(v) => cambiarEntero('fijacionesportest', v, 10, 300)}
            />
            <FilaNumero
              id="vp-fijseg"
              etiqueta="Fijaciones / Segundo"
              valor={config.fijacionesporsegundo}
              min={0.25}
              max={5}
              step={0.05}
              alCambiar={(v) => cambiarDecimal('fijacionesporsegundo', v, 0.25, 5)}
            />
            <FilaNumero
              id="vp-tasa"
              etiqueta="Tasa de Muestras (%)"
              valor={config.proporcionmuestras}
              min={1}
              max={40}
              step={1}
              alCambiar={(v) => cambiarEntero('proporcionmuestras', v, 1, 40)}
            />
            <FilaNumero
              id="vp-intervalo"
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
              onClick={() => setConfig({ ...CONFIG_DEFECTO_VISION_PERIFERICA })}
              className="text-xs text-stone-500 hover:text-stone-800 py-1 transition-colors cursor-pointer"
            >
              Restaurar valores por defecto
            </button>
          </div>
        </section>

        <section className="lg:col-span-7 paper-board border border-stone-200 rounded-2xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-500">
            <span>Vista previa en vivo</span>
            <span className="font-mono-tabular">
              Distancia {distanciaPct}% · Flash {config.tiempoExposicion} ms · Diferencia{' '}
              {config.diferenciaColor}° · {config.fijacionesporsegundo} fij/s
            </span>
          </div>

          <div
            ref={tableroRef}
            className="relative bg-white border border-stone-200 rounded-xl min-h-[380px] overflow-hidden select-none"
          >
            <span
              aria-hidden="true"
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-3xl font-light text-stone-400 pointer-events-none"
            >
              +
            </span>

            {destelloVisible && (
              <>
                <span
                  className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full"
                  style={{ width: `${tam}px`, height: `${tam}px`, backgroundColor: colores[0] }}
                />
                <span
                  className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full"
                  style={{
                    top: `calc(50% - ${radio}px)`,
                    width: `${tam}px`,
                    height: `${tam}px`,
                    backgroundColor: colores[1],
                  }}
                />
                <span
                  className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full"
                  style={{
                    top: `calc(50% + ${radio}px)`,
                    width: `${tam}px`,
                    height: `${tam}px`,
                    backgroundColor: colores[2],
                  }}
                />
                <span
                  className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full"
                  style={{
                    left: `calc(50% - ${radio}px)`,
                    width: `${tam}px`,
                    height: `${tam}px`,
                    backgroundColor: colores[3],
                  }}
                />
                <span
                  className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full"
                  style={{
                    left: `calc(50% + ${radio}px)`,
                    width: `${tam}px`,
                    height: `${tam}px`,
                    backgroundColor: colores[4],
                  }}
                />
              </>
            )}
          </div>

          <div className="text-center text-xs font-mono-tabular text-stone-500">
            Último destello: {esAntiActual ? 'Antiobjetivo (1 borde distinto)' : 'Objetivo (todos iguales)'}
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
