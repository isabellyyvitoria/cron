import assert from "node:assert";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { lerCron, explicar, avisos, proximasExecucoes, montarExpressao } = require("../script.js");

let total = 0;
function ok(cond, nome) { assert.ok(cond, nome); total++; console.log("✓", nome); }
function lanca(fn, nome) {
  let lancou = false;
  try { fn(); } catch { lancou = true; }
  ok(lancou, nome);
}

// Tradução
ok(explicar(lerCron("30 3 * * *")) === "Executa às 03:30, todos os dias.", "traduz horário diário");
ok(explicar(lerCron("0 8 * * 1-5")).includes("segunda-feira") && explicar(lerCron("0 8 * * 1-5")).includes("sexta-feira"), "traduz dias úteis");
ok(explicar(lerCron("*/15 * * * *")).includes("a cada 15 minutos"), "traduz passo de minutos");
ok(explicar(lerCron("* * * * *")).includes("a cada minuto"), "traduz cada minuto");
ok(explicar(lerCron("0 9 * * MON")).includes("segunda-feira"), "aceita nome do dia da semana");
ok(explicar(lerCron("0 0 1 JAN *")).includes("janeiro"), "aceita nome do mês");
ok(explicar(lerCron("@daily")) === "Executa às 00:00, todos os dias.", "expande @daily");
ok(explicar(lerCron("@reboot")).includes("@reboot"), "explica @reboot sem horário");
ok(explicar(lerCron("0 0 * * 0")).includes("domingo") && explicar(lerCron("0 0 * * 7")).includes("domingo"), "0 e 7 são domingo");

// Próximas execuções (datas locais fixas)
const segunda = new Date(2026, 11, 28, 10, 0); // segunda-feira, 28/12/2026 10:00
let proximas = proximasExecucoes(lerCron("30 3 * * *"), segunda, 3);
ok(proximas[0].getDate() === 29 && proximas[0].getHours() === 3 && proximas[0].getMinutes() === 30, "próxima diária cai no dia seguinte");
proximas = proximasExecucoes(lerCron("*/15 * * * *"), segunda, 3);
ok(proximas[0].getMinutes() === 15 && proximas[2].getMinutes() === 45, "passo de 15 minutos avança certo");
proximas = proximasExecucoes(lerCron("0 8 * * 1-5"), new Date(2026, 11, 25, 9, 0), 1); // sexta 25/12 9h
ok(proximas[0].getDay() === 1, "dias úteis pula o fim de semana");
proximas = proximasExecucoes(lerCron("0 0 29 2 *"), new Date(2026, 0, 1), 1);
ok(proximas[0].getFullYear() === 2028 && proximas[0].getMonth() === 1 && proximas[0].getDate() === 29, "29 de fevereiro espera o ano bissexto");
ok(proximasExecucoes(lerCron("0 0 31 2 *"), segunda, 3).length === 0, "31 de fevereiro nunca executa");
ok(proximasExecucoes(lerCron("@reboot"), segunda, 3).length === 0, "@reboot não tem próximas execuções");
// Regra do "ou": dia 1º OU segunda-feira
proximas = proximasExecucoes(lerCron("0 12 1 * 1"), segunda, 2);
ok(proximas[0].getDay() === 1 || proximas[0].getDate() === 1, "dia do mês e da semana funcionam como ou");

// Avisos
ok(avisos(lerCron("0 12 1 * 1")).some((a) => a.includes('"ou"')), "avisa a regra do ou");
ok(avisos(lerCron("0 0 29 2 *")).some((a) => a.includes("bissexto")), "avisa 29 de fevereiro");
ok(avisos(lerCron("30 3 * * *")).length === 0, "expressão comum não gera aviso");

// Montador e validação
ok(montarExpressao({ minuto: "30", hora: "3", diaMes: "", mes: "", diaSemana: "1-5" }) === "30 3 * * 1-5", "monta expressão campo a campo");
lanca(() => lerCron("61 * * * *"), "rejeita minuto fora do intervalo");
lanca(() => lerCron("* * * *"), "rejeita expressão com 4 campos");
lanca(() => lerCron("*/0 * * * *"), "rejeita passo zero");
lanca(() => lerCron("0 8 * * FUNDAY"), "rejeita nome de dia inválido");
lanca(() => lerCron(""), "rejeita expressão vazia");

console.log(`\n${total} verificações aprovadas.`);
