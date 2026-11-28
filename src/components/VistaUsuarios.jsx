import { useState } from 'react';
import { ArrowLeft, Check, Trash2, UserPlus } from 'lucide-react';
import { CATEGORIAS, obtenerCategoria } from '../apps/registro.js';
import { obtenerNivelUsuarioCategoria } from '../utils/almacenamiento.js';

export function VistaUsuarios({
  usuarios,
  usuarioActivoId,
  historial,
  alVolver,
  alElegirUsuario,
  alCrearUsuario,
  alEliminarUsuario,
  alBorrarHistorialUsuario,
}) {
  const [nombreNuevo, setNombreNuevo] = useState('');

  const usuarioActivo = usuarios.find((u) => u.id === usuarioActivoId) || usuarios[0];
  const historialActivo = historial
    .filter((h) => h.playerId === usuarioActivo.id)
    .slice(0, 20);

  const manejarCrear = (e) => {
    e.preventDefault();
    const limpio = nombreNuevo.trim();
    if (!limpio) return;
    alCrearUsuario(limpio);
    setNombreNuevo('');
  };

  return (
    <main className="max-w-6xl mx-auto px-6 py-10 space-y-8">
      <div>
        <button
          type="button"
          onClick={alVolver}
          className="inline-flex items-center gap-2 text-sm font-medium text-stone-600 hover:text-stone-900 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Volver al menú principal</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Lista de personas y su nivel personal en cada categoría */}
        <section className="lg:col-span-5 paper-board border border-stone-200 rounded-2xl p-6 space-y-6">
          <div className="space-y-1">
            <h1 className="text-2xl font-bold text-stone-900">Usuarios</h1>
            <p className="text-sm text-stone-600">
              Cambia de persona o crea un perfil nuevo. Cada usuario guarda sus propios ajustes y su
              nivel personal en cada categoría.
            </p>
          </div>

          <form onSubmit={manejarCrear} className="flex gap-2">
            <input
              type="text"
              value={nombreNuevo}
              onChange={(e) => setNombreNuevo(e.target.value)}
              placeholder="Nombre de la persona..."
              maxLength={28}
              className="flex-1 min-w-0 px-3 py-2 text-sm rounded-lg border border-stone-300 bg-white text-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-600"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-stone-900 text-white text-xs font-semibold hover:bg-amber-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              <span>Añadir</span>
            </button>
          </form>

          <div className="space-y-3">
            {usuarios.map((usuario) => {
              const esActivo = usuario.id === usuarioActivo.id;

              return (
                <div
                  key={usuario.id}
                  className={`rounded-xl border p-4 transition-colors ${
                    esActivo
                      ? 'bg-amber-50 border-amber-500'
                      : 'bg-white border-stone-200 hover:border-stone-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => alElegirUsuario(usuario.id)}
                      className="flex-1 text-left min-w-0 cursor-pointer"
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-stone-900 truncate">
                          {usuario.name}
                        </span>
                        {esActivo && <Check className="w-4 h-4 text-amber-700 shrink-0" />}
                      </div>
                    </button>

                    {usuarios.length > 1 && (
                      <button
                        type="button"
                        onClick={() => alEliminarUsuario(usuario.id)}
                        aria-label={`Eliminar usuario ${usuario.name}`}
                        className="p-1.5 rounded-lg text-stone-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  {/* Nivel personal en cada categoría */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-3 mt-3 border-t border-stone-200/80 tabular-nums">
                    {CATEGORIAS.map((cat) => {
                      const nivel = obtenerNivelUsuarioCategoria(historial, usuario.id, cat.id);
                      return (
                        <div key={cat.id} className="text-xs">
                          <div className="text-stone-500 truncate">{cat.titulo}</div>
                          <div className="font-mono-tabular font-bold text-stone-900">
                            {nivel.mejor !== null ? `${nivel.mejor}%` : '—'}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Detalle del usuario seleccionado */}
        <section className="lg:col-span-7 paper-board border border-stone-200 rounded-2xl p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 pb-4">
            <div>
              <h2 className="font-display text-xl font-bold text-stone-900">
                Nivel e historial de {usuarioActivo.name}
              </h2>
              <p className="text-xs text-stone-500">Últimas 20 pruebas registradas</p>
            </div>
            {historialActivo.length > 0 && (
              <button
                type="button"
                onClick={() => alBorrarHistorialUsuario(usuarioActivo.id)}
                className="px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 rounded-lg border border-red-200 transition-colors cursor-pointer"
              >
                Borrar historial
              </button>
            )}
          </div>

          {/* Resumen de niveles por categoría */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 tabular-nums">
            {CATEGORIAS.map((cat) => {
              const nivel = obtenerNivelUsuarioCategoria(historial, usuarioActivo.id, cat.id);
              return (
                <div
                  key={cat.id}
                  className="bg-white border border-stone-200 rounded-xl p-4 space-y-1"
                >
                  <div className="text-xs font-semibold text-amber-800">{cat.titulo}</div>
                  <div className="font-mono-tabular text-2xl font-extrabold text-stone-900">
                    {nivel.mejor !== null ? `${nivel.mejor}%` : 'Sin datos'}
                  </div>
                  <div className="text-xs text-stone-500">
                    Último: {nivel.ultimo !== null ? `${nivel.ultimo}%` : '—'} · {nivel.total}{' '}
                    pruebas
                  </div>
                </div>
              );
            })}
          </div>

          {historialActivo.length === 0 ? (
            <div className="py-10 text-center text-sm text-stone-500">
              Este usuario todavía no ha completado ninguna prueba.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-stone-200 text-xs text-stone-500">
                    <th className="py-2 pr-3 font-medium">Categoría</th>
                    <th className="py-2 pr-3 font-medium">Modalidad</th>
                    <th className="py-2 pr-3 font-medium">Detalle</th>
                    <th className="py-2 text-right font-medium">Nivel</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-200/70 tabular-nums">
                  {historialActivo.map((fila) => {
                    const cat = obtenerCategoria(fila.appId);
                    const detalle =
                      fila.appId === 'busqueda'
                        ? `${fila.metrics.rango}×${fila.metrics.rango} · ${fila.metrics.segundos ?? 0}s · ${fila.metrics.fallos} err.`
                        : fila.appId === 'flash' || fila.appId === 'flash_traidor'
                        ? `${fila.metrics.aciertos ?? 0}/${fila.metrics.totalMuestras} aciertos · ${fila.metrics.tamanofijacion ?? '?'} díg. · ${fila.metrics.tiempoExposicion ?? '?'}ms`
                        : `${fila.metrics.aciertos ?? 0}/${fila.metrics.totalMuestras} aciertos · ${fila.metrics.fallos} fallos`;

                    return (
                      <tr key={fila.id}>
                        <td className="py-2.5 pr-3 font-medium text-stone-900">{cat.titulo}</td>
                        <td className="py-2.5 pr-3 text-stone-600 capitalize">
                          {fila.mode === 'competicion'
                            ? `Competición (${fila.competitionTier || ''})`
                            : 'Entrenamiento'}
                        </td>
                        <td className="py-2.5 pr-3 text-stone-500 text-xs">{detalle}</td>
                        <td className="py-2.5 text-right font-mono-tabular font-bold text-stone-900">
                          {fila.scorePercent}%
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
