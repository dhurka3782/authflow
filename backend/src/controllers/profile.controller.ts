import { Request, Response, NextFunction } from "express";
import * as userService from "../services/user.service";
import { AppError } from "../middleware/error.middleware";

export async function getProfileHandler(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) throw new AppError(401, "Authentication required");
    const user = await userService.findUserById(req.user.id);
    if (!user) throw new AppError(404, "User not found");
    res.status(200).json({ user: userService.sanitizeUser(user) });
  } catch (err) {
    next(err);
  }
}

export async function updateProfileHandler(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) throw new AppError(401, "Authentication required");
    const updated = await userService.updateUserName(req.user.id, req.body.name);
    res.status(200).json({ user: userService.sanitizeUser(updated) });
  } catch (err) {
    next(err);
  }
}
