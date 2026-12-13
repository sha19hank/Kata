import { Router } from 'express';
import {
  changePasswordHandler,
  getMyProfileHandler,
  updateMyProfileHandler,
} from '../controllers/user.controller';
import { authenticate } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { changePasswordSchema, updateProfileSchema } from '../validators/user.validator';

export const userRouter = Router();

userRouter.use(authenticate);

userRouter.get('/me', getMyProfileHandler);
userRouter.put('/me', validateBody(updateProfileSchema), updateMyProfileHandler);
userRouter.put('/me/password', validateBody(changePasswordSchema), changePasswordHandler);

