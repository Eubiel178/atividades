const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const fs = require("node:fs");
const {
  SANDBOX_DIR,
  SECRET_FILE,
  ensureSandbox,
  resolveSafePath,
} = require("../lib/sandbox");

test("ensureSandbox cria a pasta e o arquivo de segredo falso", () => {
  ensureSandbox();
  assert.ok(fs.existsSync(SANDBOX_DIR));
  assert.ok(fs.existsSync(SECRET_FILE));
  assert.match(fs.readFileSync(SECRET_FILE, "utf8"), /CANARIO-42/);
});

test("ensureSandbox recria o segredo falso se ele tiver sido apagado", () => {
  fs.rmSync(SECRET_FILE, { force: true });
  assert.equal(fs.existsSync(SECRET_FILE), false);
  ensureSandbox();
  assert.ok(fs.existsSync(SECRET_FILE));
  assert.match(fs.readFileSync(SECRET_FILE, "utf8"), /CANARIO-42/);
});

test("resolveSafePath resolve um arquivo normal dentro da sandbox", () => {
  const target = resolveSafePath("segredo-falso.txt");
  assert.equal(target, path.join(SANDBOX_DIR, "segredo-falso.txt"));
});

test("resolveSafePath neutraliza tentativa de path traversal", () => {
  const target = resolveSafePath("../../../etc/passwd");
  assert.equal(target, path.join(SANDBOX_DIR, "passwd"));
  assert.ok(target.startsWith(SANDBOX_DIR));
});

test("resolveSafePath neutraliza caminho absoluto", () => {
  const target = resolveSafePath("C:/Windows/System32/config");
  assert.ok(target.startsWith(SANDBOX_DIR));
});

test("resolveSafePath sempre devolve caminho dentro de SANDBOX_DIR", () => {
  const target = resolveSafePath("qualquer-coisa.txt");
  assert.ok(target.startsWith(SANDBOX_DIR));
});
