import type { Request, Response } from "express";
import {
  registerUser,
  loginUser,
  refreshSession,
  logoutUser,
} from "./auth.service.js";
import { registerSchema, loginSchema } from "./auth.validation.js";

const COOKIE_NAME = "clientsphere_refresh";

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/api/v1/auth",
};

function setRefreshCookie(res: Response, token: string) {
  res.cookie(COOKIE_NAME, token, {
    ...cookieOptions,
    maxAge: Number(process.env.JWT_REFRESH_DAYS || 7) * 86400000,
  });
}

function clearRefreshCookie(res: Response) {
  res.clearCookie(COOKIE_NAME, cookieOptions);
}

export async function register(req: Request, res: Response) {
  try {
    const data = registerSchema.parse(req.body);
    const session = await registerUser(data);

    setRefreshCookie(res, session.refreshToken);

    return res.status(201).json({
      success: true,
      accessToken: session.accessToken,
      user: session.user,
    });
  } catch (error) {
    if (error instanceof Error && error.message === "EMAIL_ALREADY_EXISTS") {
      return res.status(409).json({
        success: false,
        message: "Email is already registered",
      });
    }

    if (error instanceof Error && "issues" in error) {
      return res.status(400).json({
        success: false,
        message: "Invalid registration data",
        errors: error.issues,
      });
    }

    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Registration failed",
    });
  }
}

export async function login(req: Request, res: Response) {
  try {
    const data = loginSchema.parse(req.body);
    const session = await loginUser(data.email, data.password);

    setRefreshCookie(res, session.refreshToken);

    return res.status(200).json({
      success: true,
      accessToken: session.accessToken,
      user: session.user,
    });
  } catch (error) {
    if (error instanceof Error && error.message === "INVALID_CREDENTIALS") {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    if (error instanceof Error && "issues" in error) {
      return res.status(400).json({
        success: false,
        message: "Invalid login data",
      });
    }

    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Login failed",
    });
  }
}

export async function refresh(req: Request, res: Response) {
  try {
    const token = req.cookies?.[COOKIE_NAME];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Refresh token missing",
      });
    }

    const session = await refreshSession(token);

    setRefreshCookie(res, session.refreshToken);

    return res.status(200).json({
      success: true,
      accessToken: session.accessToken,
      user: session.user,
    });
  } catch (error) {
    clearRefreshCookie(res);

    return res.status(401).json({
      success: false,
      message: "Invalid or expired refresh token",
    });
  }
}

export async function logout(req: Request, res: Response) {
  try {
    await logoutUser(req.cookies?.[COOKIE_NAME]);
    clearRefreshCookie(res);

    return res.status(200).json({
      success: true,
      message: "Logged out successfully",
    });
  } catch (error) {
    console.error(error);
    clearRefreshCookie(res);

    return res.status(500).json({
      success: false,
      message: "Logout failed",
    });
  }
}