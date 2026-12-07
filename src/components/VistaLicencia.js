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

import { h } from '../utils/dom.js';
import { icono } from '../utils/iconos.js';
import { CORREO_SUGERENCIAS } from './PiePagina.js';

export function VistaLicencia({ alVolver }) {
  const preLicencia = h(
    'pre',
    { className: 'license-pre' },
    'Cargando texto íntegro de GNU AGPLv3 desde ./LICENSE...',
  );

  if (typeof fetch === 'function') {
    fetch('./LICENSE')
      .then((res) => {
        if (!res.ok) throw new Error('No disponible');
        return res.text();
      })
      .then((texto) => {
        if (!texto || !texto.includes('GNU AFFERO GENERAL PUBLIC LICENSE')) {
          throw new Error('Formato inesperado');
        }
        preLicencia.textContent = texto;
      })
      .catch(() => {
        preLicencia.textContent =
          'GNU AFFERO GENERAL PUBLIC LICENSE — Version 3, 19 November 2007\n\n' +
          'Consulta el archivo LICENSE incluido en la raíz del repositorio o el texto oficial completo en:\n' +
          'https://www.gnu.org/licenses/agpl-3.0.txt';
      });
  }

  const textoBoton = h('span', null, 'Copiar correo');
  const botonCopiar = h(
    'button',
    {
      type: 'button',
      className: 'btn btn-outline btn-sm',
      onClick: async () => {
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(CORREO_SUGERENCIAS);
            textoBoton.textContent = '¡Copiado!';
            setTimeout(() => {
              textoBoton.textContent = 'Copiar correo';
            }, 2000);
          }
        } catch {
          // Sin portapapeles disponible
        }
      },
    },
    icono('Copy', 14),
    textoBoton,
  );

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
        h('span', null, 'Volver'),
      ),
    ),
    h(
      'header',
      { className: 'section-header stack-xs' },
      h('p', { className: 'kicker' }, 'Licencia libre · Código abierto'),
      h('h1', { className: 'title-xl' }, 'Licencia GNU AGPLv3'),
      h(
        'p',
        { className: 'text-body' },
        'EntrenaLector.es se distribuye como software libre bajo la Licencia Pública General de Affero de GNU (GNU Affero General Public License v3.0, SPDX: AGPL-3.0-or-later).',
      ),
    ),
    h(
      'section',
      { className: 'grid-2', style: { gap: '1.25rem' } },
      h(
        'div',
        { className: 'paper-board card-panel stack-sm' },
        h(
          'div',
          { className: 'flex-row' },
          h('div', { className: 'icon-badge amber' }, icono('Scale', 18)),
          h('h2', { className: 'title-md' }, '¿Qué garantiza AGPLv3?'),
        ),
        h(
          'ul',
          { className: 'license-list text-sm-muted' },
          h('li', null, 'Libertad para usar la aplicación para cualquier propósito.'),
          h('li', null, 'Libertad para estudiar su código fuente y adaptarlo a tus necesidades.'),
          h('li', null, 'Libertad para redistribuir copias y compartir tus mejoras.'),
          h(
            'li',
            null,
            'Copyleft de red: cualquier versión modificada accesible a través de internet debe ofrecer su código fuente bajo la misma licencia AGPLv3.',
          ),
        ),
      ),
      h(
        'div',
        { className: 'paper-board card-panel stack-sm', style: { display: 'flex', flexDirection: 'column', justifyContent: 'space-between' } },
        h(
          'div',
          { className: 'stack-sm' },
          h(
            'div',
            { className: 'flex-row' },
            h('div', { className: 'icon-badge amber' }, icono('Mail', 18)),
            h('h2', { className: 'title-md' }, 'Ideas y sugerencias'),
          ),
          h(
            'p',
            { className: 'text-sm-muted' },
            '¿Se te ocurre un nuevo ejercicio visual, una mejora de accesibilidad o quieres proponer cambios? Escríbenos directamente.',
          ),
        ),
        h(
          'div',
          { className: 'flex-between', style: { paddingTop: '0.5rem', borderTop: '1px solid var(--border-stone)' } },
          h(
            'a',
            {
              href: `mailto:${CORREO_SUGERENCIAS}?subject=${encodeURIComponent('Idea / sugerencia para EntrenaLector.es')}`,
              className: 'footer-email-link',
              style: { fontSize: '0.95rem' },
            },
            CORREO_SUGERENCIAS,
          ),
          botonCopiar,
        ),
      ),
    ),
    h(
      'section',
      { className: 'card-white stack-sm' },
      h(
        'div',
        { className: 'flex-between' },
        h('h2', { className: 'title-md' }, 'Texto completo de la licencia (GNU AGPLv3)'),
        h(
          'a',
          {
            href: 'https://www.gnu.org/licenses/agpl-3.0.html',
            target: '_blank',
            rel: 'noopener noreferrer',
            className: 'footer-email-link',
          },
          'gnu.org/licenses/agpl-3.0.html',
        ),
      ),
      preLicencia,
    ),
  );
}
