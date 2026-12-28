import type { Role } from '../types';
import type { Page } from './router';

// The pages each role works with. The server refuses the data of the other pages too.
export const PAGES_FOR: Record<Role, Page[]> = {
  admin: ['dashboard', 'orders', 'buyers', 'production', 'quality'],
  merchandiser: ['dashboard', 'orders', 'buyers'],
  production: ['dashboard', 'orders', 'production', 'quality'],
  viewer: ['dashboard', 'orders'],
};
