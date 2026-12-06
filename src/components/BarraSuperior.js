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

export function BarraSuperior({
  vistaActual,
  silenciado,
  alAlternarSilencio,
  alIrInicio,
  alIrCategorias,
  alIrOlimpiada,
  alIrOtrasHabilidades,
  alIrUsuarios,
}) {
  const enCategorias =
    vistaActual === 'MENU_CATEGORIAS' ||
    vistaActual === 'MENU_CATEGORIA_DETALLE' ||
    vistaActual === 'CONTROLES' ||
    vistaActual === 'ENTRENAMIENTO' ||
    vistaActual === 'MENU_COMPETICION' ||
    vistaActual === 'COMPETICION_TURNO' ||
    vistaActual === 'COMPETICION_JUEGO' ||
    vistaActual === 'COMPETICION_PODIO';

  const enOlimpiada =
    vistaActual === 'MENU_OLIMPIADA' ||
    vistaActual === 'OLIMPIADA_TURNO' ||
    vistaActual === 'OLIMPIADA_JUEGO' ||
    vistaActual === 'OLIMPIADA_PODIO';

  const enOtrasHabilidades =
    vistaActual === 'MENU_OTRAS_HABILIDADES' ||
    vistaActual === 'HABILIDAD_DICTADO_MUSICAL';

  const crearEnlace = (texto, activo, onClick) =>
    h(
      'button',
      {
        type: 'button',
        className: `nav-link${activo ? ' is-active' : ''}`,
        onClick,
      },
      texto,
    );

  return h(
    'header',
    { className: 'topbar' },
    h(
      'div',
      { className: 'topbar-inner' },
      h(
        'button',
        { type: 'button', className: 'brand-btn', onClick: alIrInicio },
        'EntrenaLector.es',
      ),
      h(
        'nav',
        { className: 'nav-desktop', 'aria-label': 'Navegación principal' },
        crearEnlace('Inicio', vistaActual === 'MENU_PRINCIPAL', alIrInicio),
        crearEnlace('Categorías', enCategorias, alIrCategorias),
        crearEnlace('Olimpiada', enOlimpiada, alIrOlimpiada),
        crearEnlace('Otras habilidades', enOtrasHabilidades, alIrOtrasHabilidades),
        crearEnlace('Usuarios', vistaActual === 'USUARIOS', alIrUsuarios),
      ),
      h(
        'button',
        {
          type: 'button',
          className: 'btn btn-outline btn-sm',
          'aria-label': silenciado ? 'Activar sonido' : 'Silenciar sonido',
          onClick: alAlternarSilencio,
        },
        icono(silenciado ? 'VolumeX' : 'Volume2', 16, silenciado ? '#78716c' : '#b45309'),
        h('span', null, silenciado ? 'Silenciado' : 'Sonido'),
      ),
    ),
    h(
      'nav',
      { className: 'nav-mobile', 'aria-label': 'Navegación móvil' },
      crearEnlace('Inicio', vistaActual === 'MENU_PRINCIPAL', alIrInicio),
      crearEnlace('Categorías', enCategorias, alIrCategorias),
      crearEnlace('Olimpiada', enOlimpiada, alIrOlimpiada),
      crearEnlace('Otras habilidades', enOtrasHabilidades, alIrOtrasHabilidades),
      crearEnlace('Usuarios', vistaActual === 'USUARIOS', alIrUsuarios),
    ),
  );
}
