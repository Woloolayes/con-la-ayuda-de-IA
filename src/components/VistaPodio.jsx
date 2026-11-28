import { Home, RotateCcw, Trophy } from 'lucide-react';
import { CATEGORIAS, obtenerCategoria } from '../apps/registro.js';

export function VistaPodio({
  esOlimpiada,
  categoriaId,
  nivelDificultad,
  resultadosEvento,
  alRepetir,
  alVolverMenu,
  alVolverInicio,
}) {
  const titulo = esOlimpiada
    ? `Clasificación Final · Olimpiada (Nivel ${nivelDificultad})`
    : `Clasificación Final · ${obtenerCategoria(categoriaId).titulo} (Nivel ${nivelDificultad})`;

  // Agrupar resultados por participante (índice)
  const mapaParticipantes = new Map();
  for (const r of resultadosEvento) {
    if (!mapaParticipantes.has(r.indiceJugador)) {
      mapaParticipantes.set(r.indiceJugador, {
        indiceJugador: r.indiceJugador,
        nombre: r.nombreJugador,
        porCategoria: {},
        lista: [],
      });
    }
    const entrada = mapaParticipantes.get(r.indiceJugador);
    entrada.porCategoria[r.categoriaId] = r.scorePercent;
    entrada.lista.push(r.scorePercent);
  }

  const clasificacion = Array.from(mapaParticipantes.values())
    .map((item) => {
      const suma = item.lista.reduce((acc, v) => acc + v, 0);
      const media = item.lista.length > 0 ? Math.trunc(suma / item.lista.length) : 0;
      return { ...item, media };
    })
    .sort((a, b) => b.media - a.media);

  return (
    <main className="max-w-6xl mx-auto px-6 py-10 space-y-8">
      <section className="paper-board border border-stone-200 rounded-2xl p-8 space-y-6">
        <div className="space-y-1 border-b border-stone-200 pb-5">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-amber-800">
            <Trophy className="w-4 h-4" />
            <span>{esOlimpiada ? 'Olimpiada completada' : 'Competición completada'}</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-stone-900">{titulo}</h1>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-stone-200 text-xs text-stone-500">
                <th className="py-2.5 pr-3 font-medium">Puesto</th>
                <th className="py-2.5 pr-3 font-medium">Jugador</th>
                {esOlimpiada &&
                  CATEGORIAS.map((cat) => (
                    <th key={cat.id} className="py-2.5 px-2 text-right font-medium">
                      {cat.titulo}
                    </th>
                  ))}
                <th className="py-2.5 pl-3 text-right font-medium">
                  {esOlimpiada ? 'Media Olímpica' : 'Nivel'}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200/80 tabular-nums">
              {clasificacion.map((fila, idx) => (
                <tr key={fila.indiceJugador} className={idx === 0 ? 'bg-amber-50/70' : ''}>
                  <td className="py-3 pr-3 font-mono-tabular font-bold text-stone-900">
                    {idx + 1}º
                  </td>
                  <td className="py-3 pr-3 font-semibold text-stone-900">{fila.nombre}</td>
                  {esOlimpiada &&
                    CATEGORIAS.map((cat) => (
                      <td
                        key={cat.id}
                        className="py-3 px-2 text-right font-mono-tabular text-stone-700"
                      >
                        {fila.porCategoria[cat.id] !== undefined
                          ? `${fila.porCategoria[cat.id]}%`
                          : '—'}
                      </td>
                    ))}
                  <td className="py-3 pl-3 text-right font-mono-tabular text-lg font-extrabold text-amber-800">
                    {fila.media}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
          <button
            type="button"
            onClick={alRepetir}
            className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-stone-900 text-white text-sm font-semibold hover:bg-amber-700 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Repetir</span>
          </button>

          <button
            type="button"
            onClick={alVolverMenu}
            className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-stone-300 bg-white text-stone-900 text-sm font-semibold hover:bg-stone-50 transition-colors cursor-pointer"
          >
            <span>{esOlimpiada ? 'Menú de Olimpiada' : 'Menú de Competición'}</span>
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
