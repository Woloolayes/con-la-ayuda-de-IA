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

import { NIVELES_DIFICULTAD, obtenerCategoria, obtenerInfoNivel } from '../apps/registro.js';
import { obtenerMejorNivelCompeticion } from '../utils/almacenamiento.js';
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
  alCambiarNivelCompeticion,
  alVolver,
  alIniciarCompeticion,
}) {
  const categoria = obtenerCategoria(categoriaId);
  const niveles = NIVELES_DIFICULTAD[categoriaId] || [];

  let nivelSeleccionado = usuarioActivo.competitionLevels?.[categoriaId] ?? 3;
  let numJugadores = 1;
  let participantes = crearParticipantesIniciales(1, usuarios, usuarioActivo);
  let soloNivelActual = true;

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

  const tituloMarcas = h('h2', { className: 'font-display', style: { fontSize: '1.125rem', fontWeight: '700' } });
  const btnFiltroNivel = h('button', {
    type: 'button',
    className: 'btn btn-outline btn-sm',
    onClick: () => {
      soloNivelActual = !soloNivelActual;
      renderMarcas();
    },
  });
  const contenedorMarcas = h('div', null);

  const renderMarcas = () => {
    tituloMarcas.textContent = soloNivelActual
      ? `Mejores marcas · Nivel ${nivelSeleccionado}`
      : `Mejores marcas · ${categoria.titulo}`;
    btnFiltroNivel.textContent = soloNivelActual ? 'Ver todos los niveles' : `Solo Nivel ${nivelSeleccionado}`;

    const etiquetaNivel = `Nivel ${nivelSeleccionado}`;
    const clasificacion = historial
      .filter((hItem) => {
        if (hItem.appId !== categoriaId || hItem.mode !== 'competicion') return false;
        if (!soloNivelActual) return true;
        return hItem.competitionLevel === nivelSeleccionado || hItem.competitionTier === etiquetaNivel;
      })
      .sort((a, b) => b.scorePercent - a.scorePercent)
      .slice(0, 8);

    if (clasificacion.length === 0) {
      reemplazarContenido(
        contenedorMarcas,
        h(
          'p',
          { className: 'text-sm-muted' },
          soloNivelActual
            ? `Aún no hay marcas registradas en Nivel ${nivelSeleccionado} de ${categoria.titulo}.`
            : `Aún no hay marcas registradas en ${categoria.titulo}.`,
        ),
      );
      return;
    }

    reemplazarContenido(
      contenedorMarcas,
      ...clasificacion.map((item, idx) =>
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
    );
  };

  const actualizarNivel = (nuevo, notificar = true) => {
    nivelSeleccionado = nuevo;
    if (notificar && alCambiarNivelCompeticion) {
      alCambiarNivelCompeticion(nuevo);
    }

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
    const mejorComp = obtenerMejorNivelCompeticion(
      historial,
      usuarioActivo.id,
      categoriaId,
      nivelSeleccionado,
    );

    reemplazarContenido(
      cajaInfoNivel,
      h(
        'div',
        { className: 'flex-between', style: { gap: '0.5rem' } },
        h('div', { style: { fontWeight: '600', fontSize: '0.875rem', color: '#1c1917' } }, info.titulo),
        h(
          'span',
          { className: 'text-xs-muted font-mono-tabular', style: { fontWeight: '700', color: '#92400e' } },
          `Tu mejor nivel: ${mejorComp.mejor}%`,
        ),
      ),
      h('div', { className: 'text-xs-muted font-mono-tabular' }, info.resumen),
    );

    renderMarcas();
  };

  const listaParticipantes = h('div', { className: 'stack-sm' });
  const textoBotonIniciar = h('span', null);
  const labelNumJugadores = h('span', {
    className: 'font-mono-tabular',
    style: { fontWeight: '700', fontSize: '1rem', width: '2.5rem', textAlign: 'center' },
  });
  const btnMenosJug = h(
    'button',
    {
      type: 'button',
      className: 'btn-icon',
      'aria-label': 'Quitar un jugador',
      onClick: () => cambiarNumJugadores(numJugadores - 1),
    },
    icono('Minus', 16),
  );
  const btnMasJug = h(
    'button',
    {
      type: 'button',
      className: 'btn-icon',
      'aria-label': 'Añadir un jugador',
      onClick: () => cambiarNumJugadores(numJugadores + 1),
    },
    icono('Plus', 16),
  );
  const btnAnadirJugador = h(
    'button',
    {
      type: 'button',
      className: 'btn btn-outline btn-sm',
      onClick: () => cambiarNumJugadores(numJugadores + 1),
    },
    icono('UserPlus', 14),
    h('span', null, 'Añadir jugador'),
  );

  const eliminarParticipante = (indice) => {
    if (participantes.length <= 1) return;
    participantes = participantes.filter((_, i) => i !== indice);
    numJugadores = participantes.length;
    renderParticipantes();
  };

  const renderParticipantes = () => {
    labelNumJugadores.textContent = String(numJugadores);
    btnMenosJug.disabled = numJugadores <= 1;
    btnMasJug.disabled = numJugadores >= 8;
    btnAnadirJugador.style.display = numJugadores < 8 ? 'inline-flex' : 'none';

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

        const btnQuitar =
          participantes.length > 1
            ? h(
                'button',
                {
                  type: 'button',
                  className: 'btn-icon',
                  style: { marginLeft: 'auto', padding: '0.35rem' },
                  'aria-label': `Quitar Jugador ${idx + 1}`,
                  onClick: () => eliminarParticipante(idx),
                },
                icono('X', 14),
              )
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
          btnQuitar,
        );
      }),
    );

    textoBotonIniciar.textContent =
      numJugadores === 1
        ? 'Iniciar Competición (1 jugador)'
        : `Iniciar Competición (${numJugadores} jugadores · Fase única)`;
  };

  const cambiarNumJugadores = (valor) => {
    const num = typeof valor === 'number' ? valor : parseInt(valor, 10);
    if (Number.isNaN(num)) return;
    const limitado = Math.min(8, Math.max(1, num));
    numJugadores = limitado;

    const siguiente = [...participantes];
    while (siguiente.length < limitado) {
      const idx = siguiente.length;
      const disponible = usuarios.find((u) => !siguiente.some((p) => p.playerId === u.id));
      if (disponible) {
        siguiente.push({ playerId: disponible.id, name: disponible.name });
      } else {
        siguiente.push({ playerId: null, name: `Jugador ${idx + 1}` });
      }
    }
    participantes = siguiente.slice(0, limitado);
    renderParticipantes();
  };

  actualizarNivel(nivelSeleccionado, false);
  renderParticipantes();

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
            'Sin controles manuales: elige el nivel estandarizado y uno o más jugadores. Se disputará como una fase de Olimpiada, por turnos y con podio final.',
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
              h('span', { style: { fontSize: '0.875rem', fontWeight: '700' } }, 'Jugadores participantes'),
            ),
            h('div', { className: 'flex-row' }, btnMenosJug, labelNumJugadores, btnMasJug),
          ),
          listaParticipantes,
          h('div', null, btnAnadirJugador),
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
        h(
          'div',
          { className: 'flex-between', style: { gap: '0.5rem' } },
          tituloMarcas,
          btnFiltroNivel,
        ),
        contenedorMarcas,
      ),
    ),
  );
}
