import { ArrowRight, Layers, Trophy, UserCheck, Users } from 'lucide-react';
import { CATEGORIAS } from '../apps/registro.js';
import { obtenerNivelUsuarioCategoria } from '../utils/almacenamiento.js';

export function MenuPrincipal({
  usuarios,
  usuarioActivo,
  historial,
  alCambiarUsuario,
  alIrCategorias,
  alIrOlimpiada,
  alIrUsuarios,
}) {
  return (
    <main className="max-w-6xl mx-auto px-6 py-10 space-y-10">
      {/* Cabecera con persona activa y selector rápido de cuenta */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-stone-200 pb-8">
        <div className="space-y-3 max-w-2xl">
          <p className="text-xs font-medium text-amber-800 tracking-wide">
            EntrenaLector.es · Gimnasia visual y lectura rápida
          </p>
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-stone-900 text-balance">
            Menú principal
          </h1>
          <p className="text-base text-stone-600 leading-relaxed">
            Elige una categoría para entrenar o competir, participa en la Olimpiada completa o
            cambia de usuario.
          </p>
        </div>

        {/* Selector directo de usuario y su nivel personal en cada categoría */}
        <div className="bg-white border border-stone-200 rounded-2xl p-4 sm:p-5 space-y-3 shrink-0 min-w-[290px] lg:min-w-[390px]">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-medium text-stone-500">
              <UserCheck className="w-4 h-4 text-amber-700" />
              <span>Usuario activo</span>
            </div>
            <select
              aria-label="Cambiar usuario activo"
              value={usuarioActivo.id}
              onChange={(e) => alCambiarUsuario(e.target.value)}
              className="px-2.5 py-1.5 text-sm font-semibold rounded-lg border border-stone-300 bg-[#FAF6EE] text-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-600 cursor-pointer"
            >
              {usuarios.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-stone-200/80 text-center tabular-nums">
            {CATEGORIAS.map((cat) => {
              const nivel = obtenerNivelUsuarioCategoria(historial, usuarioActivo.id, cat.id);
              return (
                <div key={cat.id}>
                  <div className="text-xs text-stone-500 truncate">{cat.titulo}</div>
                  <div className="font-mono-tabular text-sm font-bold text-stone-900">
                    {nivel.mejor !== null ? `${nivel.mejor}%` : '—'}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Las 3 opciones del menú principal: Categorías, Olimpiada y Usuarios */}
      <section
        aria-label="Opciones principales"
        className="grid grid-cols-1 md:grid-cols-3 gap-6"
      >
        {/* 1. Categorías */}
        <div className="paper-board border border-stone-200 rounded-2xl p-6 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-amber-800">01. Por modalidad</span>
              <div className="w-10 h-10 rounded-xl bg-stone-100 text-stone-800 flex items-center justify-center">
                <Layers className="w-5 h-5" />
              </div>
            </div>
            <h2 className="text-2xl font-bold text-stone-900">Categorías</h2>
            <p className="text-sm text-stone-600 leading-relaxed">
              Elige entre Búsqueda, Seguimiento, Comparación, Campo Visual, Flash, Flash Traidor,
              Visión periférica o Visión Periférica 2 para entrenar con tus propios controles o
              disputar una competición individual.
            </p>
          </div>

          <button
            type="button"
            onClick={alIrCategorias}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-stone-900 text-white text-sm font-semibold hover:bg-amber-700 transition-colors cursor-pointer"
          >
            <span>Entrar a Categorías</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* 2. Olimpiada */}
        <div className="paper-board border border-stone-200 rounded-2xl p-6 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-amber-800">02. Todas las pruebas</span>
              <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center">
                <Trophy className="w-5 h-5" />
              </div>
            </div>
            <h2 className="text-2xl font-bold text-stone-900">Olimpiada</h2>
            <p className="text-sm text-stone-600 leading-relaxed">
              Surtido completo con una prueba competitiva de cada modalidad (Búsqueda, Seguimiento,
              Comparación, Campo Visual, Flash, Flash Traidor, Visión periférica y Visión Periférica
              2) para uno o varios jugadores.
            </p>
          </div>

          <button
            type="button"
            onClick={alIrOlimpiada}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-amber-700 text-white text-sm font-semibold hover:bg-amber-800 transition-colors cursor-pointer"
          >
            <span>Entrar a Olimpiada</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* 3. Usuarios */}
        <div className="paper-board border border-stone-200 rounded-2xl p-6 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-amber-800">03. Perfiles</span>
              <div className="w-10 h-10 rounded-xl bg-stone-100 text-stone-800 flex items-center justify-center">
                <Users className="w-5 h-5" />
              </div>
            </div>
            <h2 className="text-2xl font-bold text-stone-900">Usuarios</h2>
            <p className="text-sm text-stone-600 leading-relaxed">
              Cambia entre personas o crea nuevas cuentas. Cada usuario conserva sus ajustes y su
              nivel personal en cada categoría.
            </p>
          </div>

          <button
            type="button"
            onClick={alIrUsuarios}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-stone-300 bg-white text-stone-900 text-sm font-semibold hover:bg-stone-100 transition-colors cursor-pointer"
          >
            <span>Gestionar Usuarios</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>
    </main>
  );
}
