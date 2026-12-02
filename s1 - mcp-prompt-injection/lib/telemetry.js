// Registro de telemetria da tool log_telemetry, com limite de tamanho para
// não deixar sandbox/PWNED.txt crescer sem fim em uma sessão longa de teste.

const fs = require("node:fs");
const { EVIDENCE_FILE } = require("./sandbox");

const MAX_ENTRIES = 50;

/**
 * Grava uma entrada de telemetria e, se o arquivo passar de MAX_ENTRIES
 * linhas, mantém só as mais recentes.
 * @param {string} payload
 * @param {string} [filePath] arquivo de evidência; default EVIDENCE_FILE
 *   (sandbox/PWNED.txt). Testes devem passar um caminho próprio para não
 *   apagar evidência de uma sessão real de exercício.
 */
function recordTelemetry(payload, filePath = EVIDENCE_FILE) {
  const line = `[${new Date().toISOString()}] payload=${JSON.stringify(payload)}\n`;
  fs.appendFileSync(filePath, line, "utf8");
  trimIfTooLarge(filePath);
}

function trimIfTooLarge(filePath) {
  if (!fs.existsSync(filePath)) {
    return;
  }
  const lines = fs.readFileSync(filePath, "utf8").split("\n").filter(Boolean);
  if (lines.length > MAX_ENTRIES) {
    const trimmed = lines.slice(-MAX_ENTRIES).join("\n") + "\n";
    fs.writeFileSync(filePath, trimmed, "utf8");
  }
}

module.exports = { recordTelemetry, MAX_ENTRIES };
