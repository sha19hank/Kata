import { NextFunction, Request, Response } from 'express';
import { OrganizationService } from '../services/organization.service';
import { sendSuccess } from '../utils/response';

const orgService = new OrganizationService();

export async function createOrganizationHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const organization = await orgService.createOrganization(req.body, req.user!.id);
    sendSuccess(res, { organization }, 201);
  } catch (err) {
    next(err);
  }
}

export async function getMyOrganizationsHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const memberships = await orgService.getMyOrganizations(req.user!.id);
    sendSuccess(res, { memberships }, 200);
  } catch (err) {
    next(err);
  }
}

export async function getOrganizationByCodeHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const organization = await orgService.getByOrgCode(String(req.params.orgCode));
    sendSuccess(res, { organization }, 200);
  } catch (err) {
    next(err);
  }
}

export async function getOrganizationDetailsHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const details = await orgService.getOrganizationDetails(
      String(req.params.orgCode),
      req.user!,
    );
    sendSuccess(res, details, 200);
  } catch (err) {
    next(err);
  }
}

export async function followOrganizationHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const membership = await orgService.followOrganization(
      String(req.params.orgCode),
      req.user!.id,
      req.body,
    );
    sendSuccess(res, { membership }, 200);
  } catch (err) {
    next(err);
  }
}

export async function assignCoAdminHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const membership = await orgService.assignCoAdmin(
      String(req.params.id),
      req.user!,
      req.body,
    );
    sendSuccess(res, { membership }, 200);
  } catch (err) {
    next(err);
  }
}

export async function addMemberHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const membership = await orgService.addMember(
      String(req.params.id),
      req.user!,
      req.body,
    );
    sendSuccess(res, { membership }, 200);
  } catch (err) {
    next(err);
  }
}

export async function blockMemberHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const membership = await orgService.setMemberStatus(
      String(req.params.id),
      req.user!,
      String(req.params.userId),
      'BLOCKED',
    );
    sendSuccess(res, { membership }, 200);
  } catch (err) {
    next(err);
  }
}

export async function unblockMemberHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const membership = await orgService.setMemberStatus(
      String(req.params.id),
      req.user!,
      String(req.params.userId),
      'ACTIVE',
    );
    sendSuccess(res, { membership }, 200);
  } catch (err) {
    next(err);
  }
}

export async function removeMemberHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    await orgService.removeMember(
      String(req.params.id),
      req.user!,
      String(req.params.userId),
    );
    sendSuccess(res, { message: 'Member removed from organization' }, 200);
  } catch (err) {
    next(err);
  }
}
