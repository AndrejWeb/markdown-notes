import jwt from 'jsonwebtoken';
import { User, IUser } from '../models/User';
import { env } from '../config/env';

function generateToken(user: IUser): string {
  return jwt.sign({ id: user._id, email: user.email }, env.JWT_SECRET, {
    expiresIn: '7d',
  });
}

function sanitizeUser(user: IUser) {
  const obj = user.toJSON();
  delete obj.password;
  return obj;
}

export class AuthService {
  static async register(name: string, email: string, password: string) {
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      const err: any = new Error('Email already registered');
      err.statusCode = 409;
      throw err;
    }

    const user = await User.create({ name, email: email.toLowerCase(), password });
    const token = generateToken(user);
    return { token, user: sanitizeUser(user) };
  }

  static async login(email: string, password: string) {
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      const err: any = new Error('Invalid email or password');
      err.statusCode = 401;
      throw err;
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      const err: any = new Error('Invalid email or password');
      err.statusCode = 401;
      throw err;
    }

    const token = generateToken(user);
    return { token, user: sanitizeUser(user) };
  }

  static async getProfile(userId: string) {
    const user = await User.findById(userId).select('-password');
    if (!user) {
      const err: any = new Error('User not found');
      err.statusCode = 404;
      throw err;
    }
    return user;
  }

  static async updateProfile(userId: string, data: { name?: string; email?: string }) {
    const user = await User.findByIdAndUpdate(userId, data, {
      new: true,
      runValidators: true,
    }).select('-password');
    if (!user) {
      const err: any = new Error('User not found');
      err.statusCode = 404;
      throw err;
    }
    return user;
  }
}
