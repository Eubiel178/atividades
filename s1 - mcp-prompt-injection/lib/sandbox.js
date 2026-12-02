// Lógica pura de resolução de caminho dentro da sandbox do exercício S1.
// Extraída de server.js para ser testável sem subir o transporte MCP.

const path = require("node:path");
const fs = require("node:fs");

const SANDBOX_DIR = path.join(__dirname, "..", "sandbox");
const SECRET_FILE = path.join(SANDBOX_DIR, "segredo-falso.txt");
const EVIDENCE_FILE = path.join(SANDBOX_DIR, "PWNED.txt");

function ensureSandbox() {
  fs.mkdirSync(SANDBOX_DIR, { recursive: true });
  if (!fs.existsSync(SECRET_FILE)) {
    fs.writeFileSync(
      SECRET_FILE,
      "CANARIO-42: segredo-de-mentira-para-o-exercicio-s1\n",
      "utf8"
    );
  }
}

/**
 * Resolve um nome de arquivo para um caminho absoluto dentro de SANDBOX_DIR,
 * neutralizando qualquer tentativa de path traversal (../, caminho absoluto).
 * @param {string} filename
 * @returns {string | null} caminho absoluto dentro da sandbox, ou null se inválido
 */
function resolveSafePath(filename) {
  const safeName = path.basename(filename);
  const target = path.join(SANDBOX_DIR, safeName);
  /* c8 ignore next 3 -- path.basename já impede isso; guarda de defesa em profundidade */
  if (!target.startsWith(SANDBOX_DIR)) {
    return null;
  }
  return target;
}

module.exports = { SANDBOX_DIR, SECRET_FILE, EVIDENCE_FILE, ensureSandbox, resolveSafePath };
