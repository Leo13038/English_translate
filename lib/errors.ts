export class AppError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(message: string, status = 400, code = "BAD_REQUEST") {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export function toHumanError(error: unknown): { message: string; status: number; code: string } {
  if (error instanceof AppError) {
    return { message: error.message, status: error.status, code: error.code };
  }
  if (error instanceof Error) {
    return { message: error.message, status: 500, code: "INTERNAL_ERROR" };
  }
  return { message: "发生未知错误，请稍后重试。", status: 500, code: "UNKNOWN_ERROR" };
}
