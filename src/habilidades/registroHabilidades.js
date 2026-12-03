// Registro modular para aplicaciones de mejora personal ajenas a la lectura rápida

export const HABILIDADES = [
  {
    id: 'dictado_musical',
    titulo: 'Dictado Musical',
    subtitulo: 'Oído relativo, entonación y escritura en pentagrama',
    descripcion:
      'Escucha frases melódicas y rítmicas sobre un piano sintetizado, escríbelas en el pentagrama con el teclado musical y comprueba tu precisión nota a nota.',
    etiqueta: 'Entrenamiento auditivo',
    icono: 'Music',
  },
];

export function obtenerHabilidad(habilidadId) {
  return HABILIDADES.find((h) => h.id === habilidadId) || HABILIDADES[0];
}
