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

export const CORREO_SUGERENCIAS = 'entrenalector@gmail.com';

export function PiePagina({ vistaActual, alVerLicencia }) {
  const enLicencia = vistaActual === 'LICENCIA';

  const textoCopia = h('span', null, 'Copiar');
  const botonCopiar = h(
    'button',
    {
      type: 'button',
      className: 'footer-copy-btn',
      title: 'Copiar dirección de correo',
      'aria-label': 'Copiar entrenalector@gmail.com',
      onClick: async () => {
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(CORREO_SUGERENCIAS);
          } else {
            const area = document.createElement('textarea');
            area.value = CORREO_SUGERENCIAS;
            area.style.position = 'fixed';
            area.style.opacity = '0';
            document.body.appendChild(area);
            area.select();
            document.execCommand('copy');
            area.remove();
          }
          textoCopia.textContent = '¡Copiado!';
          setTimeout(() => {
            textoCopia.textContent = 'Copiar';
          }, 2000);
        } catch {
          textoCopia.textContent = CORREO_SUGERENCIAS;
        }
      },
    },
    icono('Copy', 13),
    textoCopia,
  );

  return h(
    'footer',
    { className: 'site-footer' },
    h(
      'div',
      { className: 'site-footer-inner' },
      h(
        'div',
        { className: 'footer-group' },
        h(
          'span',
          { className: 'footer-license-badge' },
          icono('Scale', 14, '#92400e'),
          h('strong', null, 'GNU AGPLv3'),
        ),
        h(
          'span',
          { className: 'text-xs-muted' },
          'EntrenaLector.es · Software libre bajo licencia Affero GPL v3.',
        ),
        h(
          'button',
          {
            type: 'button',
            className: `footer-link-btn${enLicencia ? ' is-active' : ''}`,
            onClick: alVerLicencia,
          },
          'Ver licencia y código fuente',
        ),
      ),
      h(
        'div',
        { className: 'footer-group' },
        h(
          'span',
          { className: 'footer-contact-label' },
          icono('Mail', 14, '#b45309'),
          h('span', null, 'Ideas y sugerencias:'),
        ),
        h(
          'a',
          {
            href: `mailto:${CORREO_SUGERENCIAS}?subject=${encodeURIComponent('Idea / sugerencia para EntrenaLector.es')}`,
            className: 'footer-email-link',
          },
          CORREO_SUGERENCIAS,
        ),
        botonCopiar,
      ),
    ),
  );
}
