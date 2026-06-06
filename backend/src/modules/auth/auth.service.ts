import bcrypt from 'bcryptjs';
import jwt, { type Secret, type SignOptions } from 'jsonwebtoken';
import prisma from '../../config/database.js';
import { ConflictError, UnauthorizedError } from '../../errors/index.js';
import { logger } from '../../utils/logger.js';
import type { RegisterInput, LoginInput } from '../../dto/auth.dto.js';

export class AuthService {
  /**
   * Register a new user.
   * Hashes password, creates user record, returns userId.
   */
  async register(input: RegisterInput): Promise<{ userId: string }> {
    // Check if user already exists
    const existing = await prisma.user.findUnique({
      where: { email: input.email },
    });

    if (existing) {
      throw new ConflictError('User with this email already exists');
    }

    // Hash password
    const salt = await bcrypt.genSalt(12);
    const passwordHash = await bcrypt.hash(input.password, salt);

    // Create user
    const user = await prisma.user.create({
      data: {
        email: input.email,
        passwordHash,
      },
    });

    logger.info(`User registered: ${user.id}`);
    return { userId: user.id };
  }

  /**
   * Login an existing user.
   * Verifies password, returns signed JWT token.
   */
  async login(input: LoginInput): Promise<{ token: string; userId: string }> {
    // Find user
    const user = await prisma.user.findUnique({
      where: { email: input.email },
    });

    if (!user) {
      throw new UnauthorizedError('Invalid email or password');
    }

    // Verify password
    const isValid = await bcrypt.compare(input.password, user.passwordHash);
    if (!isValid) {
      throw new UnauthorizedError('Invalid email or password');
    }

    // Sign JWT
    const secret: Secret = process.env['JWT_SECRET'] || 'fallback-secret';
    const options: SignOptions = {
      expiresIn: (process.env['JWT_EXPIRES_IN'] || '7d') as string & SignOptions['expiresIn'],
    };
    const token = jwt.sign(
      { userId: user.id, email: user.email },
      secret,
      options,
    );

    logger.info(`User logged in: ${user.id}`);
    return { token, userId: user.id };
  }
}

export const authService = new AuthService();
