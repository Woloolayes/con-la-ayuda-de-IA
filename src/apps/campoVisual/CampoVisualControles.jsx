import { useEffect, useRef, useState } from 'react';
import { Check, X } from 'lucide-react';
import { generarMuestraCampoVisual, turnosmuestra } from '../../utils/duras.js';
import { CONFIG_DEFECTO_CAMPO_VISUAL } from '../registro.js';
import {
  ESTRUCTURAS_CAMPO_VISUAL,
  calcularCajaCampoVisual,
  obtenerEstructuraCampoVisual,
} from './geometria.js';

export function CampoVisualControles({ configInicial, alAceptar, alCancelar }) {
  const [config, setConfig] = useState({ ...configInicial });
  const estructura = obtenerEstructuraCampoVisual(config.estructura);
  const totalCeldas = estructura.celdas.length;

  const [valores, setValores] = useState(() => Array(totalCeldas).fill(1));
  const [esAntiActual, setEsAntiActual] = useState(false);
  const valoresRef = useRef(valores);
  valoresRef.current = valores;

  useEffect(() => {
    const turnosAnti = turnosmuestra(
      config.fijacionesportest,
      config.proporcionmuestras,
      config.intervalorespuesta,
    );
    let cuenta = 0;
    let sigAnti = 0;

    const inicial = Array(totalCeldas).fill(1);
    setValores(inicial);
    setEsAntiActual(false);

    const ms = Math.max(120, Math.round(1000 / Math.max(0.2, config.fijacionesporsegundo)));
    const timer = window.setInterval(() => {
      const esAnti = turnosAnti[sigAnti] === cuenta;
      if (esAnti) {
        sigAnti++;
      }
      const nueva = generarMuestraCampoVisual(totalCeldas, esAnti, valoresRef.current);
      setValores(nueva);
      setEsAntiActual(esAnti);

      cuenta++;
      if (cuenta > config.fijacionesportest) {
        cuenta = 0;
        sigAnti = 0;
      }
    }, ms);

    return () => window.clearInterval(timer);
  }, [
    totalCeldas,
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

  const caja = calcularCajaCampoVisual(
    estructura.celdas,
    config.tamanoFuente,
    config.separacionCeldas,
  );
  const sumaActual = valores.reduce((a, b) => a + b, 0);

  return (
    <main className="max-w-6xl mx-auto px-6 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-5 paper-board border border-stone-200 rounded-2xl p-6 space-y-5">
          <div className="space-y-1 border-b border-stone-200 pb-4">
            <div className="text-xs font-semibold text-amber-800">Campo Visual</div>
            <h1 className="text-2xl font-bold text-stone-900">Controles de Campo Visual</h1>
            <p className="text-xs text-stone-600">
              Elige la estructura geométrica, el tamaño de celda y la frecuencia de fijaciones.
            </p>
          </div>

          <div className="space-y-3 text-sm">
            <div className="text-xs font-semibold text-stone-500 pt-1">Figura y celdas</div>
            <div className="space-y-1.5">
              <label htmlFor="cv-estructura" className="block text-stone-800 font-medium">
                Estructura geométrica
              </label>
              <select
                id="cv-estructura"
                value={config.estructura}
                onChange={(e) => cambiarEntero('estructura', e.target.value, 1, 12)}
                className="w-full px-3 py-2 text-sm font-semibold rounded-lg border border-stone-300 bg-white text-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-600 cursor-pointer"
              >
                {ESTRUCTURAS_CAMPO_VISUAL.map((est) => (
                  <option key={est.id} value={est.id}>
                    Nivel {est.id}: {est.nombre}
                  </option>
                ))}
              </select>
            </div>

            <FilaNumero
              id="cv-fuente"
              etiqueta="Tamaño fuente (px)"
              valor={config.tamanoFuente}
              min={18}
              max={64}
              step={1}
              alCambiar={(v) => cambiarEntero('tamanoFuente', v, 18, 64)}
            />
            <FilaNumero
              id="cv-separacion"
              etiqueta="Separación celdas (px)"
              valor={config.separacionCeldas}
              min={0}
              max={36}
              step={1}
              alCambiar={(v) => cambiarEntero('separacionCeldas', v, 0, 36)}
            />

            <div className="text-xs font-semibold text-stone-500 pt-3 border-t border-stone-200">
              Dinámica del test
            </div>
            <FilaNumero
              id="cv-fijtest"
              etiqueta="Fijaciones / Test"
              valor={config.fijacionesportest}
              min={10}
              max={300}
              step={1}
              alCambiar={(v) => cambiarEntero('fijacionesportest', v, 10, 300)}
            />
            <FilaNumero
              id="cv-fijseg"
              etiqueta="Fijaciones / Segundo"
              valor={config.fijacionesporsegundo}
              min={0.2}
              max={10}
              step={0.05}
              alCambiar={(v) => cambiarDecimal('fijacionesporsegundo', v, 0.2, 10)}
            />
            <FilaNumero
              id="cv-tasa"
              etiqueta="Tasa de Muestras (%)"
              valor={config.proporcionmuestras}
              min={1}
              max={40}
              step={1}
              alCambiar={(v) => cambiarEntero('proporcionmuestras', v, 1, 40)}
            />
            <FilaNumero
              id="cv-intervalo"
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
              onClick={() => setConfig({ ...CONFIG_DEFECTO_CAMPO_VISUAL })}
              className="text-xs text-stone-500 hover:text-stone-800 py-1 transition-colors cursor-pointer"
            >
              Restaurar valores por defecto
            </button>
          </div>
        </section>

        <section className="lg:col-span-7 paper-board border border-stone-200 rounded-2xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-500">
            <span>Vista previa · {estructura.nombre}</span>
            <span className="font-mono-tabular">
              Suma objetivo: {totalCeldas} · {config.fijacionesporsegundo} fij/s
            </span>
          </div>

          <div className="bg-white border border-stone-200 rounded-xl p-6 min-h-[420px] flex flex-col items-center justify-center gap-4 overflow-auto">
            <div
              className="relative font-mono-tabular font-bold text-stone-900 select-none shrink-0"
              style={{ width: `${caja.anchoTotal}px`, height: `${caja.altoTotal}px` }}
            >
              {caja.posiciones.map((pos, idx) => (
                <div
                  key={idx}
                  className="absolute flex items-center justify-center bg-[#FAF6EE] border border-stone-400 rounded-sm leading-none"
                  style={{
                    left: `${pos.left}px`,
                    top: `${pos.top}px`,
                    width: `${caja.tamanoCelda}px`,
                    height: `${caja.tamanoCelda}px`,
                    fontSize: `${config.tamanoFuente}px`,
                  }}
                >
                  {valores[idx] ?? 0}
                </div>
              ))}
              {estructura.id === 7 && (
                <span
                  aria-hidden="true"
                  className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-stone-400 text-lg font-semibold"
                >
                  +
                </span>
              )}
            </div>

            <div className="text-xs font-mono-tabular text-stone-500">
              Suma actual en vista previa: <strong className="text-stone-900">{sumaActual}</strong>{' '}
              {esAntiActual ? '(antiobjetivo)' : '(objetivo)'}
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
