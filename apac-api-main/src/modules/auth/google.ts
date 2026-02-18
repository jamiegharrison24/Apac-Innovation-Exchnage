import { OAuth2Client } from "google-auth-library";
import jwt from "jsonwebtoken";
import type { RequestHandler } from "express";
import prisma from "../../prisma/client";
import { v4 as uuidv4 } from "uuid";

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// This should be set in your .env
// e.g. JWT_SECRET=superlongrandomsecret
const JWT_SECRET = process.env.JWT_SECRET || "dev_secret";

export const handleGoogleAuth: RequestHandler = async (req, res) => {
  const { idToken } = req.body;
  if (!idToken) {
    res.status(400).json({ error: "Missing ID Token" });
    return;
  }

  try {
    const ticket = await client.verifyIdToken({
      idToken,
      audience: process.env.GOOGLE_CLIENT_ID!,
    });
    const payload = ticket.getPayload();
    if (!payload) throw new Error("Invalid token");

    console.log("name", payload);
    const email = payload.email || "";

    // You should look up/create the user in your DB here
    // if user exists, return their info and a JWT for your app
    // if not, create a new user and return their info and a JWT

    const existing = await prisma.user.findUnique({ where: { email: payload.email } });
    console.log("existing user", existing);
    if (existing) {
      // User exists, return their info and a JWT
      const token = jwt.sign({ userId: existing.id, email: existing.email }, JWT_SECRET as string, {
        expiresIn: "1h",
      });
      return res.json({ user: existing, token });
    } else {
      // Create new user
      const verificationToken = uuidv4();
      const user = await prisma.user.create({
        data: {
          email,
          password: "null",
          verificationToken,
          emailVerified: payload.email_verified || false,
          profileImageUrl: payload.picture,
          firstName: payload.given_name,
          lastName: payload.family_name,
        },
      });
      const token = jwt.sign({ userId: user.id, email: user.email }, JWT_SECRET as string, {
        expiresIn: "1h",
      });
      return res.json({ user, token });
    }
  } catch (err) {
    console.error("Google auth error:", err);
    res.status(401).json({ error: "Token verification failed" });
  }
};
