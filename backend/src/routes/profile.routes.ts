import { Router } from "express";
import { getProfileHandler, updateProfileHandler } from "../controllers/profile.controller";
import { requireAuth } from "../middleware/auth.middleware";
import { validate } from "../middleware/validate.middleware";
import { updateProfileSchema } from "../schemas/auth.schema";

const router = Router();

router.get("/", requireAuth, getProfileHandler);
router.put("/", requireAuth, validate(updateProfileSchema), updateProfileHandler);

export default router;
