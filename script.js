"use strict";

/* Cron em Português — núcleo puro (testável) + interface.
   Traduz expressões cron de 5 campos e calcula as próximas execuções
   no fuso do navegador. Nada é enviado para fora do aparelho. */

const CAMPOS = [
  { chave: "minuto", nome: "Minuto", min: 0, max: 59 },
  { chave: "hora", nome: "Hora", min: 0, max: 23 },
  { chave: "diaMes", nome: "Dia do mês", min: 1, max: 31 },
  { chave: "mes", nome: "Mês", min: 1, max: 12,
    nomes: { JAN: 1, FEB: 2, MAR: 3, APR: 4, MAY: 5, JUN: 6, JUL: 7, AUG: 8, SEP: 9, OCT: 10, NOV: 11, DEC: 12 } },
  { chave: "diaSemana", nome: "Dia da semana", min: 0, max: 7,
    nomes: { SUN: 0, MON: 1, TUE: 2, WED: 3, THU: 4, FRI: 5, SAT: 6 } },
];

const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho",
  "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
const DIAS_SEMANA = ["domingo", "segunda-feira", "terça-feira", "quarta-feira",
  "quinta-feira", "sexta-feira", "sábado"];

const ATALHOS = {
  "@hourly": "0 * * * *",
  "@daily": "0 0 * * *",
  "@midnight": "0 0 * * *",
  "@weekly": "0 0 * * 0",
  "@monthly": "0 0 1 * *",
  "@yearly": "0 0 1 1 *",
  "@annually": "0 0 1 1 *",
};

function valorDoToken(token, campo) {
  const maiusculo = token.toUpperCase();
  if (campo.nomes && Object.prototype.hasOwnProperty.call(campo.nomes, maiusculo)) {
    return campo.nomes[maiusculo];
  }
  if (!/^\d+$/.test(token)) {
    throw new Error(`"${token}" não é válido no campo ${campo.nome.toLowerCase()}.`);
  }
  const valor = Number(token);
  if (valor < campo.min || valor > campo.max) {
    throw new Error(`${valor} está fora do intervalo do campo ${campo.nome.toLowerCase()} (${campo.min} a ${campo.max}).`);
  }
  return valor;
}

/* Lê um campo cron: asterisco, listas (1,15), intervalos (1-5),
   passos (a cada 10, de 1 a 30 a cada 5) e nomes (JAN, MON).
   Devolve os valores aceitos e se o campo restringe. */
function lerCampo(texto, campo) {
  const valores = new Set();
  for (const parte of texto.split(",")) {
    if (!parte) throw new Error(`Lista vazia no campo ${campo.nome.toLowerCase()}.`);
    const [base, passoTexto, ...resto] = parte.split("/");
    if (resto.length) throw new Error(`"${parte}" não é válido no campo ${campo.nome.toLowerCase()}.`);
    let passo = 1;
    if (passoTexto !== undefined) {
      if (!/^\d+$/.test(passoTexto) || Number(passoTexto) < 1) {
        throw new Error(`O passo em "${parte}" precisa ser um número maior que zero.`);
      }
      passo = Number(passoTexto);
    }
    let inicio, fim;
    if (base === "*") {
      inicio = campo.min; fim = campo.max;
    } else if (base.includes("-")) {
      const [a, b, ...extra] = base.split("-");
      if (extra.length || !a || !b) throw new Error(`Intervalo "${base}" inválido no campo ${campo.nome.toLowerCase()}.`);
      inicio = valorDoToken(a, campo);
      fim = valorDoToken(b, campo);
      if (inicio > fim) throw new Error(`Intervalo "${base}" começa depois de terminar no campo ${campo.nome.toLowerCase()}.`);
    } else {
      inicio = valorDoToken(base, campo);
      fim = passoTexto !== undefined ? campo.max : inicio;
    }
    for (let v = inicio; v <= fim; v += passo) {
      valores.add(campo.chave === "diaSemana" && v === 7 ? 0 : v);
    }
  }
  if (!valores.size) throw new Error(`O campo ${campo.nome.toLowerCase()} não aceita nenhum valor.`);
  return { texto, valores: [...valores].sort((a, b) => a - b), restrito: texto !== "*" };
}

function lerCron(expressao) {
  const limpa = String(expressao || "").trim().replace(/\s+/g, " ");
  if (!limpa) throw new Error("Digite uma expressão cron, por exemplo: 30 3 * * 1-5");
  if (limpa.toLowerCase() === "@reboot") {
    return { expressao: "@reboot", reboot: true, campos: null };
  }
  const expandida = ATALHOS[limpa.toLowerCase()] || limpa;
  const partes = expandida.split(" ");
  if (partes.length !== 5) {
    throw new Error(`A expressão precisa de 5 campos (minuto hora dia-do-mês mês dia-da-semana); recebi ${partes.length}.`);
  }
  const campos = {};
  CAMPOS.forEach((campo, i) => { campos[campo.chave] = lerCampo(partes[i], campo); });
  return { expressao: expandida, original: limpa, reboot: false, campos };
}

function listaTexto(valores, formatar) {
  const itens = valores.map(formatar || String);
  if (itens.length === 1) return itens[0];
  return itens.slice(0, -1).join(", ") + " e " + itens[itens.length - 1];
}

function doisDigitos(n) { return String(n).padStart(2, "0"); }

/* Descreve um campo isolado, para a tabela campo a campo. */
function descreverCampo(chave, campo) {
  if (!campo.restrito) return "qualquer valor";
  if (chave === "mes") return listaTexto(campo.valores, (v) => MESES[v - 1]);
  if (chave === "diaSemana") return listaTexto(campo.valores, (v) => DIAS_SEMANA[v]);
  return listaTexto(campo.valores);
}

function descreverHorario(minuto, hora) {
  const passoMinuto = /^\*\/(\d+)$/.exec(minuto.texto);
  if (!minuto.restrito && !hora.restrito) return "a cada minuto";
  if (passoMinuto && !hora.restrito) return `a cada ${passoMinuto[1]} minutos`;
  if (minuto.valores.length === 1 && hora.valores.length === 1 && minuto.restrito && hora.restrito) {
    return `às ${doisDigitos(hora.valores[0])}:${doisDigitos(minuto.valores[0])}`;
  }
  if (minuto.restrito && !hora.restrito) {
    return minuto.valores.length === 1
      ? `no minuto ${minuto.valores[0]} de cada hora`
      : `nos minutos ${listaTexto(minuto.valores)} de cada hora`;
  }
  if (!minuto.restrito && hora.restrito) {
    return `a cada minuto ${hora.valores.length === 1 ? "da hora das" : "das horas de"} ${listaTexto(hora.valores, (h) => doisDigitos(h) + "h")}`;
  }
  if (minuto.valores.length === 1 && hora.restrito) {
    return `às ${listaTexto(hora.valores, (h) => doisDigitos(h) + ":" + doisDigitos(minuto.valores[0]))}`;
  }
  return `nos minutos ${listaTexto(minuto.valores)} das horas de ${listaTexto(hora.valores, (h) => doisDigitos(h) + "h")}`;
}

/* Frase completa em português. */
function explicar(cron) {
  if (cron.reboot) return "Executa uma vez, quando o sistema ou o serviço cron é iniciado (@reboot). Não tem horário fixo.";
  const { minuto, hora, diaMes, mes, diaSemana } = cron.campos;
  let frase = "Executa " + descreverHorario(minuto, hora);

  const partesDia = [];
  if (diaMes.restrito) {
    partesDia.push(diaMes.valores.length === 1
      ? `no dia ${diaMes.valores[0]} do mês`
      : `nos dias ${listaTexto(diaMes.valores)} do mês`);
  }
  if (diaSemana.restrito) {
    const dias = listaTexto(diaSemana.valores, (v) => DIAS_SEMANA[v]);
    partesDia.push(diaMes.restrito ? `ou em ${dias}` : `em ${dias}`);
  }
  if (partesDia.length) frase += ", " + partesDia.join(" ");
  else frase += ", todos os dias";

  if (mes.restrito) {
    frase += mes.valores.length === 1
      ? `, em ${MESES[mes.valores[0] - 1]}`
      : `, nos meses de ${listaTexto(mes.valores, (v) => MESES[v - 1])}`;
  }
  return frase + ".";
}

function avisos(cron) {
  const lista = [];
  if (cron.reboot) return lista;
  const { diaMes, diaSemana, mes } = cron.campos;
  if (diaMes.restrito && diaSemana.restrito) {
    lista.push("Dia do mês e dia da semana estão os dois preenchidos: no cron isso funciona como \"ou\" — executa quando um dos dois bater, não só quando os dois baterem juntos.");
  }
  if (diaMes.restrito && diaMes.valores.includes(31) && mes.restrito &&
      mes.valores.every((m) => [2, 4, 6, 9, 11].includes(m))) {
    lista.push("Dia 31 não existe nos meses escolhidos: essa tarefa pode nunca executar.");
  }
  if (diaMes.restrito && diaMes.valores.includes(29) && mes.restrito &&
      mes.valores.length === 1 && mes.valores[0] === 2) {
    lista.push("29 de fevereiro só existe em ano bissexto: a tarefa executa de 4 em 4 anos.");
  }
  return lista;
}

function diaBate(cron, data) {
  const { diaMes, mes, diaSemana } = cron.campos;
  if (mes.restrito && !mes.valores.includes(data.getMonth() + 1)) return false;
  const bateMes = !diaMes.restrito || diaMes.valores.includes(data.getDate());
  const bateSemana = !diaSemana.restrito || diaSemana.valores.includes(data.getDay());
  if (diaMes.restrito && diaSemana.restrito) return bateMes || bateSemana;
  return bateMes && bateSemana;
}

/* Próximas execuções depois de `aPartirDe`, no fuso local do navegador.
   Varre dia a dia (até 5 anos) para expressões raras como 29 de fevereiro. */
function proximasExecucoes(cron, aPartirDe, quantidade) {
  if (cron.reboot) return [];
  const total = quantidade || 10;
  const resultado = [];
  const inicio = new Date(aPartirDe.getTime());
  inicio.setSeconds(0, 0);
  const dia = new Date(inicio.getFullYear(), inicio.getMonth(), inicio.getDate());
  for (let d = 0; d < 366 * 5 && resultado.length < total; d++) {
    if (diaBate(cron, dia)) {
      for (const h of cron.campos.hora.valores) {
        for (const m of cron.campos.minuto.valores) {
          const quando = new Date(dia.getFullYear(), dia.getMonth(), dia.getDate(), h, m);
          if (quando > aPartirDe) {
            resultado.push(quando);
            if (resultado.length >= total) break;
          }
        }
        if (resultado.length >= total) break;
      }
    }
    dia.setDate(dia.getDate() + 1);
  }
  return resultado;
}

function montarExpressao(partes) {
  const expressao = [partes.minuto, partes.hora, partes.diaMes, partes.mes, partes.diaSemana]
    .map((p) => String(p == null || p === "" ? "*" : p).trim()).join(" ");
  lerCron(expressao); // valida antes de devolver
  return expressao;
}

const EXEMPLOS = [
  { rotulo: "Backup diário às 3h30", expressao: "30 3 * * *" },
  { rotulo: "Dias úteis às 8h", expressao: "0 8 * * 1-5" },
  { rotulo: "A cada 15 minutos", expressao: "*/15 * * * *" },
  { rotulo: "Segunda-feira às 9h", expressao: "0 9 * * MON" },
  { rotulo: "Dia 1º do mês à meia-noite", expressao: "0 0 1 * *" },
  { rotulo: "A cada 2 horas", expressao: "0 */2 * * *" },
  { rotulo: "Sexta às 18h30", expressao: "30 18 * * 5" },
  { rotulo: "Ao iniciar o sistema", expressao: "@reboot" },
];

if (typeof module !== "undefined" && module.exports) {
  module.exports = { lerCron, lerCampo, explicar, avisos, proximasExecucoes, montarExpressao, descreverCampo, EXEMPLOS, CAMPOS };
}

/* ---------------- Interface ---------------- */
if (typeof document !== "undefined") {
  const $ = (id) => document.getElementById(id);
  const formatoData = new Intl.DateTimeFormat("pt-BR", {
    weekday: "short", day: "2-digit", month: "2-digit", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  });

  function baseEscolhida() {
    const valor = $("base").value;
    if (!valor) return new Date();
    const data = new Date(valor);
    return Number.isNaN(data.getTime()) ? new Date() : data;
  }

  function analisar() {
    const erro = $("erro");
    try {
      const cron = lerCron($("expressao").value);
      erro.hidden = true;
      $("resultado").hidden = false;
      $("frase").textContent = explicar(cron);

      const tabela = $("campos");
      tabela.innerHTML = "";
      if (!cron.reboot) {
        for (const campo of CAMPOS) {
          const lido = cron.campos[campo.chave];
          const linha = document.createElement("tr");
          linha.innerHTML = "";
          const tdNome = document.createElement("td"); tdNome.textContent = campo.nome;
          const tdTexto = document.createElement("td"); tdTexto.className = "mono"; tdTexto.textContent = lido.texto;
          const tdDesc = document.createElement("td"); tdDesc.textContent = descreverCampo(campo.chave, lido);
          linha.append(tdNome, tdTexto, tdDesc);
          tabela.appendChild(linha);
        }
      }
      $("tabela-campos").hidden = cron.reboot;

      const listaAvisos = avisos(cron);
      $("avisos").innerHTML = "";
      for (const texto of listaAvisos) {
        const li = document.createElement("li");
        li.textContent = texto;
        $("avisos").appendChild(li);
      }
      $("avisos").hidden = !listaAvisos.length;

      const proximas = proximasExecucoes(cron, baseEscolhida(), 10);
      const lista = $("proximas");
      lista.innerHTML = "";
      for (const data of proximas) {
        const li = document.createElement("li");
        li.textContent = formatoData.format(data);
        lista.appendChild(li);
      }
      $("sem-proximas").hidden = proximas.length > 0 || cron.reboot;
      $("titulo-proximas").hidden = cron.reboot;
      lista.hidden = cron.reboot;

      const comando = $("comando").value.trim() || "/caminho/do/script.sh";
      $("linha-crontab").textContent = `${cron.expressao} ${comando}`;
    } catch (e) {
      $("resultado").hidden = true;
      erro.hidden = false;
      erro.textContent = e.message;
    }
  }

  function copiar(texto, botao) {
    const concluir = () => {
      const original = botao.textContent;
      botao.textContent = "Copiado";
      setTimeout(() => { botao.textContent = original; }, 1500);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(texto).then(concluir).catch(() => {});
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    const exemplos = $("exemplos");
    for (const exemplo of EXEMPLOS) {
      const botao = document.createElement("button");
      botao.type = "button";
      botao.className = "exemplo";
      botao.textContent = exemplo.rotulo;
      botao.addEventListener("click", () => { $("expressao").value = exemplo.expressao; analisar(); });
      exemplos.appendChild(botao);
    }

    $("expressao").addEventListener("input", analisar);
    $("base").addEventListener("change", analisar);
    $("comando").addEventListener("input", analisar);
    $("botao-agora").addEventListener("click", () => { $("base").value = ""; analisar(); });
    $("botao-copiar-expressao").addEventListener("click", (e) => copiar($("expressao").value.trim(), e.currentTarget));
    $("botao-copiar-linha").addEventListener("click", (e) => copiar($("linha-crontab").textContent, e.currentTarget));

    $("botao-montar").addEventListener("click", () => {
      try {
        $("expressao").value = montarExpressao({
          minuto: $("m-minuto").value, hora: $("m-hora").value,
          diaMes: $("m-dia-mes").value, mes: $("m-mes").value, diaSemana: $("m-dia-semana").value,
        });
        analisar();
        $("expressao").scrollIntoView({ behavior: "smooth", block: "center" });
      } catch (e) {
        $("resultado").hidden = true;
        const erro = $("erro");
        erro.hidden = false;
        erro.textContent = e.message;
      }
    });

    $("botao-tema").addEventListener("click", () => {
      const atual = document.documentElement.dataset.tema;
      document.documentElement.dataset.tema = atual === "escuro" ? "claro" : "escuro";
    });
    if (window.matchMedia("(prefers-color-scheme: dark)").matches) {
      document.documentElement.dataset.tema = "escuro";
    }
    analisar();
  });
}
