import { spawnSync } from "child_process";
import fs from "fs";
import os from "os";
import path from "path";

/**
 * Runs plain JavaScript in an isolated child Node process with a hard timeout.
 * NOTE: this is a lightweight sandbox suitable for a learning/demo project.
 * It is NOT hardened for running untrusted code in a multi-tenant production
 * environment - do not expose this endpoint publicly without adding proper
 * containerized sandboxing (e.g. Docker, gVisor, Firecracker) first.
 */
export function runJavaScript(code, { timeoutMs = 5000 } = {}) {
  const tmpFile = path.join(os.tmpdir(), `interview-code-${Date.now()}-${Math.random().toString(36).slice(2)}.js`);

  // Strip anything that tries to touch the filesystem, network, or process directly.
  const guarded = `
    "use strict";
    const require = undefined;
    const process = undefined;
    const module = undefined;
    const __dirname = undefined;
    const __filename = undefined;
    ${code}
  `;

  fs.writeFileSync(tmpFile, guarded);

  try {
    const result = spawnSync("node", [tmpFile], {
      timeout: timeoutMs,
      encoding: "utf-8",
    });

    if (result.error && result.error.code === "ETIMEDOUT") {
      return { output: "", error: "Execution timed out (possible infinite loop)." };
    }

    return {
      output: result.stdout || "",
      error: result.stderr || (result.status !== 0 ? "Process exited with an error." : ""),
    };
  } finally {
    fs.unlink(tmpFile, () => {});
  }
}
