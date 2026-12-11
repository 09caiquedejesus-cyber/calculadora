const botoes = document.querySelectorAll(".btn");
const visor = document.querySelector(".visor");

const operadores = ["-", "+", "X", "/"];
let reiniciarVisor = false;

function ehNumero(valor) {
  return /^\d$/.test(valor);
}

// Insere números no visor

function inserirNumeros(num) {
  const ultimoCaractere = visor.textContent.slice(-1);

  if (
    visor.textContent === "0" ||
    visor.textContent === "Erro" ||
    reiniciarVisor
  ) {
    visor.textContent = num;
    reiniciarVisor = false;
  } else if (ultimoCaractere === ")" || ultimoCaractere === "%") {
    visor.textContent += "X" + num;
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
  const penultimoCaractere = visor.textContent.slice(-2, -1);

  // Evita operadores inválidos logo após "(" (permite apenas "-" como sinal negativo)
  if (ultimoCaractere === "(" && op !== "-") return;
  if (penultimoCaractere === "(" && operadores.includes(ultimoCaractere) && op !== "-") {
    return;
  }

  // Se o último caractere já for um operador, substitui pelo novo
  if (operadores.includes(ultimoCaractere)) {
    visor.textContent = visor.textContent.slice(0, -1) + op;
  } else {
    visor.textContent += op;
  }
}

// Insere vírgula decimal

function inserirVirgula() {
  if (visor.textContent === "Erro" || reiniciarVisor) {
    visor.textContent = "0,";
    reiniciarVisor = false;
    return;
  }
  // Pega o número atual sendo digitado após o último operador ou parêntese
  const partes = visor.textContent.split(/[+\-X/()]/);
  const ultimoNumero = partes[partes.length - 1];

  // Permite apenas uma vírgula por número
  if (!ultimoNumero.includes(",")) {
    const ultimoCaractere = visor.textContent.slice(-1);

    if (ultimoCaractere === ")" || ultimoCaractere === "%") {
      visor.textContent += "X0,";
    } else if (ultimoNumero === "") {
      visor.textContent += "0,";
    } else {
      visor.textContent += ",";
    }
  }
}

// Alterna parênteses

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

  // Se houver parênteses abertos e o último item for um número, "%" ou ")", fecha o parêntese
  if (
    abertos > fechados &&
    (ehNumero(ultimoCaractere) ||
      ultimoCaractere === ")" ||
      ultimoCaractere === "%")
  ) {
    visor.textContent += ")";
  } else if (operadores.includes(ultimoCaractere) || ultimoCaractere === "(") {
    visor.textContent += "(";
  } else if (
    ehNumero(ultimoCaractere) ||
    ultimoCaractere === ")" ||
    ultimoCaractere === "%"
  ) {
    // Multiplicação implícita se vier depois de um número, "%" ou ")"
    visor.textContent += "X(";
  }
}

// Insere porcentagem

function inserirPorcentagem() {
  if (visor.textContent === "Erro") return;

  const ultimoCaractere = visor.textContent.slice(-1);

  if (ehNumero(ultimoCaractere) || ultimoCaractere === ")") {
    visor.textContent += "%";
  }
}

// Apaga o último caractere (Del)

function apagarUltimo() {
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

// Limpa tudo (C)

function limparTudo() {
  visor.textContent = "0";
  reiniciarVisor = false;
}

// Calcula o resultado da expressão (=)

function calcular() {
  if (visor.textContent === "Erro") return;

  let expressao = visor.textContent;

  // Fecha parênteses que ficaram abertos antes de calcular
  const abertos = (expressao.match(/\(/g) || []).length;
  const fechados = (expressao.match(/\)/g) || []).length;

  if (abertos > fechados) {
    expressao += ")".repeat(abertos - fechados);
  }

  // Prepara a expressão para cálculo
  let expressaoFormatada = expressao
    .replace(/X/g, "*")
    .replace(/,/g, ".")
    .replace(/%/g, "/100");

  // Validação de segurança
  if (!/^[0-9+\-*/. ()]+$/.test(expressaoFormatada)) {
    visor.textContent = "Erro";
    reiniciarVisor = true;
    return;
  }

  try {
    const resultado = Function(`"use strict"; return(${expressaoFormatada})`)();

    if (!Number.isFinite(resultado)) {
      visor.textContent = "Erro";
    } else {
      // Corrige imprecisões decimais
      const resultadoFormatado =
        Math.round((resultado + Number.EPSILON) * 1e10) / 1e10;

      visor.textContent = (resultadoFormatado === 0 ? 0 : resultadoFormatado)
        .toString()
        .replace(".", ",");
    }
  } catch (e) {
    visor.textContent = "Erro";
  }

  reiniciarVisor = true;
}

// Executa os cliques em todos os botões da calculadora

botoes.forEach((botao) => {
  botao.addEventListener("click", () => {
    const valor = botao.textContent.trim();

    if (ehNumero(valor)) {
      inserirNumeros(valor);
    } else if (operadores.includes(valor)) {
      inserirOperadores(valor);
    } else if (valor === ",") {
      inserirVirgula();
    } else if (valor === "()") {
      inserirParenteses();
    } else if (valor === "%") {
      inserirPorcentagem();
    } else if (valor === "Del") {
      apagarUltimo();
    } else if (valor === "C") {
      limparTudo();
    } else if (valor === "=") {
      calcular();
    }
  });
});

// Suporte para usar pelo teclado físico também

document.addEventListener("keydown", (evento) => {
  if (evento.ctrlKey || evento.metaKey || evento.altKey) return;

  const tecla = evento.key;

  if (ehNumero(tecla)) {
    inserirNumeros(tecla);
  } else if (tecla === "+" || tecla === "-") {
    inserirOperadores(tecla);
  } else if (tecla === "*") {
    inserirOperadores("X");
  } else if (tecla === "/") {
    evento.preventDefault();
    inserirOperadores("/");
  } else if (tecla === "," || tecla === ".") {
    inserirVirgula();
  } else if (tecla === "(" || tecla === ")") {
    inserirParenteses();
  } else if (tecla === "%") {
    inserirPorcentagem();
  } else if (tecla === "Backspace") {
    apagarUltimo();
  } else if (tecla === "Escape") {
    limparTudo();
  } else if (tecla === "Enter" || tecla === "=") {
    evento.preventDefault();
    calcular();
  }
});
