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

// Registro modular para aplicaciones de mejora personal agrupadas por categorías

export const GRUPOS_HABILIDADES = [
  {
    id: 'musica',
    etiqueta: 'Sección',
    titulo: 'Música',
    subtitulo: 'Entrenamiento auditivo, lectura musical y armonía',
    descripcion: 'Desarrolla el oído relativo, la lectura en pentagrama y la comprensión armónica con ejercicios progresivos.',
    icono: 'Music',
  },
  {
    id: 'memoria_trabajo',
    etiqueta: 'Sección',
    titulo: 'Memoria de trabajo',
    subtitulo: 'Retención activa, manipulación mental y atención alternante',
    descripcion: 'Refuerza la memoria operativa con secuencias inversas, asociaciones visuales, cálculo mental y atención alternante.',
    icono: 'Brain',
  },
  {
    id: 'mecanografia',
    etiqueta: 'Sección',
    titulo: 'Mecanografía táctil',
    subtitulo: 'Velocidad y precisión en la escritura al tacto',
    descripcion: 'Gana soltura, ritmo y precisión al teclear sin mirar mediante niveles guiados progresivamente.',
    icono: 'Keyboard',
  },
];

export const HABILIDADES = [
  // Grupo: Música
  {
    id: 'dictado_musical',
    grupoId: 'musica',
    titulo: 'Dictado Musical',
    subtitulo: 'Progresión pedagógica de conservatorio (1 y 2 voces)',
    descripcion:
      'Dictados progresivos en 7 niveles hasta contrapunto a 2 voces en Sol y Fa, con semicorcheas, tresillos, cinquillos, seisillos, compases ternarios (6/8, 9/8, 12/8), arpegios previos IV–I–V7 y piano Salamander.',
    etiqueta: 'Entrenamiento auditivo',
    icono: 'Music',
  },
  {
    id: 'entrenamiento_armonico',
    grupoId: 'musica',
    titulo: 'Entrenamiento Armónico',
    subtitulo: 'Acordes, progresiones, análisis y modulaciones',
    descripcion:
      'Motor generativo ilimitado en 6 niveles: desde tríadas hasta jazz, extensiones y modulaciones. Reconoce y construye acordes en teclado y analiza progresiones con explicaciones automáticas.',
    etiqueta: 'Armonía y oído',
    icono: 'Layers',
  },

  // Grupo: Memoria de trabajo
  {
    id: 'mt_flash_reves',
    grupoId: 'memoria_trabajo',
    titulo: 'Flash revés',
    subtitulo: 'Retén la cifra y escríbela en orden inverso',
    descripcion:
      'Igual que Flash, pero tras el destello tendrás que anotar la cifra exactamente al revés. Ejercita el bucle fonológico y la manipulación visual.',
    etiqueta: 'Memoria inversa',
    icono: 'Undo2',
  },
  {
    id: 'mt_flash_secuencias_reves',
    grupoId: 'memoria_trabajo',
    titulo: 'Flash secuencias revés',
    subtitulo: 'Cifras una a una y respuesta invertida',
    descripcion:
      'Las cifras aparecen de una en una en flashes independientes. Al finalizar la secuencia, anótalas todas en orden inverso.',
    etiqueta: 'Secuencia inversa',
    icono: 'Zap',
  },
  {
    id: 'mt_flash_operacion',
    grupoId: 'memoria_trabajo',
    titulo: 'Flash y operación',
    subtitulo: 'Memoriza variables (A=2, B=5) y calcula',
    descripcion:
      'Se muestran asignaciones breves una tras otra en flash (A=2, B=5, etc.) y después se pide resolver una operación con ellas.',
    etiqueta: 'Variables en flash',
    icono: 'Calculator',
  },
  {
    id: 'mt_recordar_cifra',
    grupoId: 'memoria_trabajo',
    titulo: 'Recordar cifra',
    subtitulo: 'Retén una cifra mientras encadenas operaciones',
    descripcion:
      'Memoriza una cifra inicial, resuelve varias operaciones intermedias y, al final, encadena el último resultado con la cifra recordada.',
    etiqueta: 'Doble tarea',
    icono: 'Hash',
  },
  {
    id: 'mt_simbolos_colores',
    grupoId: 'memoria_trabajo',
    titulo: 'Símbolos y colores',
    subtitulo: 'Asocia cada cifra a un color en flash y opera',
    descripcion:
      'Cada cifra aparece sobre un color distinto en flash. Después se muestra una operación solo con los colores para que recuerdes y calcules su resultado.',
    etiqueta: 'Asociación visual',
    icono: 'Palette',
  },
  {
    id: 'mt_busqueda_compleja',
    grupoId: 'memoria_trabajo',
    titulo: 'Búsqueda compleja',
    subtitulo: 'Cuadrícula alternando varias categorías ordenadas',
    descripcion:
      'Como Búsqueda, pero intercalando categorías: números, letras, notas musicales, días y meses (1, A, DO, lunes, enero, 2, B, RE…).',
    etiqueta: 'Atención alternante',
    icono: 'Grid3X3',
  },

  // Grupo: Mecanografía táctil
  {
    id: 'teclado_numerico',
    grupoId: 'mecanografia',
    titulo: 'Teclado Numérico',
    subtitulo: 'Escritura numérica rápida al tacto',
    descripcion:
      'Entrenamiento progresivo en 6 niveles desde la fila base (4-5-6) y las tres filas sin decimal hasta decimales y operadores, con guía visual de dedos, modo a ciegas y métricas de velocidad y precisión.',
    etiqueta: 'Mecanografía táctil',
    icono: 'Keyboard',
  },
];

export function obtenerHabilidad(habilidadId) {
  return HABILIDADES.find((h) => h.id === habilidadId) || HABILIDADES[0];
}
