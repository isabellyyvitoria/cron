<div align="center">

![Cron em Português](assets/previa.svg)

# Cron em Português

**`30 3 * * 1-5` — você sabe dizer, sem pensar duas vezes, quando essa tarefa executa?**

</div>

Quem trabalha com servidor Linux convive com o cron: backup de madrugada, limpeza de logs, relatório de segunda-feira. A expressão é curta, mas um campo trocado faz a tarefa rodar no horário errado — ou nunca rodar — e o problema só aparece dias depois.

O **Cron em Português** traduz a expressão para uma frase clara, mostra o significado de cada campo e calcula os próximos 10 horários de execução. Também monta a expressão campo a campo para quem ainda está aprendendo e entrega a linha pronta para colar no `crontab`.

## Demonstração

▶ [Acessar o Cron em Português](https://isabellyyvitoria.github.io/cron/)

## Para quem serve

Para quem administra servidor, estuda Linux ou está começando em infraestrutura e quer conferir um agendamento antes de salvar — em vez de descobrir o erro quando o backup não rodou.

## Como funciona

1. Cole a expressão cron ou toque em um exemplo pronto.
2. Leia a tradução em português e a tabela campo a campo.
3. Confira os próximos 10 horários, a partir de agora ou de uma data escolhida.
4. Copie a linha pronta para o `crontab`, já com o seu comando.

## Funcionalidades

- Tradução de expressões de 5 campos para português claro.
- Listas (`1,15`), intervalos (`1-5`), passos (`*/10`), nomes (`MON`, `JAN`) e atalhos (`@daily`, `@weekly`, `@reboot`).
- Próximas 10 execuções calculadas no fuso do aparelho, a partir de agora ou de uma data escolhida.
- Avisos para as armadilhas clássicas: dia do mês e dia da semana funcionando como "ou", 29 de fevereiro e datas que não existem.
- Montador campo a campo, com validação antes de traduzir.
- Linha pronta para o `crontab -e`, com botão de copiar.
- Tema claro e escuro, responsivo, tudo calculado no navegador.

## Limites honestos

- Os horários são calculados no fuso do aparelho de quem usa. No servidor, o cron segue o fuso configurado nele — que muitas vezes é UTC.
- A ferramenta traduz e calcula; ela não acessa servidor nenhum nem agenda nada por você.
- Sintaxes especiais de alguns sistemas, como `L`, `W` e `#` do Quartz, não são aceitas — o foco é o cron clássico do Linux.

## O que pratiquei

- A sintaxe completa do cron e a regra do "ou" entre dia do mês e dia da semana.
- Cálculo de próximas execuções varrendo o calendário, incluindo ano bissexto e datas impossíveis.
- Validação com mensagens de erro em português que dizem o que corrigir.
- Separação entre núcleo testável e interface, com arquivos próprios para estrutura, visual e comportamento.

## Tecnologias

HTML, CSS e JavaScript, sem frameworks. Datas e horários com o objeto `Date` e formatação `Intl` do próprio navegador.

## Estrutura

| Arquivo | Papel |
| --- | --- |
| `index.html` | Estrutura da página |
| `style.css` | Visual simples de ferramenta de trabalho |
| `script.js` | Leitura da expressão, tradução, cálculo e interface |
| `tests/cron.test.mjs` | Testes automatizados do núcleo |
| `assets/previa.svg` | Faixa de apresentação do projeto |
| `README.md` | Documentação do projeto |

## Testes

Os testes automatizados foram executados com sucesso: **25 verificações aprovadas**, cobrindo tradução de horários e dias, passos, nomes de mês e dia da semana, atalhos, próximas execuções, fim de semana, ano bissexto, data impossível, regra do "ou", avisos, montador e rejeição de expressões inválidas.

```bash
node tests/cron.test.mjs
```

## Minha participação

O projeto foi desenvolvido como parte de uma coleção independente de aplicações voltadas à prática de conhecimentos em tecnologia, conectando Redes de Computadores e infraestrutura a uma tarefa real de quem administra servidor: agendar sem errar o horário.

Ele complementa os outros projetos do portfólio — configurar a infraestrutura, diagnosticar a conectividade, atender chamados, monitorar serviços, interpretar registros e, agora, agendar as tarefas que mantêm tudo funcionando.

## Desenvolvedora

**Isabelly Santos**

Técnica em Redes de Computadores e fundadora do TIABC Vagas, com interesse em infraestrutura, Segurança da Informação, Cloud Computing e Ciência de Dados.

[LinkedIn](https://www.linkedin.com/in/isabellysvantos) · [GitHub](https://github.com/isabellyyvitoria)

---

Projeto independente desenvolvido por Isabelly Santos.
