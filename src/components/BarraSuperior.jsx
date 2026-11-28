import { Volume2, VolumeX } from 'lucide-react';

export function BarraSuperior({
  vistaActual,
  silenciado,
  alAlternarSilencio,
  alIrInicio,
  alIrCategorias,
  alIrOlimpiada,
  alIrUsuarios,
}) {
  const claseEnlace = (activo) =>
    `text-sm font-medium whitespace-nowrap shrink-0 transition-colors pb-0.5 border-b-2 cursor-pointer ${
      activo
        ? 'text-stone-900 border-amber-600'
        : 'text-stone-600 border-transparent hover:text-stone-900 hover:border-stone-300'
    }`;

  const enCategorias =
    vistaActual === 'MENU_CATEGORIAS' ||
    vistaActual === 'MENU_CATEGORIA_DETALLE' ||
    vistaActual === 'CONTROLES' ||
    vistaActual === 'ENTRENAMIENTO' ||
    vistaActual === 'MENU_COMPETICION' ||
    vistaActual === 'COMPETICION_TURNO' ||
    vistaActual === 'COMPETICION_JUEGO' ||
    vistaActual === 'COMPETICION_PODIO';

  const enOlimpiada =
    vistaActual === 'MENU_OLIMPIADA' ||
    vistaActual === 'OLIMPIADA_TURNO' ||
    vistaActual === 'OLIMPIADA_JUEGO' ||
    vistaActual === 'OLIMPIADA_PODIO';

  return (
    <header className="w-full border-b border-stone-200/90 bg-[#FAF6EE]/95 backdrop-blur-sm">
      <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={alIrInicio}
          className="font-display text-xl font-extrabold tracking-tight text-stone-900 whitespace-nowrap shrink-0 hover:text-amber-700 transition-colors cursor-pointer"
        >
          EntrenaLector.es
        </button>

        <nav className="hidden md:flex items-center gap-6" aria-label="Navegación principal">
          <button
            type="button"
            onClick={alIrInicio}
            className={claseEnlace(vistaActual === 'MENU_PRINCIPAL')}
          >
            Inicio
          </button>
          <button
            type="button"
            onClick={alIrCategorias}
            className={claseEnlace(enCategorias)}
          >
            Categorías
          </button>
          <button
            type="button"
            onClick={alIrOlimpiada}
            className={claseEnlace(enOlimpiada)}
          >
            Olimpiada
          </button>
          <button
            type="button"
            onClick={alIrUsuarios}
            className={claseEnlace(vistaActual === 'USUARIOS')}
          >
            Usuarios
          </button>
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={alAlternarSilencio}
            aria-label={silenciado ? 'Activar sonido' : 'Silenciar sonido'}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg border border-stone-300 bg-white text-stone-800 hover:bg-stone-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {silenciado ? (
              <VolumeX className="w-4 h-4 text-stone-500" />
            ) : (
              <Volume2 className="w-4 h-4 text-amber-700" />
            )}
            <span>{silenciado ? 'Silenciado' : 'Sonido'}</span>
          </button>
        </div>
      </div>

      {/* Navegación móvil */}
      <nav
        className="flex md:hidden items-center justify-between gap-4 px-6 pb-3 overflow-x-auto"
        aria-label="Navegación móvil"
      >
        <button
          type="button"
          onClick={alIrInicio}
          className={claseEnlace(vistaActual === 'MENU_PRINCIPAL')}
        >
          Inicio
        </button>
        <button
          type="button"
          onClick={alIrCategorias}
          className={claseEnlace(enCategorias)}
        >
          Categorías
        </button>
        <button
          type="button"
          onClick={alIrOlimpiada}
          className={claseEnlace(enOlimpiada)}
        >
          Olimpiada
        </button>
        <button
          type="button"
          onClick={alIrUsuarios}
          className={claseEnlace(vistaActual === 'USUARIOS')}
        >
          Usuarios
        </button>
      </nav>
    </header>
  );
}
