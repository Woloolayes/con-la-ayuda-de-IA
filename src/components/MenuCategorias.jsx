import {
  ArrowLeft,
  ArrowRight,
  CircleDot,
  Crosshair,
  Eye,
  Focus,
  Grid3X3,
  Hash,
  ScanLine,
  Zap,
} from 'lucide-react';
import { CATEGORIAS } from '../apps/registro.js';
import { obtenerNivelUsuarioCategoria } from '../utils/almacenamiento.js';

const ICONOS = {
  busqueda: Grid3X3,
  seguimiento: ScanLine,
  comparacion: Eye,
  campo_visual: Focus,
  flash: Zap,
  flash_traidor: Crosshair,
  vision_periferica: CircleDot,
  vision_periferica_2: Hash,
};

export function MenuCategorias({
  usuarioActivo,
  historial,
  alVolverInicio,
  alElegirCategoria,
}) {
  return (
    <main className="max-w-6xl mx-auto px-6 py-10 space-y-8">
      <div>
        <button
          type="button"
          onClick={alVolverInicio}
          className="inline-flex items-center gap-2 text-sm font-medium text-stone-600 hover:text-stone-900 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Volver al menú principal</span>
        </button>
      </div>

      <section className="space-y-2 border-b border-stone-200 pb-6">
        <div className="text-xs font-semibold text-amber-800">Categorías</div>
        <h1 className="text-3xl font-extrabold text-stone-900">Elige una categoría</h1>
        <p className="text-sm text-stone-600">
          Usuario activo: <strong className="text-stone-900">{usuarioActivo.name}</strong>. Dentro
          de cada categoría podrás entrenar con controles graduables o competir por niveles
          estandarizados.
        </p>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {CATEGORIAS.map((cat, index) => {
          const Icono = ICONOS[cat.id] || Grid3X3;
          const nivel = obtenerNivelUsuarioCategoria(historial, usuarioActivo.id, cat.id);

          return (
            <div
              key={cat.id}
              className="paper-board border border-stone-200 rounded-2xl p-6 flex flex-col justify-between gap-6"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-semibold text-amber-800">
                    0{index + 1}. {cat.etiqueta}
                  </span>
                  <div className="w-9 h-9 rounded-lg bg-stone-100 text-stone-700 flex items-center justify-center">
                    <Icono className="w-5 h-5" />
                  </div>
                </div>

                <div className="space-y-1">
                  <h2 className="text-2xl font-bold text-stone-900">{cat.titulo}</h2>
                  <p className="text-sm font-medium text-stone-600">{cat.subtitulo}</p>
                </div>

                <p className="text-sm text-stone-600 leading-relaxed">{cat.descripcion}</p>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs text-stone-500 pt-3 border-t border-stone-200/80 tabular-nums">
                  <span>Pruebas: {nivel.total}</span>
                  <span>
                    Tu mejor nivel: {nivel.mejor !== null ? `${nivel.mejor}%` : 'Sin datos'}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => alElegirCategoria(cat.id)}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-stone-900 text-white text-sm font-semibold hover:bg-amber-700 transition-colors cursor-pointer"
                >
                  <span>Abrir {cat.titulo}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </section>
    </main>
  );
}
