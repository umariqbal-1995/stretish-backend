import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../../config/prisma';
import { env } from '../../config/env';
import { AppError, UnauthorizedError } from '../../utils/errors';

export async function login(phone: string, password: string) {
  const user = await prisma.user.findUnique({ where: { phone } });
  if (!user || !user.isActive) throw new UnauthorizedError('Invalid credentials');

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) throw new UnauthorizedError('Invalid credentials');

  const token = jwt.sign(
    { id: user.id, role: user.role, name: user.name },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'] }
  );

  return {
    token,
    user: { id: user.id, name: user.name, role: user.role, phone: user.phone },
  };
}

export async function verifyManagerPin(pin: string): Promise<boolean> {
  if (pin !== env.MANAGER_PIN) throw new AppError('Invalid manager PIN', 403);
  return true;
}
