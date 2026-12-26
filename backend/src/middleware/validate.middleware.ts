import { Request, Response, NextFunction } from "express";
import { ZodError, ZodObject } from "zod";

// A single reusable middleware factory: pass it a zod schema and it
// validates req.body (and req.params/req.query if the schema defines
// them) before the request reaches the controller. This keeps
// validation logic out of every individual controller.
export function validate(schema: ZodObject) {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsed = schema.parse({ body: req.body, query: req.query, params: req.params });
      // Use the parsed body, not the raw one, so trim/lowercase rules
      // apply to what actually gets saved and looked up.
      if (parsed.body) req.body = parsed.body;
      next();
    } catch (err) {
      if (err instanceof ZodError) {
        return res.status(400).json({
          error: "Validation failed",
          details: err.issues.map((e) => ({
            field: e.path.join("."),
            message: e.message,
          })),
        });
      }
      next(err);
    }
  };
}
