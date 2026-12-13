import { Router } from 'express';
import {
  assignCoAdminHandler,
  createOrganizationHandler,
  followOrganizationHandler,
  getMyOrganizationsHandler,
  getOrganizationByCodeHandler,
  getOrganizationDetailsHandler,
} from '../controllers/organization.controller';
import { authenticate } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import {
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
