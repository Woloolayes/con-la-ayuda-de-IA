import { ArrowLeft, Play, Sliders, Trophy } from 'lucide-react';
import { obtenerCategoria } from '../apps/registro.js';
import { obtenerNivelUsuarioCategoria } from '../utils/almacenamiento.js';

export function MenuCategoriaDetalle({
  categoriaId,
  usuarioActivo,
  historial,
  alVolverCategorias,
  alAbrirControles,
  alIniciarEntrenamiento,
  alIrCompeticion,
}) {
  const categoria = obtenerCategoria(categoriaId);
  const nivel = obtenerNivelUsuarioCategoria(historial, usuarioActivo.id, categoriaId);

  const etiquetaControles =
    categoriaId === 'busqueda'
      ? 'Controles de Búsqueda'
      : categoriaId === 'campo_visual'
      ? 'Controles de Campo Visual'
      : categoriaId === 'flash'
      ? 'Controles de Flash'
      : categoriaId === 'flash_traidor'
      ? 'Controles de Flash Traidor'
      : categoriaId === 'vision_periferica'
      ? 'Controles de Visión periférica'
      : categoriaId === 'vision_periferica_2'
      ? 'Controles de Visión Periférica 2'
      : 'Controles de Lectura';

  const resumenAjuste = (() => {
    if (categoriaId === 'busqueda') {
      const c = usuarioActivo.configs.busqueda;
      return `Matriz ${c.rango}×${c.rango} · Fuente ${c.tamanoFuente}px · ${
        c.mostrarSiguiente ? 'Con guía visual' : 'Sin guía'
      }`;
    }
    if (categoriaId === 'seguimiento') {
      const c = usuarioActivo.configs.seguimiento;
      return `Pizarra ${c.anchopizarra}×${c.altopizarra} · Fijación ${c.tamanofijacion} dígitos · ${c.fijacionesporsegundo} fij/s · ${c.fijacionesportest} turnos`;
    }
    if (categoriaId === 'campo_visual') {
      const c = usuarioActivo.configs.campo_visual;
      return `Estructura ${c.estructura} · Fuente ${c.tamanoFuente}px · ${c.fijacionesporsegundo} fij/s · ${c.fijacionesportest} turnos`;
    }
    if (categoriaId === 'flash' || categoriaId === 'flash_traidor') {
      const c = usuarioActivo.configs[categoriaId];
      return `Fijación ${c.tamanofijacion} dígitos · Exposición ${c.tiempoExposicion} ms · Fuente ${c.tamanoFuente}px · ${c.fijacionesportest} cifras`;
    }
    if (categoriaId === 'vision_periferica') {
      const c = usuarioActivo.configs.vision_periferica;
      return `Círculo ${c.tamanoCirculo}px · Distancia ${c.distanciaCirculos ?? 100}% · Flash ${c.tiempoExposicion} ms · Diferencia ${c.diferenciaColor}° · ${c.fijacionesporsegundo} fij/s`;
    }
    if (categoriaId === 'vision_periferica_2') {
      const c = usuarioActivo.configs.vision_periferica_2;
      return `Muestra ${c.tamanofijacion} díg. · Fuente ${c.tamanoFuente}px · Distancia ${c.distanciaMuestras ?? 100}% · Flash ${c.tiempoExposicion} ms · ${c.fijacionesporsegundo} fij/s`;
    }
    const c = usuarioActivo.configs.comparacion;
    return `Separación ${c.separacionmuestras} car. · Fijación ${c.tamanofijacion} dígitos · ${c.fijacionesporsegundo} fij/s · ${c.fijacionesportest} turnos`;
  })();

  return (
    <main className="max-w-4xl mx-auto px-6 py-10 space-y-8">
      <div>
        <button
          type="button"
          onClick={alVolverCategorias}
          className="inline-flex items-center gap-2 text-sm font-medium text-stone-600 hover:text-stone-900 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Volver a categorías</span>
        </button>
      </div>

      <section className="paper-board border border-stone-200 rounded-2xl p-8 space-y-8">
        <div className="space-y-2 border-b border-stone-200 pb-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <span className="text-xs font-semibold text-amber-800">{categoria.etiqueta}</span>
            <span className="text-xs text-stone-500 tabular-nums">
              Usuario: {usuarioActivo.name} · Mejor nivel:{' '}
              {nivel.mejor !== null ? `${nivel.mejor}%` : '—'} · {nivel.total}{' '}
              {nivel.total === 1 ? 'partida' : 'partidas'}
            </span>
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold text-stone-900">
            {categoria.titulo}
          </h1>
          <p className="text-stone-600">{categoria.descripcion}</p>
          <p className="text-xs text-stone-500 font-mono-tabular pt-1">
            Ajuste de entrenamiento: {resumenAjuste}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <button
            type="button"
            onClick={alIniciarEntrenamiento}
            className="flex flex-col justify-between gap-4 p-5 rounded-xl bg-stone-900 text-white hover:bg-amber-700 transition-colors text-left cursor-pointer"
          >
            <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center">
              <Play className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <div className="font-display text-lg font-bold">Entrenamiento</div>
              <div className="text-xs text-stone-200">
                Practica libremente con tus propios controles graduados.
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={alAbrirControles}
            className="flex flex-col justify-between gap-4 p-5 rounded-xl border border-stone-300 bg-white text-stone-900 hover:border-stone-400 hover:bg-stone-50 transition-colors text-left cursor-pointer"
          >
            <div className="w-10 h-10 rounded-lg bg-stone-100 text-stone-700 flex items-center justify-center">
              <Sliders className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <div className="font-display text-lg font-bold">{etiquetaControles}</div>
              <div className="text-xs text-stone-600">
                Gradúa el tamaño y velocidad para el modo entrenamiento.
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={alIrCompeticion}
            className="flex flex-col justify-between gap-4 p-5 rounded-xl border border-stone-300 bg-white text-stone-900 hover:border-amber-600 hover:bg-amber-50/60 transition-colors text-left cursor-pointer"
          >
            <div className="w-10 h-10 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center">
              <Trophy className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <div className="font-display text-lg font-bold">Competición</div>
              <div className="text-xs text-stone-600">
                Niveles estandarizados de {categoria.titulo} para 1 o más jugadores.
              </div>
            </div>
          </button>
        </div>
      </section>
    </main>
  );
}
