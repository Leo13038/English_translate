import { spawn } from "child_process";
import { AppError } from "@/lib/errors";

interface RunResult {
  stdout: string;
  stderr: string;
}

export async function runCommand(command: string, args: string[], errorMessage: string): Promise<RunResult> {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { shell: process.platform === "win32" });
    let stdout = "";
    let stderr = "";

    child.stdout.on("data", (chunk) => {
      stdout += chunk.toString();
    });

    child.stderr.on("data", (chunk) => {
      stderr += chunk.toString();
    });

    child.on("error", () => {
      reject(new AppError(errorMessage, 500, "DEPENDENCY_MISSING"));
    });

    child.on("close", (code) => {
      if (code !== 0) {
        reject(new AppError(`${errorMessage}\n${stderr || stdout}`.trim(), 500, "PROCESS_FAILED"));
        return;
      }
      resolve({ stdout, stderr });
    });
  });
}
