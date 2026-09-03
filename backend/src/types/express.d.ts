// Augments Express's Request type so req.user is known to TypeScript
// after the auth middleware runs. Without this, every controller that
// reads req.user would fail to compile.
import "express";

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        email: string;
        role: string;
      };
    }
  }
}

export {};
