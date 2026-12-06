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

function memoria(){
	// menu aspecto del area de lectura
	if (localStorage.getItem("toppizarra") != null) {
		toppizarra = parseFloat(localStorage.getItem("toppizarra"));
		leftpizarra = parseFloat(localStorage.getItem("leftpizarra"));

		altopizarra = parseFloat(localStorage.getItem("altopizarra")); 	// en renglones
		anchopizarra = parseFloat(localStorage.getItem("anchopizarra")); 	// en caracteres por renglon

		ancholetra = parseFloat(localStorage.getItem("ancholetra"));
		separletras = parseFloat(localStorage.getItem("separletras"));
		altorenglon = parseFloat(localStorage.getItem("altorenglon"));
	}else{					// valores por defecto al borrar el historial
		toppizarra = 0;
		leftpizarra = 0;

		altopizarra = 7; 	// en renglones
		anchopizarra = 10; 	// en caracteres por renglon

		ancholetra = 60;
		separletras = 55;
		altorenglon = 70;
	}

	// menu velocidad de lectura
	if (localStorage.getItem("fijacionesportest") != null) {	
		fijacionesportest = parseFloat(localStorage.getItem("fijacionesportest"));
		tamanofijacion = parseFloat(localStorage.getItem("tamanofijacion"));
		fijacionesporsegundo = parseFloat(localStorage.getItem("fijacionesporsegundo"));
		proporcionmuestras = parseFloat(localStorage.getItem("proporcionmuestras"));
		intervalorespuesta = parseFloat(localStorage.getItem("intervalorespuesta"));
	}else{					// valores por defecto al borrar el historial
		fijacionesportest = 100;
		tamanofijacion = 4;
		fijacionesporsegundo = 10;
		proporcionmuestras = 17;
		intervalorespuesta = 3;
	}

	totalletras = anchopizarra * altopizarra;
}


function contenidopizarra(){

	totalletras = anchopizarra * altopizarra;

	for (let i=0; i<totalletras; i++){
		if (i>=turno && i<turno+tamanofijacion){
			contenido[i]=muestra[i-turno];
		}else {contenido[i]="-";
		}
	}

	if (int1==1){
	turno+=tamanofijacion;		// movimiento tras pulsar una tecla en práctica o perpetuo en ajustes.
	}

	if (turno>=totalletras){	// Si llega al final de la pizarra, vuelve al principio.
		turno=0;
	}
}


function muestraresultados(){

	// Eliminamos todos los elementos de la pantalla.
	borrapagina();	
	// al párrafo le añadimos un id para poder darle cualidades con CSS
	let p = document.createElement("p");
    p.setAttribute("id", "resultados");								
    p.innerHTML = 	"TOTAL MUESTRAS = " + (aciertos + pasadas) + 
    				"<br> <br> ACIERTOS = " + aciertos + 
    				"<br> <br> SE TE HAN PASADO = " + pasadas +
    				"<br> <br> HAS PULSADO CUANDO NO TOCABA = " + fallos +    				
    				"<br> <br> TU NIVEL HA SIDO DEL " + Math.trunc(100* (aciertos - fallos) / (aciertos + pasadas)) + "%";
    document.body.appendChild(p);

    a4.play();
    contadoracero() // aciertos y fallos = 0
}


function contadoracero(){
	aciertos = 0;
	pasadas = 0;
	fallos = 0;
	multaen = [];
}


function borrapizarra(){
	// elimina lo anteriormente escrito
    let elements = document.getElementsByClassName("tiza");
    while(elements.length > 0){
        elements[0].parentNode.removeChild(elements[0]);
    }
}

////////// ELIMINA TODOS LOS ELEMENTOS DE LA PAGINA //////////////////////////
function borrapagina(){
    let elbody = document.body;
    if (elbody.hasChildNodes()) {
  elbody.removeChild(elbody.childNodes[0]);
  borrapagina();
	}    
}
//////////////////////////////////////////////////////////////////////////////////////////////////////



function cargaraudios(){
	//Carga los audios.
	//a1 = document.createElement("audio");
	a1.setAttribute ("id","acierto");
	a1.setAttribute ("src","audios/acierto.mp3");

	//a2 = document.createElement("audio");
	a2.setAttribute ("id","fallo");
	a2.setAttribute ("src","audios/fallo.mp3");

	//a3 = document.createElement("audio");
	a3.setAttribute ("id","sepaso");
	a3.setAttribute ("src","audios/sepaso.mp3");

	//a4 = document.createElement("audio");
	a4.setAttribute ("id","terminado");
	a4.setAttribute ("src","audios/terminado.mp3");
}






