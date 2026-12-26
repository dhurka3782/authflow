import { Request, Response, NextFunction } from "express";

// A typed error we can throw anywhere in the app to control the HTTP
// status code returned to the client (e.g. 409 for a duplicate email).
export class AppError extends Error {
  constructor(public statusCode: number, message: string) {
    super(message);
    this.name = "AppError";
  }
}

// Express recognizes this as an error handler because it takes 4
// arguments. It must be registered last, after all routes.
export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({ error: err.message });
  }

  // express.json() rejects bad input (malformed JSON, body too large)
  // with its own 4xx status; keep that instead of reporting a 500.
  const status = (err as { status?: unknown } | null)?.status;
  if (typeof status === "number" && status >= 400 && status < 500) {
    return res.status(status).json({ error: "Invalid request body" });
  }

  // Never leak internal error details (stack traces, DB errors) to the
  // client — log them server-side and return a generic message instead.
  console.error(err);
  return res.status(500).json({ error: "Something went wrong" });
}
