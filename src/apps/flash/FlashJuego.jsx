import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowLeft, CheckCircle2, Play, Send, XCircle } from 'lucide-react';
import { generarCifraFlash } from '../../utils/duras.js';
import { sonarAcierto, sonarFallo, sonarTerminado } from '../../utils/sonido.js';

export function FlashJuego({
  config,
  modo,
  nivelOlimpiada,
  esTraidor = false,
  alSalir,
  alTerminar,
}) {
  const totalEnsayos = config.fijacionesportest;

  const [fase, setFase] = useState('ESPERANDO_INICIO');
  const [ensayoActual, setEnsayoActual] = useState(0);
  const [objetivo, setObjetivo] = useState('');
  const [respuesta, setRespuesta] = useState('');
  const [ultimoFeedback, setUltimoFeedback] = useState(null);
  const [posPx, setPosPx] = useState({ left: 24, top: 24 });

  const aciertosRef = useRef(0);
  const fallosRef = useRef(0);
  const timerRef = useRef(null);
  const inputRef = useRef(null);
  const boardRef = useRef(null);
  const muestraRef = useRef(null);
  const posRelRef = useRef({ rx: 0.5, ry: 0.5 });

  const limpiarTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => limpiarTimer();
  }, [limpiarTimer]);

  const lanzarEnsayo = useCallback(
    (numeroSiguiente) => {
      limpiarTimer();
      const nuevaCifra = generarCifraFlash(config.tamanofijacion);
      posRelRef.current = { rx: Math.random(), ry: Math.random() };
      setEnsayoActual(numeroSiguiente);
      setObjetivo(nuevaCifra);
      setRespuesta('');
      setUltimoFeedback(null);
      setFase('PREPARANDO');

      timerRef.current = window.setTimeout(() => {
        setFase('EXPONIENDO');
        timerRef.current = window.setTimeout(() => {
          setFase('RESPONDIENDO');
        }, Math.max(30, config.tiempoExposicion));
      }, 550);
    },
    [config.tamanofijacion, config.tiempoExposicion, limpiarTimer],
  );

  // Calcula la posición exacta dentro de la pizarra antes de pintar para que la cifra se vea siempre completa
  useLayoutEffect(() => {
    if (!esTraidor || fase !== 'EXPONIENDO') return;
    const board = boardRef.current;
    const muestra = muestraRef.current;
    if (!board || !muestra) return;

    const margen = 20;
    const anchoLibre = Math.max(0, board.clientWidth - margen * 2 - muestra.offsetWidth);
    const altoLibre = Math.max(0, board.clientHeight - margen * 2 - muestra.offsetHeight);

    setPosPx({
      left: Math.round(margen + posRelRef.current.rx * anchoLibre),
      top: Math.round(margen + posRelRef.current.ry * altoLibre),
    });
  }, [esTraidor, fase, objetivo, config.tamanoFuente]);

  const comenzar = useCallback(() => {
    if (fase !== 'ESPERANDO_INICIO') return;
    aciertosRef.current = 0;
    fallosRef.current = 0;
    lanzarEnsayo(1);
  }, [fase, lanzarEnsayo]);

  // Permite iniciar con cualquier tecla en PC cuando está en espera
  useEffect(() => {
    if (fase !== 'ESPERANDO_INICIO') return;
    const ignoradas = new Set(['Tab', 'Escape', 'Shift', 'Control', 'Alt', 'Meta', 'CapsLock']);

    const alPulsarTecla = (e) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      if (ignoradas.has(e.key)) return;
      if (
        e.target instanceof HTMLElement &&
        e.target.closest('button[data-salir="true"]') &&
        (e.key === 'Enter' || e.key === ' ')
      ) {
        return;
      }
      if (e.key === ' ' || e.key === 'Enter') e.preventDefault();
      comenzar();
    };

    window.addEventListener('keydown', alPulsarTecla);
    return () => window.removeEventListener('keydown', alPulsarTecla);
  }, [fase, comenzar]);

  // Enfoca automáticamente el campo numérico al terminar el destello
  useEffect(() => {
    if (fase === 'RESPONDIENDO' && inputRef.current) {
      inputRef.current.focus();
    }
  }, [fase]);

  const comprobarRespuesta = (e) => {
    e.preventDefault();
    if (fase !== 'RESPONDIENDO') return;

    const limpia = respuesta.trim();
    const acierto = limpia === objetivo;

    if (acierto) {
      sonarAcierto();
      aciertosRef.current += 1;
    } else {
      sonarFallo();
      fallosRef.current += 1;
    }

    setUltimoFeedback({
      acierto,
      esperada: objetivo,
      escrita: limpia,
    });
    setFase('FEEDBACK');

    limpiarTimer();
    timerRef.current = window.setTimeout(() => {
      if (ensayoActual >= totalEnsayos) {
        sonarTerminado();
        const porcentaje = Math.trunc((100 * aciertosRef.current) / Math.max(1, totalEnsayos));
        alTerminar(porcentaje, {
          totalMuestras: totalEnsayos,
          aciertos: aciertosRef.current,
          fallos: fallosRef.current,
          tamanofijacion: config.tamanofijacion,
          tiempoExposicion: config.tiempoExposicion,
        });
      } else {
        lanzarEnsayo(ensayoActual + 1);
      }
    }, 800);
  };

  const titulo = esTraidor ? 'Flash Traidor' : 'Flash';

  return (
    <main className="max-w-5xl mx-auto px-6 py-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 pb-4">
        <div className="flex items-center gap-4">
          <button
            type="button"
            data-salir="true"
            onClick={() => {
              limpiarTimer();
              alSalir();
            }}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 hover:text-stone-900 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Salir</span>
          </button>
          <span className="text-sm font-semibold text-stone-900">
            {titulo} · {config.tamanofijacion} dígitos · {config.tiempoExposicion} ms
            {modo === 'competicion' && nivelOlimpiada ? ` · ${nivelOlimpiada}` : ''}
          </span>
        </div>

        <div className="flex items-center gap-5 font-mono-tabular text-sm">
          <div>
            <span className="text-stone-500">Cifra: </span>
            <span className="font-bold text-stone-900">
              {ensayoActual}/{totalEnsayos}
            </span>
          </div>
        </div>
      </div>

      <section
        ref={boardRef}
        onClick={fase === 'ESPERANDO_INICIO' ? comenzar : undefined}
        className={`relative paper-board border rounded-2xl p-6 min-h-[420px] flex flex-col items-center justify-center gap-6 overflow-hidden select-none transition-colors ${
          fase === 'ESPERANDO_INICIO' ? 'cursor-pointer' : ''
        } ${
          fase === 'FEEDBACK' && ultimoFeedback
            ? ultimoFeedback.acierto
              ? 'border-emerald-500'
              : 'border-red-500'
            : 'border-stone-200'
        }`}
      >
        {fase === 'ESPERANDO_INICIO' && (
          <div className="text-center space-y-3 max-w-md">
            <div className="text-4xl font-light text-stone-400">+</div>
            <p className="text-sm text-stone-600">
              {esTraidor
                ? `Mantén la vista en la cruz central. Verás ${totalEnsayos} cifras de `
                : `Mira al centro. Verás ${totalEnsayos} cifras de `}
              <strong>{config.tamanofijacion} dígitos</strong> durante{' '}
              <strong>{config.tiempoExposicion} ms</strong>
              {esTraidor ? ' en cualquier punto de la pizarra.' : ' cada una.'}
            </p>
          </div>
        )}

        {fase === 'PREPARANDO' && (
          <div className="text-5xl font-light text-amber-700" aria-label="Prepárate">
            +
          </div>
        )}

        {fase === 'EXPONIENDO' &&
          (esTraidor ? (
            <>
              <span
                aria-hidden="true"
                className="text-4xl font-light text-stone-300 select-none pointer-events-none"
              >
                +
              </span>
              <div
                ref={muestraRef}
                className="absolute font-mono-tabular font-bold text-stone-900 leading-none tracking-wider whitespace-nowrap"
                style={{
                  fontSize: `${config.tamanoFuente}px`,
                  left: `${posPx.left}px`,
                  top: `${posPx.top}px`,
                }}
              >
                {objetivo}
              </div>
            </>
          ) : (
            <div
              className="font-mono-tabular font-bold text-stone-900 leading-none tracking-wider text-center whitespace-nowrap"
              style={{ fontSize: `${config.tamanoFuente}px` }}
            >
              {objetivo}
            </div>
          ))}

        {fase === 'RESPONDIENDO' && (
          <form
            onSubmit={comprobarRespuesta}
            className="w-full max-w-sm flex flex-col items-center gap-4"
          >
            <label htmlFor="flash-respuesta" className="text-sm font-medium text-stone-700">
              Escribe la cifra completa ({config.tamanofijacion} dígitos)
            </label>
            <input
              ref={inputRef}
              id="flash-respuesta"
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              autoComplete="off"
              maxLength={config.tamanofijacion}
              value={respuesta}
              onChange={(e) => setRespuesta(e.target.value.replace(/\D/g, ''))}
              placeholder={'•'.repeat(config.tamanofijacion)}
              className="w-full px-4 py-3 text-center font-mono-tabular text-3xl font-bold tracking-widest rounded-xl border border-stone-300 bg-white text-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-600"
            />
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-stone-900 text-white text-sm font-bold hover:bg-amber-700 transition-colors cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>Comprobar</span>
            </button>
          </form>
        )}

        {fase === 'FEEDBACK' && ultimoFeedback && (
          <div className="text-center space-y-2">
            <div
              className={`inline-flex items-center gap-2 text-base font-bold ${
                ultimoFeedback.acierto ? 'text-emerald-700' : 'text-red-700'
              }`}
            >
              {ultimoFeedback.acierto ? (
                <>
                  <CheckCircle2 className="w-5 h-5" />
                  <span>¡Correcto!</span>
                </>
              ) : (
                <>
                  <XCircle className="w-5 h-5" />
                  <span>No coincide</span>
                </>
              )}
            </div>
            <div className="font-mono-tabular text-2xl font-bold text-stone-900 tracking-wider">
              {ultimoFeedback.esperada}
            </div>
            {!ultimoFeedback.acierto && (
              <div className="text-xs font-mono-tabular text-stone-500">
                Escribiste: {ultimoFeedback.escrita || '—'}
              </div>
            )}
          </div>
        )}
      </section>

      {fase === 'ESPERANDO_INICIO' && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-stone-600">
            Pulsa cualquier tecla o el botón para comenzar. Después escribe la cifra y pulsa Enter.
          </p>
          <button
            type="button"
            onClick={comenzar}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-stone-900 text-white text-sm font-bold hover:bg-amber-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Play className="w-4 h-4" />
            <span>Comenzar {esTraidor ? 'flash traidor' : 'flash'}</span>
          </button>
        </div>
      )}
    </main>
  );
}
