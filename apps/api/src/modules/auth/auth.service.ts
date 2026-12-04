import bcrypt from "bcryptjs";
import jwt, { type SignOptions } from "jsonwebtoken";
import { createHash, randomBytes } from "node:crypto";
import prisma from "../../lib/prisma.js";

function requireSecret(name: string): string {
  const value = process.env[name];

  if (!value) {
    throw new Error(`${name} is missing from environment variables`);
  }

  return value;
}

const ACCESS_SECRET: string = requireSecret("JWT_ACCESS_SECRET");
const REFRESH_SECRET: string = requireSecret("JWT_REFRESH_SECRET");

const ACCESS_EXPIRES_IN = (
  process.env.JWT_ACCESS_EXPIRES_IN || "15m"
) as SignOptions["expiresIn"];

const REFRESH_DAYS = Number(process.env.JWT_REFRESH_DAYS || 7);

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

function createAccessToken(userId: string, roles: string[]) {
  return jwt.sign(
    { sub: userId, roles },
    ACCESS_SECRET,
    { expiresIn: ACCESS_EXPIRES_IN }
  );
}

async function issueRefreshToken(userId: string) {
  const token = randomBytes(48).toString("hex");

  await prisma.refreshToken.create({
    data: {
      tokenHash: hashToken(token),
      userId,
      expiresAt: new Date(Date.now() + REFRESH_DAYS * 86400000),
    },
  });

  return token;
}

async function createSession(user: {
  id: string;
  roles: { role: { name: string } }[];
}) {
  const roles = user.roles.map((item) => item.role.name);

  const accessToken = createAccessToken(user.id, roles);
  const refreshToken = await issueRefreshToken(user.id);

  return {
    accessToken,
    refreshToken,
    user: {
      id: user.id,
      roles,
    },
  };
}

export async function registerUser(data: {
  name: string;
  email: string;
  password: string;
}) {
  const existing = await prisma.user.findUnique({
    where: { email: data.email },
  });

  if (existing) {
    throw new Error("EMAIL_ALREADY_EXISTS");
  }

  const passwordHash = await bcrypt.hash(data.password, 12);

  const user = await prisma.$transaction(async (tx) => {
    const role = await tx.role.upsert({
      where: { name: "SALES_REP" },
      update: {},
      create: {
        name: "SALES_REP",
        description: "Sales representative",
      },
    });

    const createdUser = await tx.user.create({
      data: {
        name: data.name,
        email: data.email,
        passwordHash,
      },
    });

    await tx.userRole.create({
      data: {
        userId: createdUser.id,
        roleId: role.id,
      },
    });

    return tx.user.findUniqueOrThrow({
      where: { id: createdUser.id },
      include: {
        roles: {
          include: { role: true },
        },
      },
    });
  });

  return createSession(user);
}

export async function loginUser(email: string, password: string) {
  const user = await prisma.user.findUnique({
    where: { email },
    include: {
      roles: {
        include: { role: true },
      },
    },
  });

  if (!user || !user.isActive) {
    throw new Error("INVALID_CREDENTIALS");
  }

  const passwordMatches = await bcrypt.compare(
    password,
    user.passwordHash
  );

  if (!passwordMatches) {
    throw new Error("INVALID_CREDENTIALS");
  }

  return createSession(user);
}

export async function refreshSession(token: string) {
  const tokenHash = hashToken(token);

  const stored = await prisma.refreshToken.findUnique({
    where: { tokenHash },
    include: {
      user: {
        include: {
          roles: {
            include: { role: true },
          },
        },
      },
    },
  });

  if (
    !stored ||
    stored.revokedAt ||
    stored.expiresAt <= new Date() ||
    !stored.user.isActive
  ) {
    throw new Error("INVALID_REFRESH_TOKEN");
  }

  const newToken = randomBytes(48).toString("hex");

  const rotated = await prisma.$transaction(async (tx) => {
    const result = await tx.refreshToken.updateMany({
      where: {
        id: stored.id,
        revokedAt: null,
        expiresAt: { gt: new Date() },
      },
      data: { revokedAt: new Date() },
    });

    if (result.count !== 1) {
      throw new Error("INVALID_REFRESH_TOKEN");
    }

    await tx.refreshToken.create({
      data: {
        tokenHash: hashToken(newToken),
        userId: stored.userId,
        expiresAt: new Date(Date.now() + REFRESH_DAYS * 86400000),
      },
    });

    return true;
  });

  if (!rotated) {
    throw new Error("INVALID_REFRESH_TOKEN");
  }

  const roles = stored.user.roles.map((item) => item.role.name);

  return {
    accessToken: createAccessToken(stored.userId, roles),
    refreshToken: newToken,
    user: {
      id: stored.userId,
      roles,
    },
  };
}

export async function logoutUser(token?: string) {
  if (!token) return;

  await prisma.refreshToken.updateMany({
    where: {
      tokenHash: hashToken(token),
      revokedAt: null,
    },
    data: { revokedAt: new Date() },
  });
}

export function verifyAccessToken(token: string): {
  sub: string;
  roles: string[];
} {
  const payload = jwt.verify(token, ACCESS_SECRET);

  if (
    typeof payload === "string" ||
    typeof payload.sub !== "string" ||
    !Array.isArray(payload.roles) ||
    !payload.roles.every((role) => typeof role === "string")
  ) {
    throw new Error("Invalid access token payload");
  }

  return {
    sub: payload.sub,
    roles: payload.roles,
  };
}