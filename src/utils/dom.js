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
