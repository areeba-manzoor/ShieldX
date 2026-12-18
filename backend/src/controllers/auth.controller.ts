import { Response } from "express";
import { supabase } from "../config/supabase.js";
import pool from "../config/database.js";
import { AuthenticatedRequest } from "../middleware/auth.middleware.js";

export const register = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { email, password, full_name } = req.body;

    if (!email || !password || !full_name) {
      return res
        .status(400)
        .json({ error: "email, password, and full_name are required" });
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    });

    if (error || !data.user) {
      console.error("[auth.register] Supabase signUp failed:", error);
      return res
        .status(400)
        .json({ error: error?.message || "Registration failed" });
    }

    await pool.query(
      `INSERT INTO public.users (id, full_name, email, role)
       VALUES ($1, $2, $3, 'user')
       ON CONFLICT (id) DO NOTHING`,
      [data.user.id, full_name, email]
    );

    return res.status(201).json({
      message: "Registered successfully",
      user: {
        id: data.user.id,
        email: data.user.email,
        full_name,
      },
      session: data.session,
    });
  } catch (error: unknown) {
    console.error("[auth.register] Registration or database operation failed:", error);
    return res.status(500).json({ error: "Registration failed" });
  }
};

export const login = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "email and password are required" });
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error || !data.user) {
      console.error("[auth.login] Supabase signIn failed:", error);
      return res.status(401).json({ error: error?.message || "Invalid credentials" });
    }

    return res.status(200).json({
      message: "Login successful",
      user: {
        id: data.user.id,
        email: data.user.email,
      },
      session: data.session,
    });
  } catch (error: unknown) {
    console.error("[auth.login] Login failed:", error);
    return res.status(500).json({ error: "Login failed" });
  }
};

export const me = async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const result = await pool.query(
      `SELECT id, full_name, email, role, created_at
       FROM public.users
       WHERE id = $1`,
      [req.user.id]
    );

    return res.status(200).json({
      user: result.rows[0] || req.user,
    });
  } catch (error: unknown) {
    console.error("[auth.me] Failed to fetch profile:", error);
    return res.status(500).json({ error: "Failed to fetch profile" });
  }
};