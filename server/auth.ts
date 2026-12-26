import { Router, Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { queryOne } from './db.js';
import { addFailure, clearFailures, tooManyFailures } from './limit.js';

export type Role = 'admin' | 'merchandiser' | 'production' | 'viewer';

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export interface AuthRequest extends Request {
  user?: SessionUser;
}

// Roles stored in the database are mapped to the three roles this app uses.
function toAppRole(dbRole: string): Role | null {
  if (dbRole === 'super_admin') return 'admin';
  if (dbRole === 'merchandiser') return 'merchandiser';
  if (['production_planner', 'line_supervisor', 'qc_inspector'].includes(dbRole)) return 'production';
  if (dbRole === 'buyer_user') return null; // buyer accounts are not used in this app
  return 'viewer';
}

function jwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error('JWT_SECRET is not set');
  return secret;
}

// Checked when the email is unknown, so the answer takes the same time as for a wrong password
// and does not reveal which emails have an account.
const NO_USER_HASH = bcrypt.hashSync('no such user', 10);

export const authRouter = Router();

authRouter.post('/login', async (req: Request, res: Response) => {
  const email = String(req.body?.email ?? '').trim().toLowerCase();
  const password = String(req.body?.password ?? '');
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  const attempt = `${req.ip} ${email}`;
  if (tooManyFailures(attempt)) {
    return res.status(429).json({ error: 'Too many wrong passwords. Please try again in 15 minutes.' });
  }

  const user = await queryOne(
    'SELECT "id", "name", "email", "role", "passwordHash" FROM "User" WHERE LOWER("email") = $1',
    [email],
  );
  const matches = await bcrypt.compare(password, user?.passwordHash ?? NO_USER_HASH);
  if (!user || !matches) {
    addFailure(attempt);
    return res.status(401).json({ error: 'Wrong email or password' });
  }

  clearFailures(attempt);

  const role = toAppRole(user.role);
  if (!role) {
    return res.status(403).json({ error: 'This account type cannot sign in here' });
  }

  const sessionUser: SessionUser = { id: user.id, name: user.name, email: user.email, role };
  const token = jwt.sign(sessionUser, jwtSecret(), { expiresIn: '7d' });
  res.json({ token, user: sessionUser });
});

authRouter.get('/me', requireLogin, (req: AuthRequest, res: Response) => {
  res.json({ user: req.user });
});

// Reads the "Authorization: Bearer <token>" header and rejects the request if it is missing or invalid.
export function requireLogin(req: AuthRequest, res: Response, next: NextFunction) {
  const header = req.headers.authorization ?? '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (!token) return res.status(401).json({ error: 'Please sign in' });

  try {
    const { id, name, email, role } = jwt.verify(token, jwtSecret()) as SessionUser;
    req.user = { id, name, email, role };
    next();
  } catch {
    res.status(401).json({ error: 'Session expired, please sign in again' });
  }
}

// Allows the request only for the listed roles. Admin can do everything.
export function allow(...roles: Role[]) {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    const role = req.user?.role;
    if (role === 'admin' || (role && roles.includes(role))) return next();
    res.status(403).json({ error: 'You do not have permission for this action' });
  };
}
