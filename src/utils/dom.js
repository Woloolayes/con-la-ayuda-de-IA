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

// Utilidades ligeras para construir DOM en JavaScript puro sin librerías externas.

export function h(tag, attrs = null, ...children) {
  const elem = document.createElement(tag);

  if (attrs) {
    for (const [clave, valor] of Object.entries(attrs)) {
      if (valor === null || valor === undefined || valor === false) continue;
      if (clave === 'className') {
        elem.className = valor;
      } else if (clave === 'style' && typeof valor === 'object') {
        Object.assign(elem.style, valor);
      } else if (clave === 'dataset' && typeof valor === 'object') {
        for (const [dk, dv] of Object.entries(valor)) {
          elem.dataset[dk] = String(dv);
        }
      } else if (clave.startsWith('on') && typeof valor === 'function') {
        elem.addEventListener(clave.slice(2).toLowerCase(), valor);
      } else if (clave === 'checked' || clave === 'disabled' || clave === 'value') {
        elem[clave] = valor;
      } else if (valor === true) {
        elem.setAttribute(clave, '');
      } else {
        elem.setAttribute(clave, String(valor));
      }
    }
  }

  const agregarHijo = (hijo) => {
    if (hijo === null || hijo === undefined || hijo === false || hijo === true) return;
    if (Array.isArray(hijo)) {
      hijo.forEach(agregarHijo);
    } else if (hijo instanceof Node) {
      elem.appendChild(hijo);
    } else {
      elem.appendChild(document.createTextNode(String(hijo)));
    }
  };

  children.forEach(agregarHijo);
  return elem;
}

export function reemplazarContenido(contenedor, ...nodos) {
  contenedor.replaceChildren(...nodos.filter(Boolean));
}
