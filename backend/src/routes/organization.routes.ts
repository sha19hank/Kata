import { Router } from 'express';
import {
  addMemberHandler,
  assignCoAdminHandler,
  blockMemberHandler,
  createOrganizationHandler,
  followOrganizationHandler,
  getMyOrganizationsHandler,
  getOrganizationByCodeHandler,
  getOrganizationDetailsHandler,
  removeMemberHandler,
  unblockMemberHandler,
} from '../controllers/organization.controller';
import { authenticate } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import {
  addMemberSchema,
  assignCoAdminSchema,
  createOrganizationSchema,
  followOrganizationSchema,
} from '../validators/organization.validator';

export const organizationRouter = Router();

organizationRouter.use(authenticate);

organizationRouter.get('/me', getMyOrganizationsHandler);
organizationRouter.get('/:orgCode/details', getOrganizationDetailsHandler);
organizationRouter.get('/:orgCode', getOrganizationByCodeHandler);
organizationRouter.post('/', validateBody(createOrganizationSchema), createOrganizationHandler);
organizationRouter.post(
  '/:orgCode/follow',
  validateBody(followOrganizationSchema),
  followOrganizationHandler,
);
organizationRouter.post(
  '/:id/co-admins',
  validateBody(assignCoAdminSchema),
  assignCoAdminHandler,
);
organizationRouter.post(
  '/:id/members',
  validateBody(addMemberSchema),
  addMemberHandler,
);
organizationRouter.post('/:id/members/:userId/block', blockMemberHandler);
organizationRouter.post('/:id/members/:userId/unblock', unblockMemberHandler);
organizationRouter.delete('/:id/members/:userId', removeMemberHandler);
