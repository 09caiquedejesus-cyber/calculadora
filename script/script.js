const botoes = document.querySelectorAll(".btn");
const visor = document.querySelector(".visor");

const operadores = ["-", "+", "X", "/"];
let reiniciarVisor = false;

// insere numeros no visor

function inserirNumeros(num) {
  if (
    visor.textContent === "0" ||
    visor.textContent === "Erro" ||
    reiniciarVisor
  ) {
    visor.textContent = num;
    reiniciarVisor = false;
  } else {
    visor.textContent += num;
  }
}

// Insere operadores (+,-,X,/)

function inserirOperadores(op) {
  if (visor.textContent === "Erro") {
    visor.textContent = "0";
  }

  reiniciarVisor = false;

  const ultimoCaractere = visor.textContent.slice(-1);

  //SE o último caractere já for um operador, substitui pelo novo
  if (operadores.includes(ultimoCaractere)) {
    visor.textContent = visor.textContent.slice(0, -1) + op;
  } else {
    visor.textContent += op;
  }
}

// INsere virgula decimal

function insereVirgula() {
  if (visor.textContent === "Erro" || reiniciarVisor) {
    visor.textContent = "0,";
    reiniciarVisor = false;
    return;
  }
  //Pega número atual sendo digitado após o último operador ou parenteses
  const partes = visor.textContent.split(/[+\-X/()]/);
  const ultimoNumero = partes[partes.length - 1];

  //Permite apenas uma vírgula por número
  if (!ultimoNumero.includes(",")) {
    if (ultimoNumero === "") {
      visor.textContent += "0,";
    } else {
      visor.textContent += ",";
    }
  }
}

// Alterna parenteses

function inserirParenteses() {
  if (
    visor.textContent === "0" ||
    visor.textContent === "Erro" ||
    reiniciarVisor
  ) {
    visor.textContent = "(";
    reiniciarVisor = false;
    return;
  }

  const texto = visor.textContent;
  const ultimoCaractere = texto.slice(-1);

  const abertos = (texto.match(/\(/g) || []).length;
  const fechados = (texto.match(/\)/g) || []).length;

  // Se houver paraenteses abertos e o último item for um número ou ")", fecha o parenteses
  if (
    abertos > fechados &&
    (!isNaN(ultimoCaractere) || ultimoCaractere === ")")
  ) {
    visor.textContent += ")";
  } else if (operadores.includes(ultimoCaractere) || ultimoCaractere === ")") {
    visor.textContent += "(";
  } else if (!isNaN(ultimoCaractere) || ultimoCaractere === ")") {
    // MUltiplicação implícita se vier depois de um número
    visor.textContent += "X(";
  }
}

// Insere porcentagem

function inserirPorcentagem() {
  if (visor.textContent === "Erro") return;

  const ultimoCaractere = visor.textContent.slice(-1);

  if (!isNaN(ultimoCaractere) || ultimoCaractere === ")") {
    visor.textContent += "%";
  }
}

// Apaga o ultimo caractere (Del)

function apagaUltimo() {
  if (
    visor.textContent === "Erro" ||
    reiniciarVisor ||
    visor.textContent.length <= 1
  ) {
    visor.textContent = "0";
    reiniciarVisor = false;
  } else {
    visor.textContent = visor.textContent.slice(0, -1);
  }
}

//LImpa tudo (C)

function LImpaTudo() {
  visor.textContent = "0";
  reiniciarVisor = false;
}

// Calcula o resultado da expressão (=)

function calcular() {
  if (visor.textContent === "Erro") return;

  let expressão = visor.textContent;

  // Fecha parênteses que ficaram abertos antes de calcular
  const abertos = (expressão.match(/\(/g) || []).length;
  const fechados = (expressão.match(/\)/g) || []).length;

  if (abertos > fechados) {
    expressão += ")".repeat(abertos - fechados);
  }

  // Prepara a expressão para cálculo
  let expressãoFormatada = expressão
    .replace(/X/g, "*")
    .replace(/,/g, ".")
    .replace(/%/g, "/100");

  // Validação de segurança
  if (!/^[0-9+\-*/. ()]+$/.test(expressãoFormatada)) {
    visor.textContent = "Erro";
    reiniciarVisor = true;
    return;
  }

  try {
    const resultado = Function(`"use strict"; return(${expressãoFormatada})`)();

    if (!Number.isFinite(resultado)) {
      visor.textContent = "Erro";
    } else {
      // Corrige imprecisões decimais
      const resultadoFormatado =
        Math.round((resultado + Number.EPSILON) * 1e10) / 1e10;

      visor.textContent = resultadoFormatado.toString();
    }
  } catch (e) {
    visor.textContent = "Erro";
  }

  reiniciarVisor = true;
}
