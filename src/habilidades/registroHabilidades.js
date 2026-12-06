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

// Registro modular para aplicaciones de mejora personal ajenas a la lectura rápida

export const HABILIDADES = [
  {
    id: 'dictado_musical',
    titulo: 'Dictado Musical',
    subtitulo: 'Progresión pedagógica de conservatorio (1 y 2 voces)',
    descripcion:
      'Dictados progresivos en 5 niveles hasta contrapunto a 2 voces en Sol y Fa, con tónica y entonación, fragmentos A–D, ficha de alumno o editor VexFlow y piano Salamander.',
    etiqueta: 'Entrenamiento auditivo',
    icono: 'Music',
  },
];

export function obtenerHabilidad(habilidadId) {
  return HABILIDADES.find((h) => h.id === habilidadId) || HABILIDADES[0];
}
