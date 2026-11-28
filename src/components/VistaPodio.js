import { CATEGORIAS, obtenerCategoria } from '../apps/registro.js';
import { h } from '../utils/dom.js';
import { icono } from '../utils/iconos.js';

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

  return h(
    'main',
    { className: 'container-xl' },
    h(
      'section',
      { className: 'paper-board card-panel-lg stack-md' },
      h(
        'div',
        { className: 'section-header-sm stack-xs' },
        h(
          'div',
          { className: 'flex-row kicker' },
          icono('Trophy', 16, '#92400e'),
          h('span', null, esOlimpiada ? 'Olimpiada completada' : 'Competición completada'),
        ),
        h('h1', { className: 'title-xl' }, titulo),
      ),
      h(
        'div',
        { className: 'table-wrap' },
        h(
          'table',
          { className: 'data-table' },
          h(
            'thead',
            null,
            h(
              'tr',
              null,
              h('th', null, 'Puesto'),
              h('th', null, 'Jugador'),
              esOlimpiada
                ? CATEGORIAS.map((cat) => h('th', { className: 'text-right' }, cat.titulo))
                : null,
              h('th', { className: 'text-right' }, esOlimpiada ? 'Media Olímpica' : 'Nivel'),
            ),
          ),
          h(
            'tbody',
            { className: 'tabular-nums' },
            clasificacion.map((fila, idx) =>
              h(
                'tr',
                { className: idx === 0 ? 'row-winner' : '' },
                h('td', { className: 'font-mono-tabular', style: { fontWeight: '700' } }, `${idx + 1}º`),
                h('td', { style: { fontWeight: '600' } }, fila.nombre),
                esOlimpiada
                  ? CATEGORIAS.map((cat) =>
                      h(
                        'td',
                        { className: 'text-right font-mono-tabular', style: { color: '#44403c' } },
                        fila.porCategoria[cat.id] !== undefined ? `${fila.porCategoria[cat.id]}%` : '—',
                      ),
                    )
                  : null,
                h(
                  'td',
                  {
                    className: 'text-right font-mono-tabular',
                    style: { fontSize: '1.125rem', fontWeight: '800', color: '#92400e' },
                  },
                  `${fila.media}%`,
                ),
              ),
            ),
          ),
        ),
      ),
      h(
        'div',
        { className: 'grid-3-sm', style: { paddingTop: '0.5rem' } },
        h(
          'button',
          { type: 'button', className: 'btn btn-dark', onClick: alRepetir },
          icono('RotateCcw', 16),
          h('span', null, 'Repetir'),
        ),
        h(
          'button',
          { type: 'button', className: 'btn btn-outline', onClick: alVolverMenu },
          h('span', null, esOlimpiada ? 'Menú de Olimpiada' : 'Menú de Competición'),
        ),
        h(
          'button',
          { type: 'button', className: 'btn btn-outline', onClick: alVolverInicio },
          icono('Home', 16),
          h('span', null, 'Menú principal'),
        ),
      ),
    ),
  );
}
