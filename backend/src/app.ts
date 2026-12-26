import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { env } from "./config/env";
import routes from "./routes";
import { errorHandler } from "./middleware/error.middleware";

export const app = express();

app.use(helmet());

// Only allow the known frontend origin to call this API with
// credentials — prevents arbitrary websites from making authenticated
// requests on a user's behalf.
app.use(cors({ origin: env.clientOrigin, credentials: true }));
app.use(express.json());
app.use(cookieParser());

// The session cookie is sent automatically by the browser, so refuse
// state-changing requests that another site or port initiated (CSRF).
app.use((req, res, next) => {
  const origin = req.headers.origin;
  const safe = ["GET", "HEAD", "OPTIONS"].includes(req.method);
  if (!safe && origin && origin !== env.clientOrigin) {
    return res.status(403).json({ error: "Origin not allowed" });
  }
  next();
});

app.get("/health", (_req, res) => res.status(200).json({ status: "ok" }));

app.use("/api", routes);

// 404 for anything that didn't match a route above.
app.use((_req, res) => res.status(404).json({ error: "Not found" }));

// Must be registered last: Express only treats a 4-arg function as an
// error handler.
app.use(errorHandler);
