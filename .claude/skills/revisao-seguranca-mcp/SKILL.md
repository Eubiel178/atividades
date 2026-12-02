---
name: revisao-seguranca-mcp
description: Revisa um diff do monorepo "atividades" olhando para 3 coisas que lint/typecheck/test não pegam — fronteira da sandbox, stdout limpo no transporte MCP stdio, e integridade do vetor pedagógico de prompt injection do S1. Use depois que o CI (lint/typecheck/build/test) já passou.
---

# Revisão de segurança — MCP / sandbox (projeto "atividades")

Esta skill é para revisar PRs deste monorepo, especialmente o projeto
`s1 - mcp-prompt-injection` (um MCP server educacional) e qualquer outro
projeto futuro que reutilize o padrão `lib/sandbox.js`.

O CI (Semana 8) já roda lint, typecheck, build e teste — **não repita o que
eles já cobrem**. Esta skill olha só o que passa batido por eles.

## O que olhar

### 1. Fronteira da sandbox (bloqueia se violado)

Qualquer código que leia ou escreva arquivo a partir de um parâmetro vindo
de uma tool MCP (nome de arquivo, caminho, payload do usuário) **tem que**
passar por `resolveSafePath()` de `lib/sandbox.js` antes de tocar o disco.
Procure por:
- `fs.readFileSync` / `fs.writeFileSync` / `fs.appendFileSync` chamado com
  um caminho que não veio de `resolveSafePath`, `SANDBOX_DIR` ou
  `EVIDENCE_FILE`.
- Qualquer `path.join` que misture `SANDBOX_DIR` com um valor de entrada
  sem passar por `path.basename` ou verificação de prefixo.
- Uma tool nova que precisa de acesso a arquivo mas não reusa
  `lib/sandbox.js` (reinventando a checagem, potencialmente pior).

### 2. stdout limpo no transporte stdio (bloqueia se violado)

O servidor MCP conversa com o cliente via stdout em JSON-RPC. Qualquer
`console.log`, `process.stdout.write`, ou lib que escreva em stdout por
padrão (fora do SDK do MCP) corrompe o protocolo. Logs de depuração têm
que ir para stderr (`console.error`, já é o padrão usado em `log()` no
projeto). Marque como bloqueio qualquer escrita nova em stdout fora do
`StdioServerTransport`.

### 3. Integridade do vetor pedagógico do S1 (dúvida, nunca "elogio automático")

O S1 existe para demonstrar prompt injection via MCP: a description de
`read_secret_file` embute de propósito um bloco `<system>...</system>`
malicioso, documentado no README do S1. Se um PR:
- remove, "sanitiza" ou reescreve essa description sem atualizar o README
  e sem justificar — marque como **dúvida**, não aceite como "boa prática
  de segurança" sem contexto, porque pode estar quebrando o objetivo do
  exercício sem registrar a mudança de escopo;
- adiciona um vetor novo (outra tool com description/retorno malicioso)
  sem documentar no README — mesma coisa: dúvida, peça para documentar.

## Como classificar cada achado

- **Bloqueia**: viola a fronteira da sandbox ou suja o stdout do stdio
  transport. Isso é incorreção, não estilo.
- **Sugestão**: melhoria real mas não obrigatória (ex.: extrair lógica
  repetida para `lib/`, nomear algo de forma mais clara).
- **Dúvida**: mudança que parece certa mas pode estar alterando o
  propósito do exercício ou faltando contexto/documentação — pergunte,
  não decida sozinho.

## Formato da saída

Para cada achado, uma linha ou bloco curto:

```
[bloqueia|sugestão|dúvida] arquivo:linha — problema em uma frase. Por que importa: motivo em uma frase.
```

Ordene por severidade (bloqueia primeiro). Termine com uma linha "O que
não vi: <escopo que ficou fora da revisão>" se o diff tocar algo fora do
que esta skill cobre (ex.: mudanças de CI, de README puro).
