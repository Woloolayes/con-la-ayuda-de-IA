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

import { CATEGORIAS } from '../apps/registro.js';
import { obtenerNivelUsuarioCategoria } from '../utils/almacenamiento.js';
import { h } from '../utils/dom.js';
import { icono } from '../utils/iconos.js';

export function MenuPrincipal({
  usuarios,
  usuarioActivo,
  historial,
  alCambiarUsuario,
  alIrCategorias,
  alIrOlimpiada,
  alIrOtrasHabilidades,
  alIrUsuarios,
}) {
  const selectUsuario = h(
    'select',
    {
      className: 'select-control select-cream',
      'aria-label': 'Cambiar usuario activo',
      value: usuarioActivo.id,
      onChange: (e) => alCambiarUsuario(e.target.value),
    },
    usuarios.map((u) =>
      h('option', { value: u.id, selected: u.id === usuarioActivo.id }, u.name),
    ),
  );
  selectUsuario.value = usuarioActivo.id;

  return h(
    'main',
    { className: 'container-xl stack-xl' },
    h(
      'section',
      { className: 'hero-header' },
      h(
        'div',
        { className: 'stack-sm', style: { maxWidth: '42rem' } },
        h('p', { className: 'kicker' }, 'EntrenaLector.es · Gimnasia visual y lectura rápida'),
        h('h1', { className: 'title-xl' }, 'Menú principal'),
        h(
          'p',
          { className: 'text-body' },
          'Elige una categoría para entrenar o competir, participa en la Olimpiada completa o cambia de usuario.',
        ),
      ),
      h(
        'div',
        { className: 'user-summary-box stack-sm' },
        h(
          'div',
          { className: 'flex-between' },
          h(
            'div',
            { className: 'flex-row text-xs-muted', style: { fontWeight: '500' } },
            icono('UserCheck', 16, '#b45309'),
            h('span', null, 'Usuario activo'),
          ),
          selectUsuario,
        ),
        h(
          'div',
          {
            className: 'grid-4-compact tabular-nums text-center',
            style: { paddingTop: '0.65rem', borderTop: '1px solid rgba(231,229,228,0.8)' },
          },
          CATEGORIAS.map((cat) => {
            const nivel = obtenerNivelUsuarioCategoria(historial, usuarioActivo.id, cat.id);
            return h(
              'div',
              null,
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
                { className: 'font-mono-tabular', style: { fontSize: '0.875rem', fontWeight: '700' } },
                nivel.mejor !== null ? `${nivel.mejor}%` : '—',
              ),
            );
          }),
        ),
      ),
    ),
    h(
      'section',
      { className: 'grid-2', 'aria-label': 'Opciones principales', style: { gap: '1.5rem' } },
      // 1. Categorías
      h(
        'div',
        {
          className: 'paper-board card-panel',
          style: { display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1.5rem' },
        },
        h(
          'div',
          { className: 'stack-sm' },
          h(
            'div',
            { className: 'flex-between' },
            h('span', { className: 'kicker' }, '01. Por modalidad'),
            h('div', { className: 'icon-badge' }, icono('Layers', 20)),
          ),
          h('h2', { className: 'title-lg' }, 'Categorías'),
          h(
            'p',
            { className: 'text-sm-muted' },
            'Elige entre Búsqueda, Seguimiento, Comparación, Comparación Traicionera, Campo Visual, Flash, Flash Traidor, Visión periférica o Visión Periférica 2 para entrenar con tus propios controles o disputar una competición de 1 o más jugadores.',
          ),
        ),
        h(
          'button',
          { type: 'button', className: 'btn btn-dark btn-full', onClick: alIrCategorias },
          h('span', null, 'Entrar a Categorías'),
          icono('ArrowRight', 16),
        ),
      ),
      // 2. Olimpiada
      h(
        'div',
        {
          className: 'paper-board card-panel',
          style: { display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1.5rem' },
        },
        h(
          'div',
          { className: 'stack-sm' },
          h(
            'div',
            { className: 'flex-between' },
            h('span', { className: 'kicker' }, '02. Todas las pruebas'),
            h('div', { className: 'icon-badge amber' }, icono('Trophy', 20)),
          ),
          h('h2', { className: 'title-lg' }, 'Olimpiada'),
          h(
            'p',
            { className: 'text-sm-muted' },
            'Surtido completo con una prueba competitiva de cada modalidad (Búsqueda, Seguimiento, Comparación, Comparación Traicionera, Campo Visual, Flash, Flash Traidor, Visión periférica y Visión Periférica 2) para uno o varios jugadores.',
          ),
        ),
        h(
          'button',
          { type: 'button', className: 'btn btn-amber btn-full', onClick: alIrOlimpiada },
          h('span', null, 'Entrar a Olimpiada'),
          icono('ArrowRight', 16),
        ),
      ),
      // 3. Usuarios
      h(
        'div',
        {
          className: 'paper-board card-panel',
          style: { display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1.5rem' },
        },
        h(
          'div',
          { className: 'stack-sm' },
          h(
            'div',
            { className: 'flex-between' },
            h('span', { className: 'kicker' }, '03. Perfiles'),
            h('div', { className: 'icon-badge' }, icono('Users', 20)),
          ),
          h('h2', { className: 'title-lg' }, 'Usuarios'),
          h(
            'p',
            { className: 'text-sm-muted' },
            'Cambia entre personas o crea nuevas cuentas. Cada usuario conserva sus ajustes y su nivel personal en cada categoría.',
          ),
        ),
        h(
          'button',
          { type: 'button', className: 'btn btn-outline btn-full', onClick: alIrUsuarios },
          h('span', null, 'Gestionar Usuarios'),
          icono('ArrowRight', 16),
        ),
      ),
      // 4. Otras habilidades
      h(
        'div',
        {
          className: 'paper-board card-panel',
          style: { display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1.5rem' },
        },
        h(
          'div',
          { className: 'stack-sm' },
          h(
            'div',
            { className: 'flex-between' },
            h('span', { className: 'kicker' }, '04. Desarrollo personal'),
            h('div', { className: 'icon-badge amber' }, icono('Compass', 20)),
          ),
          h('h2', { className: 'title-lg' }, 'Otras habilidades'),
          h(
            'p',
            { className: 'text-sm-muted' },
            'Aplicaciones prácticas de mejora personal independientes de la lectura rápida: entrena tu oído con el simulador de Dictado Musical y futuras disciplinas.',
          ),
        ),
        h(
          'button',
          { type: 'button', className: 'btn btn-dark btn-full', onClick: alIrOtrasHabilidades },
          h('span', null, 'Entrar a Otras habilidades'),
          icono('ArrowRight', 16),
        ),
      ),
    ),
  );
}
