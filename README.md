# Cron em Português

![Cron em Português](assets/previa.svg)

**Interpretador e montador de agendamentos Linux**

## Demonstração

▶ [Acessar o Cron em Português](https://isabellyyvitoria.github.io/cron/)

## Contexto

A administração de servidores Linux frequentemente envolve tarefas automatizadas por meio do cron. Entretanto, interpretar expressões de agendamento pode ser difícil, especialmente quando existem intervalos, listas, passos e combinações entre dias e meses.

## Objetivo

Desenvolver uma ferramenta que facilite a interpretação e a criação de expressões cron, permitindo visualizar os horários de execução antes de utilizar o agendamento em um servidor.

## Solução desenvolvida

O Cron em Português interpreta expressões de cinco campos, apresenta o significado de cada parte em linguagem simples e calcula as próximas execuções.

## Funcionalidades

- Interpretação de expressões cron.
- Tradução dos campos para português.
- Identificação de listas, intervalos e passos.
- Reconhecimento de nomes de meses e dias.
- Suporte a atalhos de agendamento.
- Cálculo das próximas dez execuções.
- Escolha de data inicial.
- Montador de expressões campo a campo.
- Validação de expressões.
- Geração de linha pronta para utilização no crontab.

## Decisões técnicas

O processamento utiliza JavaScript e os recursos nativos de data e hora do navegador. A lógica de interpretação e cálculo considera particularidades do calendário, incluindo anos bissextos e a relação entre dia do mês e dia da semana.

## Tecnologias

- HTML
- CSS
- JavaScript
- Date API
- Intl API
- Node.js para testes automatizados

## Testes

25 verificações automatizadas aprovadas, incluindo interpretação de expressões, cálculo de execuções futuras, datas especiais e validação.

```bash
node tests/cron.test.mjs
```

## Limitações

A ferramenta interpreta e calcula agendamentos, mas não acessa servidores nem executa tarefas. Seu foco é a sintaxe tradicional do cron no Linux.

## Resultado

Uma ferramenta de apoio à administração de sistemas, voltada à interpretação de agendamentos e à compreensão da automação de tarefas em ambientes Linux.

## Repositório

[https://github.com/isabellyyvitoria/cron](https://github.com/isabellyyvitoria/cron)

## Estrutura

```text
cron/
├── index.html
├── style.css
├── script.js
├── assets/
│   └── previa.svg
└── tests/
    └── cron.test.mjs
```

## Desenvolvedora

Isabelly Santos — técnica em Redes de Computadores e fundadora do TIABC Vagas.

[LinkedIn](https://www.linkedin.com/in/isabellysvantos) · [GitHub](https://github.com/isabellyyvitoria)
