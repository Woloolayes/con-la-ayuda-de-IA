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

import { montarAplicacion } from './App.js';

const raiz = document.getElementById('root');
if (raiz) {
  montarAplicacion(raiz);
}
