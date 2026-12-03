import { createHash, randomBytes, randomUUID } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import type { InferSelectModel } from "drizzle-orm";
import { eq } from "drizzle-orm";
import type { Request, Response } from "express";
import type { UploadedFile } from "express-fileupload";
import { StatusCodes } from "http-status-codes";
import { jwtConfig } from "@/config";
import { db } from "@/database";
import { cookie } from "@/framework/support/cookie";
import { jwt } from "@/framework/support/jwt";
import type { roles } from "../database/models/role";
import { refreshTokens, type users } from "../database/models/user";

type SanitizableUser = InferSelectModel<typeof users> & {
	role?: InferSelectModel<typeof roles> | null;
};

export function sanitizeUser(user: SanitizableUser) {
	return {
		id: user.id,
		name: user.name,
		email: user.email,
		image: user.image ?? null,
		emailVerifiedAt: user.emailVerifiedAt ? String(user.emailVerifiedAt) : null,
		roleId: user.roleId ?? null,
		role: user.role || null,
		createdAt: user.createdAt ? String(user.createdAt) : null,
		updatedAt: user.updatedAt ? String(user.updatedAt) : null,
	};
}

export const userUploadRoot = path.resolve(
	process.cwd(),
	"src/storage/uploads",
);

export const userUploadDir = path.join(userUploadRoot, "users");

const ALLOWED_IMAGE_MIMES: Record<string, string> = {
	"image/jpeg": ".jpg",
	"image/png": ".png",
	"image/webp": ".webp",
	"image/gif": ".gif",
};

export const MAX_IMAGE_SIZE = 2 * 1024 * 1024;

export async function saveUserImage(file: UploadedFile): Promise<string> {
	const extension = ALLOWED_IMAGE_MIMES[file.mimetype];
	if (!extension) {
		throw {
			status: StatusCodes.UNPROCESSABLE_ENTITY,
			message: "Only jpeg, png, webp or gif images are allowed",
			errors: {
				formErrors: [],
				fieldErrors: { image: ["Invalid image type"] },
			},
		};
	}

	if (file.size > MAX_IMAGE_SIZE) {
		throw {
			status: StatusCodes.UNPROCESSABLE_ENTITY,
			message: "Image must not exceed 2MB",
			errors: { formErrors: [], fieldErrors: { image: ["Image too large"] } },
		};
	}

	await fs.mkdir(userUploadDir, { recursive: true });

	const filename = `${Date.now()}-${randomUUID()}${extension}`;
	const destination = path.join(userUploadDir, filename);

	await file.mv(destination);

	return `/uploads/users/${filename}`;
}

export async function deleteUserImage(imageUrl?: string | null) {
	if (!imageUrl) return;

	const relative = imageUrl.replace(/^\/uploads\//, "");
	const absolute = path.resolve(userUploadRoot, relative);

	if (!absolute.startsWith(path.resolve(userUploadRoot))) {
		return;
	}

	try {
		await fs.unlink(absolute);
	} catch {
		// ignore missing files
	}
}

// make tokens
export function makeResetToken() {
	return randomBytes(4).toString("hex");
}

export function makeEmailVerificationToken() {
	return randomBytes(4).toString("hex");
}

// verify tokens
export function hashResetToken(token: string) {
	return createHash("sha256").update(token).digest("hex");
}

export function hashEmailVerificationToken(token: string) {
	return createHash("sha256").update(token).digest("hex");
}

export async function revokeCurrentRefreshToken(req: Request) {
	const token = await cookie.getRefresh(req);
	if (!token) return;

	const payload = jwt.verifyToken(token, "refresh");
	if (payload?.jti) {
		await db
			.delete(refreshTokens)
			.where(eq(refreshTokens.jti, payload.jti as string));
	}
}

type UserWithRole = InferSelectModel<typeof users> & {
	role: {
		id: number;
		name: string;
	} | null;
};

export async function issueTokens(
	res: Response,
	user: UserWithRole,
	options?: { remember?: boolean },
) {
	const remember = !!options?.remember;
	const refreshExpiry = remember
		? jwtConfig.refreshRememberExpirySeconds
		: jwtConfig.refreshExpirySeconds;
	const role = user.role || null;
	const accessToken = jwt.generateToken(
		{
			id: user.id,
			email: user.email,
			roleId: role?.id ?? null,
			role: role?.name ?? null,
			remember,
		},
		"access",
	);
	const refreshToken = jwt.generateToken(
		{
			id: user.id,
			email: user.email,
			roleId: role?.id ?? null,
			role: role?.name ?? null,
			remember,
		},
		"refresh",
		refreshExpiry,
	);

	if (refreshToken.jti) {
		await db.insert(refreshTokens).values({
			userId: user.id,
			jti: refreshToken.jti,
			revoked: false,
			expiresAt: new Date(refreshToken.exp * 1000),
		});
	}

	cookie.setAuth(res, accessToken.token);
	cookie.setRefresh(res, refreshToken.token, refreshExpiry);

	return { accessToken: accessToken.token, refreshToken: refreshToken.token };
}
