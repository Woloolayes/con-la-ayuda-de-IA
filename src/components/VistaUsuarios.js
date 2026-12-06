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

import { CATEGORIAS, obtenerCategoria } from '../apps/registro.js';
import { obtenerNivelUsuarioCategoria } from '../utils/almacenamiento.js';
import { h } from '../utils/dom.js';
import { icono } from '../utils/iconos.js';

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
  const usuarioActivo = usuarios.find((u) => u.id === usuarioActivoId) || usuarios[0];
  const historialActivo = historial
    .filter((item) => item.playerId === usuarioActivo.id)
    .slice(0, 20);

  const inputNombre = h('input', {
    type: 'text',
    placeholder: 'Nombre de la persona...',
    maxLength: 28,
    className: 'input-control',
    style: { flex: '1', minWidth: 0 },
  });

  const formCrear = h(
    'form',
    {
      style: { display: 'flex', gap: '0.5rem' },
      onSubmit: (e) => {
        e.preventDefault();
        const limpio = inputNombre.value.trim();
        if (!limpio) return;
        alCrearUsuario(limpio);
      },
    },
    inputNombre,
    h(
      'button',
      { type: 'submit', className: 'btn btn-dark btn-sm' },
      icono('UserPlus', 16),
      h('span', null, 'Añadir'),
    ),
  );

  return h(
    'main',
    { className: 'container-xl stack-lg' },
    h(
      'div',
      null,
      h(
        'button',
        { type: 'button', className: 'btn-link-back', onClick: alVolver },
        icono('ArrowLeft', 16),
        h('span', null, 'Volver al menú principal'),
      ),
    ),
    h(
      'div',
      { className: 'grid-split-12' },
      // Columna izquierda: lista de usuarios
      h(
        'section',
        { className: 'col-span-5 paper-board card-panel stack-md' },
        h(
          'div',
          { className: 'stack-xs' },
          h('h1', { className: 'title-lg' }, 'Usuarios'),
          h(
            'p',
            { className: 'text-sm-muted' },
            'Cambia de persona o crea un perfil nuevo. Cada usuario guarda sus propios ajustes y su nivel personal en cada categoría.',
          ),
        ),
        formCrear,
        h(
          'div',
          { className: 'stack-sm' },
          usuarios.map((usuario) => {
            const esActivo = usuario.id === usuarioActivo.id;
            return h(
              'div',
              { className: `user-card stack-sm${esActivo ? ' is-active' : ''}` },
              h(
                'div',
                { className: 'flex-between', style: { flexWrap: 'nowrap' } },
                h(
                  'button',
                  {
                    type: 'button',
                    onClick: () => alElegirUsuario(usuario.id),
                    style: {
                      flex: 1,
                      minWidth: 0,
                      border: 0,
                      background: 'transparent',
                      padding: 0,
                      textAlign: 'left',
                      cursor: 'pointer',
                    },
                  },
                  h(
                    'div',
                    { className: 'flex-row' },
                    h('span', { style: { fontWeight: '700', fontSize: '0.875rem', color: '#1c1917' } }, usuario.name),
                    esActivo ? icono('Check', 16, '#b45309') : null,
                  ),
                ),
                usuarios.length > 1
                  ? h(
                      'button',
                      {
                        type: 'button',
                        'aria-label': `Eliminar usuario ${usuario.name}`,
                        style: {
                          border: 0,
                          background: 'transparent',
                          color: '#a8a29e',
                          cursor: 'pointer',
                          padding: '0.25rem',
                        },
                        onClick: () => alEliminarUsuario(usuario.id),
                      },
                      icono('Trash2', 16),
                    )
                  : null,
              ),
              h(
                'div',
                {
                  className: 'grid-4-compact tabular-nums',
                  style: { paddingTop: '0.6rem', borderTop: '1px solid rgba(231,229,228,0.8)' },
                },
                CATEGORIAS.map((cat) => {
                  const nivel = obtenerNivelUsuarioCategoria(historial, usuario.id, cat.id);
                  return h(
                    'div',
                    { style: { fontSize: '0.75rem' } },
                    h(
                      'div',
                      {
                        className: 'text-xs-muted',
                        style: { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
                      },
                      cat.titulo,
                    ),
                    h(
                      'div',
                      { className: 'font-mono-tabular', style: { fontWeight: '700', color: '#1c1917' } },
                      nivel.mejor !== null ? `${nivel.mejor}%` : '—',
                    ),
                  );
                }),
              ),
            );
          }),
        ),
      ),
      // Columna derecha: historial y resumen del usuario activo
      h(
        'section',
        { className: 'col-span-7 paper-board card-panel stack-md' },
        h(
          'div',
          { className: 'flex-between section-header-sm' },
          h(
            'div',
            null,
            h('h2', { className: 'title-md' }, `Nivel e historial de ${usuarioActivo.name}`),
            h('p', { className: 'text-xs-muted' }, 'Últimas 20 pruebas registradas'),
          ),
          historialActivo.length > 0
            ? h(
                'button',
                {
                  type: 'button',
                  className: 'btn-danger-outline',
                  onClick: () => alBorrarHistorialUsuario(usuarioActivo.id),
                },
                'Borrar historial',
              )
            : null,
        ),
        h(
          'div',
          { className: 'grid-4-compact tabular-nums' },
          CATEGORIAS.map((cat) => {
            const nivel = obtenerNivelUsuarioCategoria(historial, usuarioActivo.id, cat.id);
            return h(
              'div',
              { className: 'card-white stack-xs', style: { padding: '0.85rem' } },
              h('div', { className: 'kicker' }, cat.titulo),
              h(
                'div',
                { className: 'font-mono-tabular', style: { fontSize: '1.35rem', fontWeight: '800' } },
                nivel.mejor !== null ? `${nivel.mejor}%` : 'Sin datos',
              ),
              h(
                'div',
                { className: 'text-xs-muted' },
                `Último: ${nivel.ultimo !== null ? `${nivel.ultimo}%` : '—'} · ${nivel.total} pruebas`,
              ),
            );
          }),
        ),
        historialActivo.length === 0
          ? h(
              'div',
              { className: 'text-center text-sm-muted', style: { padding: '2.5rem 0' } },
              'Este usuario todavía no ha completado ninguna prueba.',
            )
          : h(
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
                    h('th', null, 'Categoría'),
                    h('th', null, 'Modalidad'),
                    h('th', null, 'Detalle'),
                    h('th', { className: 'text-right' }, 'Nivel'),
                  ),
                ),
                h(
                  'tbody',
                  { className: 'tabular-nums' },
                  historialActivo.map((fila) => {
                    const cat = obtenerCategoria(fila.appId);
                    const detalle =
                      fila.appId === 'busqueda'
                        ? `${fila.metrics.rango}×${fila.metrics.rango} · ${fila.metrics.segundos ?? 0}s · ${fila.metrics.fallos} err.`
                        : fila.appId === 'flash' || fila.appId === 'flash_traidor'
                        ? `${fila.metrics.aciertos ?? 0}/${fila.metrics.totalMuestras} aciertos · ${fila.metrics.tamanofijacion ?? '?'} díg. · ${fila.metrics.tiempoExposicion ?? '?'}ms`
                        : `${fila.metrics.aciertos ?? 0}/${fila.metrics.totalMuestras} aciertos · ${fila.metrics.fallos} fallos`;

                    return h(
                      'tr',
                      null,
                      h('td', { style: { fontWeight: '600' } }, cat.titulo),
                      h(
                        'td',
                        { style: { color: '#57534e' } },
                        fila.mode === 'competicion'
                          ? `Competición (${fila.competitionTier || ''})`
                          : 'Entrenamiento',
                      ),
                      h('td', { className: 'text-xs-muted' }, detalle),
                      h(
                        'td',
                        { className: 'text-right font-mono-tabular', style: { fontWeight: '700' } },
                        `${fila.scorePercent}%`,
                      ),
                    );
                  }),
                ),
              ),
            ),
      ),
    ),
  );
}
