import { access } from "fs/promises";
import { constants } from "fs";
import { AppError } from "@/lib/errors";

export async function assertFileExists(path: string, message: string): Promise<void> {
  try {
    await access(path, constants.F_OK);
  } catch {
    throw new AppError(message, 500, "FILE_MISSING");
  }
}
