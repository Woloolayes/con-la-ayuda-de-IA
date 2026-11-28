import { NIVELES_DIFICULTAD, obtenerCategoria, obtenerInfoNivel } from '../apps/registro.js';
import { h, reemplazarContenido } from '../utils/dom.js';
import { icono } from '../utils/iconos.js';

export function crearParticipantesIniciales(cantidad, usuarios, usuarioActivo) {
  const lista = [];
  for (let i = 0; i < cantidad; i++) {
    if (i === 0) {
      lista.push({ playerId: usuarioActivo.id, name: usuarioActivo.name });
    } else if (usuarios[i]) {
      lista.push({ playerId: usuarios[i].id, name: usuarios[i].name });
    } else {
      lista.push({ playerId: null, name: `Jugador ${i + 1}` });
    }
  }
  return lista;
}

export function MenuCompeticion({
  categoriaId,
  usuarios,
  usuarioActivo,
  historial,
  alVolver,
  alIniciarCompeticion,
}) {
  const categoria = obtenerCategoria(categoriaId);
  const niveles = NIVELES_DIFICULTAD[categoriaId] || [];

  let nivelSeleccionado = 3;
  let numJugadores = 1;
  let participantes = crearParticipantesIniciales(1, usuarios, usuarioActivo);

  const labelNivel = h('span', {
    className: 'font-mono-tabular',
    style: { fontWeight: '700', fontSize: '1rem', width: '5rem', textAlign: 'center' },
  });
  const btnBajar = h(
    'button',
    {
      type: 'button',
      className: 'btn-icon',
      'aria-label': 'Bajar nivel',
      onClick: () => actualizarNivel(Math.max(1, nivelSeleccionado - 1)),
    },
    icono('Minus', 16),
  );
  const btnSubir = h(
    'button',
    {
      type: 'button',
      className: 'btn-icon',
      'aria-label': 'Subir nivel',
      onClick: () => actualizarNivel(Math.min(10, nivelSeleccionado + 1)),
    },
    icono('Plus', 16),
  );
  const gridNiveles = h('div', { className: 'grid-10-levels' });
  const cajaInfoNivel = h('div', { className: 'card-white stack-xs', style: { padding: '0.9rem' } });

  const actualizarNivel = (nuevo) => {
    nivelSeleccionado = nuevo;
    labelNivel.textContent = `Nivel ${nivelSeleccionado}`;
    btnBajar.disabled = nivelSeleccionado <= 1;
    btnSubir.disabled = nivelSeleccionado >= 10;

    reemplazarContenido(
      gridNiveles,
      ...niveles.map((item) =>
        h(
          'button',
          {
            type: 'button',
            className: `level-pill font-mono-tabular${item.nivel === nivelSeleccionado ? ' is-active' : ''}`,
            onClick: () => actualizarNivel(item.nivel),
          },
          String(item.nivel),
        ),
      ),
    );

    const info = obtenerInfoNivel(categoriaId, nivelSeleccionado);
    reemplazarContenido(
      cajaInfoNivel,
      h('div', { style: { fontWeight: '600', fontSize: '0.875rem', color: '#1c1917' } }, info.titulo),
      h('div', { className: 'text-xs-muted font-mono-tabular' }, info.resumen),
    );
  };

  const listaParticipantes = h('div', { className: 'stack-sm' });
  const textoBotonIniciar = h('span', null);

  const renderParticipantes = () => {
    reemplazarContenido(
      listaParticipantes,
      ...participantes.map((part, idx) => {
        const selectEl = h(
          'select',
          {
            className: 'select-control select-cream',
            'aria-label': `Elegir usuario para Jugador ${idx + 1}`,
            onChange: (e) => {
              const val = e.target.value;
              if (val === '__personalizado__') {
                participantes[idx] = { playerId: null, name: `Jugador ${idx + 1}` };
              } else {
                const u = usuarios.find((usr) => usr.id === val);
                if (u) participantes[idx] = { playerId: u.id, name: u.name };
              }
              renderParticipantes();
            },
          },
          [
            ...usuarios.map((u) =>
              h('option', { value: u.id, selected: part.playerId === u.id }, u.name),
            ),
            h(
              'option',
              { value: '__personalizado__', selected: !part.playerId },
              'Invitado (nombre libre)',
            ),
          ],
        );
        selectEl.value = part.playerId || '__personalizado__';

        const inputNombre = !part.playerId
          ? h('input', {
              type: 'text',
              className: 'input-control',
              style: { flex: '1' },
              maxLength: 24,
              value: part.name,
              placeholder: `Nombre Jugador ${idx + 1}`,
              onInput: (e) => {
                participantes[idx] = { ...participantes[idx], playerId: null, name: e.target.value };
              },
            })
          : null;

        return h(
          'div',
          { className: 'participant-row' },
          h(
            'span',
            { className: 'text-xs-muted', style: { fontWeight: '600', width: '6rem', flexShrink: 0 } },
            `Jugador ${idx + 1}`,
          ),
          selectEl,
          inputNombre,
        );
      }),
    );

    textoBotonIniciar.textContent = `Iniciar Competición (${numJugadores} ${
      numJugadores === 1 ? 'jugador' : 'jugadores'
    })`;
  };

  const cambiarNumJugadores = (valorTexto) => {
    const num = parseInt(valorTexto, 10);
    if (Number.isNaN(num)) return;
    const limitado = Math.min(8, Math.max(1, num));
    numJugadores = limitado;

    const siguiente = [...participantes];
    while (siguiente.length < limitado) {
      const idx = siguiente.length;
      if (usuarios[idx] && !siguiente.some((p) => p.playerId === usuarios[idx].id)) {
        siguiente.push({ playerId: usuarios[idx].id, name: usuarios[idx].name });
      } else {
        siguiente.push({ playerId: null, name: `Jugador ${idx + 1}` });
      }
    }
    participantes = siguiente.slice(0, limitado);
    renderParticipantes();
  };

  actualizarNivel(nivelSeleccionado);
  renderParticipantes();

  const clasificacion = historial
    .filter((hItem) => hItem.appId === categoriaId && hItem.mode === 'competicion')
    .sort((a, b) => b.scorePercent - a.scorePercent)
    .slice(0, 8);

  return h(
    'main',
    { className: 'container-lg stack-lg' },
    h(
      'div',
      null,
      h(
        'button',
        { type: 'button', className: 'btn-link-back', onClick: alVolver },
        icono('ArrowLeft', 16),
        h('span', null, `Volver a ${categoria.titulo}`),
      ),
    ),
    h(
      'div',
      { className: 'grid-split-main' },
      h(
        'section',
        { className: 'paper-board card-panel stack-md' },
        h(
          'div',
          { className: 'section-header-sm stack-xs' },
          h(
            'div',
            { className: 'flex-row kicker' },
            icono('Trophy', 16, '#92400e'),
            h('span', null, `Competición · ${categoria.titulo}`),
          ),
          h('h1', { className: 'title-lg' }, 'Configuración de Competición'),
          h(
            'p',
            { className: 'text-sm-muted' },
            'Sin controles manuales: elige un nivel de dificultad estandarizado y el número de jugadores participantes.',
          ),
        ),
        h(
          'div',
          { className: 'stack-sm' },
          h(
            'div',
            { className: 'flex-between' },
            h('span', { style: { fontSize: '0.875rem', fontWeight: '700' } }, 'Nivel de dificultad estandarizado'),
            h('div', { className: 'flex-row' }, btnBajar, labelNivel, btnSubir),
          ),
          gridNiveles,
          cajaInfoNivel,
        ),
        h(
          'div',
          {
            className: 'stack-sm',
            style: { paddingTop: '1rem', borderTop: '1px solid var(--border-stone)' },
          },
          h(
            'div',
            { className: 'flex-between' },
            h(
              'div',
              { className: 'flex-row' },
              icono('Users', 16, '#b45309'),
              h('label', { for: 'comp-jugadores', style: { fontSize: '0.875rem', fontWeight: '700' } }, 'Número de jugadores'),
            ),
            h('input', {
              id: 'comp-jugadores',
              type: 'number',
              min: 1,
              max: 8,
              step: 1,
              value: numJugadores,
              className: 'input-control input-num',
              onInput: (e) => cambiarNumJugadores(e.target.value),
            }),
          ),
          listaParticipantes,
        ),
        h(
          'button',
          {
            type: 'button',
            className: 'btn btn-amber btn-full',
            style: { padding: '0.9rem 1.25rem' },
            onClick: () => {
              const limpios = participantes.map((p, idx) => ({
                ...p,
                name: p.name.trim() || `Jugador ${idx + 1}`,
              }));
              alIniciarCompeticion(nivelSeleccionado, limpios);
            },
          },
          icono('Play', 16),
          textoBotonIniciar,
        ),
      ),
      h(
        'aside',
        { className: 'paper-board card-panel stack-sm' },
        h('h2', { className: 'font-display', style: { fontSize: '1.125rem', fontWeight: '700' } }, `Mejores marcas · ${categoria.titulo}`),
        clasificacion.length === 0
          ? h('p', { className: 'text-sm-muted' }, `Aún no hay marcas registradas en ${categoria.titulo}.`)
          : h(
              'div',
              null,
              clasificacion.map((item, idx) =>
                h(
                  'div',
                  { className: 'result-row', style: { fontSize: '0.875rem' } },
                  h(
                    'div',
                    { style: { minWidth: 0 } },
                    h('div', { style: { fontWeight: '600', color: '#1c1917' } }, `${idx + 1}. ${item.playerName}`),
                    h('div', { className: 'text-xs-muted' }, item.competitionTier || 'Nivel estándar'),
                  ),
                  h('div', { className: 'font-mono-tabular', style: { fontWeight: '700', color: '#92400e' } }, `${item.scorePercent}%`),
                ),
              ),
            ),
      ),
    ),
  );
}
