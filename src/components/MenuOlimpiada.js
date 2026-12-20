/*
 * EntrenaLector.es — Entrenamiento visual y lectura rápida
 * Copyright (C) 2026 EntrenaLector (entrenalector@gmail.com)
 *
 * Este programa es software libre: puedes redistribuirlo y/o modificarlo bajo
 * los términos de la Licencia Pública General de Affero de GNU (AGPLv3)
 * publicada por la Free Software Foundation, ya sea la versión 3 de la
 * Licencia o (a tu elección) cualquier versión posterior.
 *
 * Deberías haber recibido una copia de la Licencia Pública General de Affero
 * de GNU junto con este programa. En caso contrario, consulta
 * <https://www.gnu.org/licenses/agpl-3.0.html>.
 *
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

import { CATEGORIAS, obtenerInfoNivel } from '../apps/registro.js';
import { h, reemplazarContenido } from '../utils/dom.js';
import { icono } from '../utils/iconos.js';
import { crearParticipantesIniciales } from './MenuCompeticion.js';

export function MenuOlimpiada({
  usuarios,
  usuarioActivo,
  clasificacionOlimpica,
  alVolverInicio,
  alIniciarOlimpiada,
}) {
  let nivelOlimpico = 3;
  let numJugadores = 1;
  let participantes = crearParticipantesIniciales(1, usuarios, usuarioActivo);

  const tituloPrograma = h('div', { style: { fontSize: '0.875rem', fontWeight: '700' } });
  const gridPrograma = h('div', { className: 'grid-2-sm' });
  const labelNivel = h('span', {
    className: 'font-mono-tabular',
    style: { fontWeight: '700', fontSize: '1rem', width: '5rem', textAlign: 'center' },
  });
  const btnBajar = h(
    'button',
    {
      type: 'button',
      className: 'btn-icon',
      'aria-label': 'Bajar nivel olímpico',
      onClick: () => actualizarNivel(Math.max(1, nivelOlimpico - 1)),
    },
    icono('Minus', 16),
  );
  const btnSubir = h(
    'button',
    {
      type: 'button',
      className: 'btn-icon',
      'aria-label': 'Subir nivel olímpico',
      onClick: () => actualizarNivel(Math.min(10, nivelOlimpico + 1)),
    },
    icono('Plus', 16),
  );
  const gridNiveles = h('div', { className: 'grid-10-levels' });

  const actualizarNivel = (nuevo) => {
    nivelOlimpico = nuevo;
    tituloPrograma.textContent = `Programa de pruebas · Nivel ${nivelOlimpico}`;
    labelNivel.textContent = `Nivel ${nivelOlimpico}`;
    btnBajar.disabled = nivelOlimpico <= 1;
    btnSubir.disabled = nivelOlimpico >= 10;

    reemplazarContenido(
      gridPrograma,
      ...CATEGORIAS.map((cat, idx) => {
        const info = obtenerInfoNivel(cat.id, nivelOlimpico);
        return h(
          'div',
          { className: 'card-white stack-xs', style: { padding: '0.85rem' } },
          h('div', { className: 'kicker' }, `0${idx + 1}. ${cat.titulo}`),
          h('div', { style: { fontSize: '0.75rem', fontWeight: '600', color: '#1c1917' } }, info.titulo),
          h('div', { style: { fontSize: '0.7rem', color: '#78716c' }, className: 'font-mono-tabular' }, info.resumen),
        );
      }),
    );

    reemplazarContenido(
      gridNiveles,
      ...Array.from({ length: 10 }, (_, idx) => idx + 1).map((num) =>
        h(
          'button',
          {
            type: 'button',
            className: `level-pill font-mono-tabular${num === nivelOlimpico ? ' is-active' : ''}`,
            onClick: () => actualizarNivel(num),
          },
          String(num),
        ),
      ),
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

    textoBotonIniciar.textContent = `Iniciar Olimpiada (${numJugadores} ${
      numJugadores === 1 ? 'jugador' : 'jugadores'
    } · ${CATEGORIAS.length} pruebas)`;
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

  actualizarNivel(nivelOlimpico);
  renderParticipantes();

  return h(
    'main',
    { className: 'container-lg stack-lg' },
    h(
      'div',
      null,
      h(
        'button',
        { type: 'button', className: 'btn-link-back', onClick: alVolverInicio },
        icono('ArrowLeft', 16),
        h('span', null, 'Volver al menú principal'),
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
            h('span', null, 'Olimpiada · EntrenaLector.es'),
          ),
          h('h1', { className: 'title-lg' }, 'Olimpiada completa (todas las modalidades)'),
          h(
            'p',
            { className: 'text-sm-muted' },
            'Cada participante competirá en una prueba oficial de Búsqueda, Seguimiento, Comparación, Comparación Traicionera, Campo Visual, Flash, Flash Traidor, Visión periférica y Visión Periférica 2 bajo un nivel de dificultad estandarizado.',
          ),
        ),
        h('div', { className: 'stack-sm' }, tituloPrograma, gridPrograma),
        h(
          'div',
          {
            className: 'stack-sm',
            style: { paddingTop: '0.75rem', borderTop: '1px solid var(--border-stone)' },
          },
          h(
            'div',
            { className: 'flex-between' },
            h('span', { style: { fontSize: '0.875rem', fontWeight: '700' } }, 'Nivel de dificultad de la Olimpiada'),
            h('div', { className: 'flex-row' }, btnBajar, labelNivel, btnSubir),
          ),
          gridNiveles,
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
              h('label', { for: 'olim-jugadores', style: { fontSize: '0.875rem', fontWeight: '700' } }, 'Número de jugadores'),
            ),
            h('input', {
              id: 'olim-jugadores',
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
              alIniciarOlimpiada(nivelOlimpico, limpios);
            },
          },
          icono('Play', 16),
          textoBotonIniciar,
        ),
      ),
      h(
        'aside',
        { className: 'paper-board card-panel stack-sm' },
        h('h2', { className: 'font-display', style: { fontSize: '1.125rem', fontWeight: '700' } }, 'Medallero histórico'),
        clasificacionOlimpica.length === 0
          ? h(
              'p',
              { className: 'text-sm-muted' },
              `Todavía no se ha completado ninguna Olimpiada. Completa las ${CATEGORIAS.length} modalidades para registrar tu marca olímpica.`,
            )
          : h(
              'div',
              null,
              clasificacionOlimpica.map((item, idx) =>
                h(
                  'div',
                  { className: 'result-row', style: { fontSize: '0.875rem' } },
                  h(
                    'div',
                    { style: { minWidth: 0 } },
                    h('div', { style: { fontWeight: '600', color: '#1c1917' } }, `${idx + 1}. ${item.playerName}`),
                    h('div', { className: 'text-xs-muted' }, `Nivel ${item.nivel}`),
                  ),
                  h('div', { className: 'font-mono-tabular', style: { fontWeight: '700', color: '#92400e' } }, `${item.media}%`),
                ),
              ),
            ),
      ),
    ),
  );
}
