import { Request, Response, NextFunction } from "express";
import { supabase } from "../config/supabase.js";

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email?: string;
  };
}

export const requireAuth = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ error: "Missing or invalid Authorization header" });
    }

    const token = authHeader.replace("Bearer ", "").trim();
    const { data, error } = await supabase.auth.getUser(token);

    if (error || !data.user || !data.user.email_confirmed_at) {
      return res.status(401).json({ error: "Invalid, expired, or unverified token" });
    }

    req.user = {
      id: data.user.id,
      email: data.user.email,
    };

    return next();
  } catch {
    return res.status(500).json({ error: "Authentication check failed" });
  }
};