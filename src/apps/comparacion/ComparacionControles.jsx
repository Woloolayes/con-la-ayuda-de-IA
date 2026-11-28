import { useEffect, useState } from 'react';
import { Check, X } from 'lucide-react';
import { formaantiobjetivo, formaobjetivo, turnosmuestra } from '../../utils/duras.js';
import { CONFIG_DEFECTO_COMPARACION } from '../registro.js';

export function ComparacionControles({ configInicial, alAceptar, alCancelar }) {
  const [config, setConfig] = useState({ ...configInicial });
  const [muestraIzq, setMuestraIzq] = useState(() => formaobjetivo(config.tamanofijacion));
  const [muestraDer, setMuestraDer] = useState(muestraIzq);

  useEffect(() => {
    const turnosAnti = turnosmuestra(
      config.fijacionesportest,
      config.proporcionmuestras,
      config.intervalorespuesta,
    );
    let cuenta = 0;
    let sigAnti = 0;

    const objInicial = formaobjetivo(config.tamanofijacion);
    setMuestraIzq(objInicial);
    setMuestraDer(objInicial);

    const ms = Math.max(120, Math.round(1000 / Math.max(0.25, config.fijacionesporsegundo)));
    const timer = window.setInterval(() => {
      const obj = formaobjetivo(config.tamanofijacion);
      if (turnosAnti[sigAnti] === cuenta) {
        const anti = formaantiobjetivo(obj);
        if (Math.random() < 0.5) {
          setMuestraIzq(anti);
          setMuestraDer(obj);
        } else {
          setMuestraIzq(obj);
          setMuestraDer(anti);
        }
        sigAnti++;
      } else {
        setMuestraIzq(obj);
        setMuestraDer(obj);
      }

      cuenta++;
      if (cuenta > config.fijacionesportest) {
        cuenta = 0;
        sigAnti = 0;
      }
    }, ms);

    return () => window.clearInterval(timer);
  }, [
    config.tamanofijacion,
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

  const anchoBloque = config.tamanofijacion;
  const espacioIntermedioPx = Math.max(
    8,
    Math.round(config.separacionmuestras * config.separletras * 0.5),
  );

  return (
    <main className="max-w-6xl mx-auto px-6 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-5 paper-board border border-stone-200 rounded-2xl p-6 space-y-5">
          <div className="space-y-1 border-b border-stone-200 pb-4">
            <div className="text-xs font-semibold text-amber-800">Comparación</div>
            <h1 className="text-2xl font-bold text-stone-900">Controles de Lectura</h1>
            <p className="text-xs text-stone-600">
              Ajusta la separación horizontal entre ambos bloques y la velocidad de cambio.
            </p>
          </div>

          <div className="space-y-3 text-sm">
            <div className="text-xs font-semibold text-stone-500 pt-1">Pizarra</div>
            <FilaNumero
              id="comp-separacion"
              etiqueta="Separación Muestras (espacios)"
              valor={config.separacionmuestras}
              min={1}
              max={12}
              step={1}
              alCambiar={(v) => cambiarEntero('separacionmuestras', v, 1, 12)}
            />
            <FilaNumero
              id="comp-fuente"
              etiqueta="Tamaño fuente (px)"
              valor={config.ancholetra}
              min={20}
              max={140}
              step={1}
              alCambiar={(v) => cambiarEntero('ancholetra', v, 20, 140)}
            />
            <FilaNumero
              id="comp-separletras"
              etiqueta="Separación Caracteres (px)"
              valor={config.separletras}
              min={12}
              max={110}
              step={1}
              alCambiar={(v) => cambiarEntero('separletras', v, 12, 110)}
            />

            <div className="text-xs font-semibold text-stone-500 pt-3 border-t border-stone-200">
              Dinámica del test
            </div>
            <FilaNumero
              id="comp-fijtest"
              etiqueta="Fijaciones / Test"
              valor={config.fijacionesportest}
              min={10}
              max={300}
              step={1}
              alCambiar={(v) => cambiarEntero('fijacionesportest', v, 10, 300)}
            />
            <FilaNumero
              id="comp-tamfij"
              etiqueta="Tamaño Fijación"
              valor={config.tamanofijacion}
              min={1}
              max={10}
              step={1}
              alCambiar={(v) => cambiarEntero('tamanofijacion', v, 1, 10)}
            />
            <FilaNumero
              id="comp-fijseg"
              etiqueta="Fijaciones / Segundo"
              valor={config.fijacionesporsegundo}
              min={0.25}
              max={10}
              step={0.05}
              alCambiar={(v) => cambiarDecimal('fijacionesporsegundo', v, 0.25, 10)}
            />
            <FilaNumero
              id="comp-tasa"
              etiqueta="Tasa de Muestras (%)"
              valor={config.proporcionmuestras}
              min={1}
              max={35}
              step={1}
              alCambiar={(v) => cambiarEntero('proporcionmuestras', v, 1, 35)}
            />
            <FilaNumero
              id="comp-intervalo"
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
              onClick={() => setConfig({ ...CONFIG_DEFECTO_COMPARACION })}
              className="text-xs text-stone-500 hover:text-stone-800 py-1 transition-colors cursor-pointer"
            >
              Restaurar valores por defecto
            </button>
          </div>
        </section>

        <section className="lg:col-span-7 paper-board border border-stone-200 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between text-xs text-stone-500">
            <span>Vista previa simultánea</span>
            <span className="font-mono-tabular">
              Separación {config.separacionmuestras} ({espacioIntermedioPx}px) ·{' '}
              {config.fijacionesporsegundo} fij/s
            </span>
          </div>

          <div className="bg-white border border-stone-200 rounded-xl p-6 min-h-[380px] flex items-center justify-center overflow-auto">
            <div
              className="flex items-center justify-center font-mono-tabular font-bold text-stone-900 select-none"
              style={{ gap: `${espacioIntermedioPx}px` }}
            >
              <div
                className="grid"
                style={{ gridTemplateColumns: `repeat(${anchoBloque}, ${config.separletras}px)` }}
              >
                {Array.from({ length: anchoBloque }, (_, idx) => {
                  const ch = muestraIzq[idx] ?? '0';
                  return (
                    <span
                      key={idx}
                      className="flex items-center justify-center"
                      style={{
                        width: `${config.separletras}px`,
                        fontSize: `${config.ancholetra}px`,
                        lineHeight: 1.1,
                      }}
                    >
                      {ch === ' ' ? '\u00a0' : ch}
                    </span>
                  );
                })}
              </div>

              <div
                className="grid"
                style={{ gridTemplateColumns: `repeat(${anchoBloque}, ${config.separletras}px)` }}
              >
                {Array.from({ length: anchoBloque }, (_, idx) => {
                  const ch = muestraDer[idx] ?? '0';
                  return (
                    <span
                      key={idx}
                      className="flex items-center justify-center"
                      style={{
                        width: `${config.separletras}px`,
                        fontSize: `${config.ancholetra}px`,
                        lineHeight: 1.1,
                      }}
                    >
                      {ch === ' ' ? '\u00a0' : ch}
                    </span>
                  );
                })}
              </div>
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
