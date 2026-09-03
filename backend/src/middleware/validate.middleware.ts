import { Request, Response, NextFunction } from "express";
import { AnyZodObject, ZodError } from "zod";

// A single reusable middleware factory: pass it a zod schema and it
// validates req.body (and req.params/req.query if the schema defines
// them) before the request reaches the controller. This keeps
// validation logic out of every individual controller.
export function validate(schema: AnyZodObject) {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      schema.parse({ body: req.body, query: req.query, params: req.params });
      next();
    } catch (err) {
      if (err instanceof ZodError) {
        return res.status(400).json({
          error: "Validation failed",
          details: err.errors.map((e) => ({
            field: e.path.join("."),
            message: e.message,
          })),
        });
      }
      next(err);
    }
  };
}
