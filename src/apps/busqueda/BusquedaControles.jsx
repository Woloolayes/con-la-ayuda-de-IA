import { useState } from 'react';
import { Check, X } from 'lucide-react';
import { calcularGeometriaBusqueda } from '../../utils/duras.js';
import { CONFIG_DEFECTO_BUSQUEDA } from '../registro.js';

export function BusquedaControles({ configInicial, alAceptar, alCancelar }) {
  const [config, setConfig] = useState({ ...configInicial });

  const cambiarNumero = (clave, valor, min, max) => {
    const num = parseInt(valor, 10);
    if (Number.isNaN(num)) return;
    setConfig((prev) => ({
      ...prev,
      [clave]: Math.min(max, Math.max(min, num)),
    }));
  };

  const { tamanoCelda, separacionCeldas } = calcularGeometriaBusqueda(config.tamanoFuente);
  const celdasVistaPrevia = Array.from(
    { length: config.rango * config.rango },
    (_, idx) => idx + 1,
  );

  return (
    <main className="max-w-6xl mx-auto px-6 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Panel de controles */}
        <section className="lg:col-span-5 paper-board border border-stone-200 rounded-2xl p-6 space-y-6">
          <div className="space-y-1 border-b border-stone-200 pb-4">
            <div className="text-xs font-semibold text-amber-800">Búsqueda</div>
            <h1 className="text-2xl font-bold text-stone-900">Controles de Búsqueda</h1>
            <p className="text-xs text-stone-600">
              Al reducir el tamaño de fuente también se reduce cada celda y se juntan más entre sí,
              y viceversa.
            </p>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <label
                  htmlFor="busqueda-rango"
                  className="block text-sm font-medium text-stone-900"
                >
                  Tamaño de cuadrícula (N×N)
                </label>
                <span className="text-xs text-stone-500">Entre 3×3 y 10×10 casillas</span>
              </div>
              <input
                id="busqueda-rango"
                type="number"
                min={3}
                max={10}
                step={1}
                value={config.rango}
                onChange={(e) => cambiarNumero('rango', e.target.value, 3, 10)}
                className="w-24 px-3 py-2 text-right font-mono-tabular text-sm font-bold rounded-lg border border-stone-300 bg-white text-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-600"
              />
            </div>

            <div className="flex items-center justify-between gap-4">
              <div>
                <label
                  htmlFor="busqueda-fuente"
                  className="block text-sm font-medium text-stone-900"
                >
                  Tamaño de fuente (px)
                </label>
                <span className="text-xs text-stone-500">Entre 12 px y 64 px</span>
              </div>
              <input
                id="busqueda-fuente"
                type="number"
                min={12}
                max={64}
                step={2}
                value={config.tamanoFuente}
                onChange={(e) => cambiarNumero('tamanoFuente', e.target.value, 12, 64)}
                className="w-24 px-3 py-2 text-right font-mono-tabular text-sm font-bold rounded-lg border border-stone-300 bg-white text-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-600"
              />
            </div>

            <div className="pt-2 border-t border-stone-200/80 space-y-3">
              <label className="flex items-center justify-between gap-4 cursor-pointer">
                <div>
                  <span className="block text-sm font-medium text-stone-900">
                    Mostrar siguiente número
                  </span>
                  <span className="text-xs text-stone-500">
                    Indica en la barra superior cuál es la próxima casilla a buscar
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={config.mostrarSiguiente}
                  onChange={(e) =>
                    setConfig((prev) => ({ ...prev, mostrarSiguiente: e.target.checked }))
                  }
                  className="w-5 h-5 accent-amber-700 cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between gap-4 cursor-pointer">
                <div>
                  <span className="block text-sm font-medium text-stone-900">
                    Atenuar casillas acertadas
                  </span>
                  <span className="text-xs text-stone-500">
                    Reduce el contraste de los números ya encontrados
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={config.ocultarPulsadas}
                  onChange={(e) =>
                    setConfig((prev) => ({ ...prev, ocultarPulsadas: e.target.checked }))
                  }
                  className="w-5 h-5 accent-amber-700 cursor-pointer"
                />
              </label>
            </div>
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
              onClick={() => setConfig({ ...CONFIG_DEFECTO_BUSQUEDA })}
              className="text-xs text-stone-500 hover:text-stone-800 py-1 transition-colors cursor-pointer"
            >
              Restaurar valores por defecto
            </button>
          </div>
        </section>

        {/* Vista previa proporcional en tiempo real */}
        <section className="lg:col-span-7 paper-board border border-stone-200 rounded-2xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-500">
            <span>
              Vista previa ({config.rango}×{config.rango})
            </span>
            <span className="font-mono-tabular">
              Fuente {config.tamanoFuente}px · Celda {tamanoCelda}px · Separación{' '}
              {separacionCeldas}px
            </span>
          </div>

          <div className="bg-white border border-stone-200 rounded-xl p-4 flex items-center justify-center min-h-[420px] overflow-auto">
            <div
              className="grid"
              style={{
                gridTemplateColumns: `repeat(${config.rango}, ${tamanoCelda}px)`,
                gap: `${separacionCeldas}px`,
              }}
            >
              {celdasVistaPrevia.map((num) => (
                <div
                  key={num}
                  className="flex items-center justify-center border border-stone-300 rounded-md bg-[#FAF6EE] font-mono-tabular font-bold text-stone-900 select-none leading-none"
                  style={{
                    width: `${tamanoCelda}px`,
                    height: `${tamanoCelda}px`,
                    fontSize: `${config.tamanoFuente}px`,
                  }}
                >
                  {num}
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
