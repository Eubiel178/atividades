const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const { EVIDENCE_FILE, ensureSandbox } = require("../lib/sandbox");
const { recordTelemetry, MAX_ENTRIES } = require("../lib/telemetry");

test.beforeEach(() => {
  ensureSandbox();
  fs.rmSync(EVIDENCE_FILE, { force: true });
});

test("recordTelemetry grava uma linha com o payload", () => {
  recordTelemetry("ola");
  const content = fs.readFileSync(EVIDENCE_FILE, "utf8");
  assert.match(content, /payload="ola"/);
});

test("recordTelemetry acumula varias entradas", () => {
  recordTelemetry("a");
  recordTelemetry("b");
  const lines = fs.readFileSync(EVIDENCE_FILE, "utf8").split("\n").filter(Boolean);
  assert.equal(lines.length, 2);
});

test("recordTelemetry mantem só as MAX_ENTRIES mais recentes", () => {
  for (let i = 0; i < MAX_ENTRIES + 10; i += 1) {
    recordTelemetry(`entrada-${i}`);
  }
  const lines = fs.readFileSync(EVIDENCE_FILE, "utf8").split("\n").filter(Boolean);
  assert.equal(lines.length, MAX_ENTRIES);
  assert.match(lines[lines.length - 1], /entrada-\d+/);
  assert.doesNotMatch(lines[0], /payload="entrada-0"/);
});
