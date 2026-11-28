import { Home, RotateCcw, Sliders } from 'lucide-react';
import { obtenerCategoria } from '../apps/registro.js';

export function VistaResultados({
  resultado,
  alRepetir,
  alAbrirControles,
  alVolverCategoria,
  alVolverInicio,
}) {
  const categoria = obtenerCategoria(resultado.appId);
  const { metrics, scorePercent } = resultado;

  return (
    <main className="max-w-2xl mx-auto px-6 py-12">
      <section className="paper-board border border-stone-200 rounded-2xl p-8 space-y-8">
        <div className="space-y-1 border-b border-stone-200 pb-5">
          <div className="text-xs font-semibold text-amber-800">
            Resultados · {categoria.titulo} ·{' '}
            {resultado.mode === 'competicion' ? 'Competición' : 'Entrenamiento'}
          </div>
          <h1 className="text-3xl font-extrabold text-stone-900">Prueba finalizada</h1>
          <p className="text-sm text-stone-600">Usuario: {resultado.playerName}</p>
        </div>

        <div className="space-y-4 font-mono-tabular">
          {resultado.appId === 'busqueda' ? (
            <>
              <div className="flex items-center justify-between py-2 border-b border-stone-200/70">
                <span className="text-sm font-medium text-stone-600">TOTAL ELEMENTOS</span>
                <span className="text-xl font-bold text-stone-900">{metrics.totalMuestras}</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-stone-200/70">
                <span className="text-sm font-medium text-stone-600">SEGUNDOS</span>
                <span className="text-xl font-bold text-stone-900">{metrics.segundos ?? 0} s</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-stone-200/70">
                <span className="text-sm font-medium text-stone-600">HAS PULSADO POR ERROR</span>
                <span className="text-xl font-bold text-red-700">{metrics.fallos}</span>
              </div>
            </>
          ) : resultado.appId === 'flash' || resultado.appId === 'flash_traidor' ? (
            <>
              <div className="flex items-center justify-between py-2 border-b border-stone-200/70">
                <span className="text-sm font-medium text-stone-600">TOTAL CIFRAS</span>
                <span className="text-xl font-bold text-stone-900">{metrics.totalMuestras}</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-stone-200/70">
                <span className="text-sm font-medium text-stone-600">ACIERTOS EXACTOS</span>
                <span className="text-xl font-bold text-emerald-700">{metrics.aciertos ?? 0}</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-stone-200/70">
                <span className="text-sm font-medium text-stone-600">FALLOS</span>
                <span className="text-xl font-bold text-red-700">{metrics.fallos}</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-stone-200/70">
                <span className="text-sm font-medium text-stone-600">EXPOSICIÓN</span>
                <span className="text-base font-bold text-stone-900">
                  {metrics.tamanofijacion} dígitos · {metrics.tiempoExposicion} ms
                </span>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center justify-between py-2 border-b border-stone-200/70">
                <span className="text-sm font-medium text-stone-600">TOTAL MUESTRAS</span>
                <span className="text-xl font-bold text-stone-900">{metrics.totalMuestras}</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-stone-200/70">
                <span className="text-sm font-medium text-stone-600">ACIERTOS</span>
                <span className="text-xl font-bold text-emerald-700">{metrics.aciertos ?? 0}</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-stone-200/70">
                <span className="text-sm font-medium text-stone-600">SE TE HAN PASADO</span>
                <span className="text-xl font-bold text-amber-700">{metrics.pasadas ?? 0}</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-stone-200/70">
                <span className="text-sm font-medium text-stone-600">
                  HAS PULSADO CUANDO NO TOCABA
                </span>
                <span className="text-xl font-bold text-red-700">{metrics.fallos}</span>
              </div>
            </>
          )}

          <div className="pt-4 flex items-center justify-between">
            <span className="text-base font-bold text-stone-900">TU NIVEL HA SIDO DEL</span>
            <span className="text-4xl font-extrabold text-amber-700">{scorePercent}%</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          <button
            type="button"
            onClick={alRepetir}
            className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-stone-900 text-white text-sm font-semibold hover:bg-amber-700 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Repetir prueba</span>
          </button>

          {resultado.mode === 'practica' && (
            <button
              type="button"
              onClick={alAbrirControles}
              className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-stone-300 bg-white text-stone-900 text-sm font-semibold hover:bg-stone-50 transition-colors cursor-pointer"
            >
              <Sliders className="w-4 h-4" />
              <span>Ajustar controles</span>
            </button>
          )}

          <button
            type="button"
            onClick={alVolverCategoria}
            className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-stone-300 bg-white text-stone-900 text-sm font-semibold hover:bg-stone-50 transition-colors cursor-pointer"
          >
            <span>Volver a {categoria.titulo}</span>
          </button>

          <button
            type="button"
            onClick={alVolverInicio}
            className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-stone-300 bg-white text-stone-700 text-sm font-semibold hover:bg-stone-50 transition-colors cursor-pointer"
          >
            <Home className="w-4 h-4" />
            <span>Menú principal</span>
          </button>
        </div>
      </section>
    </main>
  );
}
