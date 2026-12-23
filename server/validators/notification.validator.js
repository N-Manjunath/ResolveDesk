import { objectIdParam, paginationRules } from './common.js';

export const listNotificationRules = paginationRules;
export const markReadRules = [objectIdParam()];