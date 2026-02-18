import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../../prisma/client';
import { v4 as uuidv4 } from 'uuid';
import nodemailer from 'nodemailer';
import { validatePasswordStrength } from '../../utils/password';
import { devVerificationStore } from '../dev/verification.store';
import { BACKEND_BASE_URL } from '../../config/config'

export const register = async ({ email, password }: { email: string; password: string }) => {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) throw { status: 409, message: 'Email already registered' };

  if (!validatePasswordStrength(password)) {
    throw { status: 400, message: 'Password does not meet complexity requirements' };
  }

  const hashed = await bcrypt.hash(password, 10);
  const verificationToken = uuidv4();

  const user = await prisma.user.create({
    data: {
      email,
      password: hashed,
      verificationToken,
    },
  });

  await sendVerificationEmail(email, verificationToken);

  return { id: user.id, email: user.email, message: 'Registration successful. Please check your email inbox and spam to verify your account.', };
};

const sendVerificationEmail = async (email: string, token: string) => {
  // In development, store the token instead of sending email
  if (process.env.NODE_ENV === 'development') {
    devVerificationStore.addVerification(email, token);
    console.log(`[DEV] Verification token stored for ${email}`);
    return;
  }

  const verificationUrl = `${BACKEND_BASE_URL}/api/auth/verify-email?token=${token}`; // TODO: Potentially update link to point to frontend

  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.GMAIL_USER, 
      pass: process.env.GMAIL_APP_PASSWORD,
    },
  });

  await transporter.sendMail({
    from: process.env.GMAIL_USER,
    to: email,
    subject: 'Verify your email',
    html: `<p>Please verify your email by clicking <a href="${verificationUrl}">here</a>.</p>`, // TODO: Potentially update link to point to frontend
  });
};

export const login = async ({ email, password }: { email: string; password: string }) => {
  const user = await prisma.user.findUnique({ where: { email } });

  if (!user) {
    throw { status: 401, message: 'Invalid credentials' };
  }

  // Check if password matches
  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw { status: 401, message: 'Invalid credentials' };
  }

  // Check if email is verified
  if (!user.emailVerified) {
    throw { status: 403, message: 'Please verify your email before logging in' };
  }

  const token = jwt.sign(
    { userId: user.id, email: user.email },
    process.env.JWT_SECRET as string,
    { expiresIn: '1h' }
  );

  return token;
};

export const getAuthUserStatusService = async (userId: string) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      emailVerified: true,
      profileCompletionPercentage: true,
      onboardingCompleted: true,
    },
  });

  if (!user) {
    return null;
  }

  return {
    id: user.id,
    email: user.email,
    isEmailVerified: user.emailVerified,
    onboardingCompleted: user.onboardingCompleted,
    profileCompletionPercentage: user.profileCompletionPercentage,
  };
};