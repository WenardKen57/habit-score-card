import { ZodError } from "zod";

export function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    next(err);
    return;
  }

  if (err instanceof ZodError) {
    res.status(400).json({
      error: "Validation failed",
      details: err.issues.map((issue) => ({
        path: issue.path.join("."),
        message: issue.message,
      })),
    });
    return;
  }

  if (err?.code === 11000) {
    res.status(409).json({ error: "Username is already taken" });
    return;
  }

  if (err?.name === "ValidationError") {
    res.status(400).json({
      error: "Validation failed",
      details: Object.values(err.errors).map((issue) => ({
        path: issue.path,
        message: issue.message,
      })),
    });
    return;
  }

  if (err?.type === "entity.parse.failed") {
    res.status(400).json({ error: "Invalid JSON" });
    return;
  }

  if (err?.type === "entity.too.large" || err?.status === 413) {
    res.status(413).json({ error: "Request is too large" });
    return;
  }

  console.error(err);
  res.status(500).json({ error: "Something went wrong" });
}
