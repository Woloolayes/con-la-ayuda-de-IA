import { useState } from 'react';
import { ArrowLeft, Minus, Play, Plus, Trophy, Users } from 'lucide-react';
import { CATEGORIAS, obtenerInfoNivel } from '../apps/registro.js';
import { crearParticipantesIniciales } from './MenuCompeticion.jsx';

export function MenuOlimpiada({
  usuarios,
  usuarioActivo,
  clasificacionOlimpica,
  alVolverInicio,
  alIniciarOlimpiada,
}) {
  const [nivelOlimpico, setNivelOlimpico] = useState(3);
  const [numJugadores, setNumJugadores] = useState(1);
  const [participantes, setParticipantes] = useState(() =>
    crearParticipantesIniciales(1, usuarios, usuarioActivo),
  );

  const cambiarNumJugadores = (valorTexto) => {
    const num = parseInt(valorTexto, 10);
    if (Number.isNaN(num)) return;
    const limitado = Math.min(8, Math.max(1, num));
    setNumJugadores(limitado);

    setParticipantes((prev) => {
      const siguiente = [...prev];
      while (siguiente.length < limitado) {
        const idx = siguiente.length;
        if (usuarios[idx] && !siguiente.some((p) => p.playerId === usuarios[idx].id)) {
          siguiente.push({ playerId: usuarios[idx].id, name: usuarios[idx].name });
        } else {
          siguiente.push({ playerId: null, name: `Jugador ${idx + 1}` });
        }
      }
      return siguiente.slice(0, limitado);
    });
  };

  const seleccionarUsuarioParticipante = (indice, usuarioId) => {
    setParticipantes((prev) =>
      prev.map((p, idx) => {
        if (idx !== indice) return p;
        if (usuarioId === '__personalizado__') {
          return { playerId: null, name: `Jugador ${idx + 1}` };
        }
        const u = usuarios.find((usr) => usr.id === usuarioId);
        return u ? { playerId: u.id, name: u.name } : p;
      }),
    );
  };

  const cambiarNombreParticipante = (indice, nombre) => {
    setParticipantes((prev) =>
      prev.map((p, idx) => (idx === indice ? { ...p, playerId: null, name: nombre } : p)),
    );
  };

  const empezar = () => {
    const limpios = participantes.map((p, idx) => ({
      ...p,
      name: p.name.trim() || `Jugador ${idx + 1}`,
    }));
    alIniciarOlimpiada(nivelOlimpico, limpios);
  };

  return (
    <main className="max-w-5xl mx-auto px-6 py-10 space-y-8">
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <section className="lg:col-span-2 paper-board border border-stone-200 rounded-2xl p-6 space-y-6">
          <div className="space-y-1 border-b border-stone-200 pb-4">
            <div className="flex items-center gap-2 text-amber-800 text-xs font-semibold">
              <Trophy className="w-4 h-4" />
              <span>Olimpiada · EntrenaLector.es</span>
            </div>
            <h1 className="text-2xl font-bold text-stone-900">
              Olimpiada completa (todas las modalidades)
            </h1>
            <p className="text-sm text-stone-600">
              Cada participante competirá en una prueba oficial de Búsqueda, Seguimiento,
              Comparación, Campo Visual, Flash, Flash Traidor, Visión periférica y Visión Periférica
              2 bajo un nivel de dificultad estandarizado.
            </p>
          </div>

          {/* Programa fijo de la Olimpiada */}
          <div className="space-y-2">
            <div className="text-sm font-bold text-stone-900">
              Programa de pruebas · Nivel {nivelOlimpico}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {CATEGORIAS.map((cat, idx) => {
                const info = obtenerInfoNivel(cat.id, nivelOlimpico);
                return (
                  <div
                    key={cat.id}
                    className="p-3.5 rounded-xl bg-white border border-stone-200 space-y-1"
                  >
                    <div className="text-xs font-semibold text-amber-800">
                      0{idx + 1}. {cat.titulo}
                    </div>
                    <div className="text-xs font-medium text-stone-900">{info.titulo}</div>
                    <div className="text-[11px] text-stone-500 font-mono-tabular">
                      {info.resumen}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Nivel de dificultad estandarizado (1..10) */}
          <div className="space-y-3 pt-2 border-t border-stone-200">
            <div className="flex items-center justify-between gap-4">
              <span className="text-sm font-bold text-stone-900">
                Nivel de dificultad de la Olimpiada
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setNivelOlimpico((n) => Math.max(1, n - 1))}
                  disabled={nivelOlimpico <= 1}
                  aria-label="Bajar nivel olímpico"
                  className="p-2 rounded-lg border border-stone-300 bg-white text-stone-800 disabled:opacity-40 hover:bg-stone-100 cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="font-mono-tabular font-bold text-base text-stone-900 w-20 text-center">
                  Nivel {nivelOlimpico}
                </span>
                <button
                  type="button"
                  onClick={() => setNivelOlimpico((n) => Math.min(10, n + 1))}
                  disabled={nivelOlimpico >= 10}
                  aria-label="Subir nivel olímpico"
                  className="p-2 rounded-lg border border-stone-300 bg-white text-stone-800 disabled:opacity-40 hover:bg-stone-100 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5">
              {Array.from({ length: 10 }, (_, idx) => idx + 1).map((num) => {
                const activo = num === nivelOlimpico;
                return (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setNivelOlimpico(num)}
                    className={`py-2 rounded-lg font-mono-tabular text-xs font-bold border transition-colors cursor-pointer ${
                      activo
                        ? 'bg-stone-900 text-white border-stone-900'
                        : 'bg-white text-stone-700 border-stone-200 hover:border-amber-500'
                    }`}
                  >
                    {num}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Número de jugadores editable (por defecto 1) */}
          <div className="space-y-4 pt-4 border-t border-stone-200">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-amber-700" />
                <label htmlFor="olim-jugadores" className="text-sm font-bold text-stone-900">
                  Número de jugadores
                </label>
              </div>
              <input
                id="olim-jugadores"
                type="number"
                min={1}
                max={8}
                step={1}
                value={numJugadores}
                onChange={(e) => cambiarNumJugadores(e.target.value)}
                className="w-24 px-3 py-2 text-right font-mono-tabular text-sm font-bold rounded-lg border border-stone-300 bg-white text-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-600"
              />
            </div>

            <div className="space-y-2.5">
              {participantes.map((part, idx) => (
                <div
                  key={idx}
                  className="flex flex-col sm:flex-row sm:items-center gap-2 p-3 rounded-xl bg-white border border-stone-200"
                >
                  <span className="text-xs font-semibold text-stone-500 w-24 shrink-0">
                    Jugador {idx + 1}
                  </span>
                  <select
                    aria-label={`Elegir usuario para Jugador ${idx + 1}`}
                    value={part.playerId || '__personalizado__'}
                    onChange={(e) => seleccionarUsuarioParticipante(idx, e.target.value)}
                    className="px-2.5 py-1.5 text-sm rounded-lg border border-stone-300 bg-[#FAF6EE] text-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-600"
                  >
                    {usuarios.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name}
                      </option>
                    ))}
                    <option value="__personalizado__">Invitado (nombre libre)</option>
                  </select>
                  {!part.playerId && (
                    <input
                      type="text"
                      value={part.name}
                      maxLength={24}
                      onChange={(e) => cambiarNombreParticipante(idx, e.target.value)}
                      placeholder={`Nombre Jugador ${idx + 1}`}
                      className="flex-1 px-2.5 py-1.5 text-sm rounded-lg border border-stone-300 bg-white text-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-600"
                    />
                  )}
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={empezar}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-amber-700 text-white text-sm font-bold hover:bg-amber-800 transition-colors cursor-pointer"
          >
            <Play className="w-4 h-4" />
            <span>
              Iniciar Olimpiada ({numJugadores} {numJugadores === 1 ? 'jugador' : 'jugadores'} ·{' '}
              {CATEGORIAS.length} pruebas)
            </span>
          </button>
        </section>

        {/* Medallero histórico de Olimpiadas */}
        <aside className="paper-board border border-stone-200 rounded-2xl p-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-stone-900">
            Medallero histórico
          </h2>
          {clasificacionOlimpica.length === 0 ? (
            <p className="text-sm text-stone-500">
              Todavía no se ha completado ninguna Olimpiada. Completa las {CATEGORIAS.length}{' '}
              modalidades para registrar tu marca olímpica.
            </p>
          ) : (
            <div className="divide-y divide-stone-200">
              {clasificacionOlimpica.map((item, idx) => (
                <div
                  key={item.id}
                  className="py-2.5 flex items-center justify-between gap-3 text-sm"
                >
                  <div className="min-w-0">
                    <div className="font-medium text-stone-900 truncate">
                      {idx + 1}. {item.playerName}
                    </div>
                    <div className="text-xs text-stone-500">Nivel {item.nivel}</div>
                  </div>
                  <div className="font-mono-tabular font-bold text-amber-800 shrink-0">
                    {item.media}%
                  </div>
                </div>
              ))}
            </div>
          )}
        </aside>
      </div>
    </main>
  );
}
