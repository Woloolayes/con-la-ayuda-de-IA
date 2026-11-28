import { useEffect } from 'react';
import { ArrowLeft, Play, Trophy } from 'lucide-react';
import { obtenerCategoria, obtenerInfoNivel } from '../apps/registro.js';

const TECLAS_IGNORADAS = new Set([
  'Tab',
  'Escape',
  'Shift',
  'Control',
  'Alt',
  'Meta',
  'CapsLock',
  'NumLock',
  'ScrollLock',
]);

export function PantallaTurno({
  tituloEvento,
  nombreJugador,
  indiceJugador,
  totalJugadores,
  categoriaId,
  indicePrueba,
  totalPruebas,
  nivelDificultad,
  alComenzarTurno,
  alCancelar,
}) {
  const categoria = obtenerCategoria(categoriaId);
  const infoNivel = obtenerInfoNivel(categoriaId, nivelDificultad);

  useEffect(() => {
    const alPulsarTecla = (e) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      if (TECLAS_IGNORADAS.has(e.key)) return;
      if (
        e.target instanceof HTMLElement &&
        e.target.closest('button[data-cancelar="true"]') &&
        (e.key === 'Enter' || e.key === ' ')
      ) {
        return;
      }
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
      }
      alComenzarTurno();
    };
    window.addEventListener('keydown', alPulsarTecla);
    return () => window.removeEventListener('keydown', alPulsarTecla);
  }, [alComenzarTurno]);

  return (
    <main className="max-w-2xl mx-auto px-6 py-14">
      <section className="paper-board border border-stone-200 rounded-2xl p-8 space-y-6 text-center">
        <div className="inline-flex items-center gap-2 text-xs font-semibold text-amber-800">
          <Trophy className="w-4 h-4" />
          <span>{tituloEvento}</span>
        </div>

        <div className="space-y-2">
          <p className="text-sm text-stone-500 tabular-nums">
            Jugador {indiceJugador + 1} de {totalJugadores} · Prueba {indicePrueba + 1} de{' '}
            {totalPruebas}
          </p>
          <h1 className="text-3xl font-extrabold text-stone-900">
            Turno de {nombreJugador}
          </h1>
          <p className="text-lg font-semibold text-amber-800">{categoria.titulo}</p>
        </div>

        <div className="p-4 rounded-xl bg-white border border-stone-200 text-left space-y-1">
          <div className="text-sm font-bold text-stone-900">{infoNivel.titulo}</div>
          <div className="text-xs text-stone-500 font-mono-tabular">{infoNivel.resumen}</div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button
            type="button"
            data-cancelar="true"
            onClick={alCancelar}
            className="sm:w-1/3 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-stone-300 bg-white text-stone-700 text-sm font-semibold hover:bg-stone-50 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Abandonar</span>
          </button>
          <button
            type="button"
            onClick={alComenzarTurno}
            className="sm:w-2/3 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-stone-900 text-white text-sm font-bold hover:bg-amber-700 transition-colors cursor-pointer"
          >
            <Play className="w-4 h-4" />
            <span>Comenzar mi prueba</span>
          </button>
        </div>

        <p className="text-xs text-stone-500">
          También puedes pulsar cualquier tecla en tu teclado para comenzar.
        </p>
      </section>
    </main>
  );
}
