import { NextFunction, Request, Response } from 'express';
import { UserService } from '../services/user.service';
import { sendSuccess } from '../utils/response';

const userService = new UserService();

export async function getMyProfileHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const result = await userService.getMyProfile(req.user!.id);
    sendSuccess(res, result, 200);
  } catch (err) {
    next(err);
  }
}

export async function updateMyProfileHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const result = await userService.updateMyProfile(req.user!.id, req.body);
    sendSuccess(res, result, 200);
  } catch (err) {
    next(err);
  }
}

export async function changePasswordHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    await userService.changePassword(req.user!.id, req.body);
    sendSuccess(res, { message: 'Password updated successfully' }, 200);
  } catch (err) {
    next(err);
  }
}

