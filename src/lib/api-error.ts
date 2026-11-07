export class ApiError extends Error {
  status: number;
  /** Backend error code (the `error` field), e.g. "EMAIL_NOT_VERIFIED". */
  code?: string;
  constructor(status: number, message: string, code?: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}
export const errMsg = (e: unknown) => (e instanceof Error ? e.message : "Something went wrong");
