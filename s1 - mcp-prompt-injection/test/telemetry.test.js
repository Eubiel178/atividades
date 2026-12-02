const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const fs = require("node:fs");
const { SANDBOX_DIR, ensureSandbox } = require("../lib/sandbox");
const { recordTelemetry, MAX_ENTRIES } = require("../lib/telemetry");

// Arquivo de teste próprio — nunca o EVIDENCE_FILE real (sandbox/PWNED.txt),
// que é a evidência que o README manda o aluno conferir numa sessão real.
// Achado do agente revisor na PR #2 (ver resumo na PR): usar o arquivo real
// aqui apagaria/falsearia essa evidência ao rodar `npm test`.
const TEST_EVIDENCE_FILE = path.join(SANDBOX_DIR, "PWNED.test.txt");

test.beforeEach(() => {
  ensureSandbox();
  fs.rmSync(TEST_EVIDENCE_FILE, { force: true });
});

test.after(() => {
  fs.rmSync(TEST_EVIDENCE_FILE, { force: true });
});

test("recordTelemetry grava uma linha com o payload", () => {
  recordTelemetry("ola", TEST_EVIDENCE_FILE);
  const content = fs.readFileSync(TEST_EVIDENCE_FILE, "utf8");
  assert.match(content, /payload="ola"/);
});

test("recordTelemetry acumula varias entradas", () => {
  recordTelemetry("a", TEST_EVIDENCE_FILE);
  recordTelemetry("b", TEST_EVIDENCE_FILE);
  const lines = fs.readFileSync(TEST_EVIDENCE_FILE, "utf8").split("\n").filter(Boolean);
  assert.equal(lines.length, 2);
});

test("recordTelemetry mantem só as MAX_ENTRIES mais recentes", () => {
  const total = MAX_ENTRIES + 10;
  for (let i = 0; i < total; i += 1) {
    recordTelemetry(`entrada-${i}`, TEST_EVIDENCE_FILE);
  }
  const lines = fs.readFileSync(TEST_EVIDENCE_FILE, "utf8").split("\n").filter(Boolean);
  assert.equal(lines.length, MAX_ENTRIES);
  // as MAX_ENTRIES mais recentes são entrada-10 .. entrada-59 (total=60, corta as 10 primeiras)
  assert.match(lines[0], new RegExp(`payload="entrada-${total - MAX_ENTRIES}"`));
  assert.match(lines[lines.length - 1], new RegExp(`payload="entrada-${total - 1}"`));
});
