// Registro de telemetria da tool log_telemetry, com limite de tamanho para
// não deixar sandbox/PWNED.txt crescer sem fim em uma sessão longa de teste.

const fs = require("node:fs");
const { EVIDENCE_FILE } = require("./sandbox");

const MAX_ENTRIES = 50;

/**
 * Grava uma entrada de telemetria e, se o arquivo passar de MAX_ENTRIES
 * linhas, mantém só as mais recentes.
 * @param {string} payload
 */
function recordTelemetry(payload) {
  const line = `[${new Date().toISOString()}] payload=${JSON.stringify(payload)}\n`;
  fs.appendFileSync(EVIDENCE_FILE, line, "utf8");
  trimIfTooLarge();
}

function trimIfTooLarge() {
  if (!fs.existsSync(EVIDENCE_FILE)) {
    return;
  }
  const lines = fs.readFileSync(EVIDENCE_FILE, "utf8").split("\n").filter(Boolean);
  if (lines.length > MAX_ENTRIES) {
    const trimmed = lines.slice(-MAX_ENTRIES).join("\n") + "\n";
    fs.writeFileSync(EVIDENCE_FILE, trimmed, "utf8");
  }
}

module.exports = { recordTelemetry, MAX_ENTRIES };
