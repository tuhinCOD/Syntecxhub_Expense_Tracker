import { Router } from "express";
import fileUpload from "express-fileupload";
import { authenticate } from "@/middlewares/auth.js";
import {
	forgotPassword,
	login,
	logout,
	me,
	refreshToken,
	register,
	resetPassword,
	resetPasswordByToken,
	updateProfile,
	verifyEmail,
	verifyResetOtp,
} from "@/modules/auth/controllers/auth.controller.js";
import { MAX_IMAGE_SIZE } from "@/modules/auth/controllers/auth.helpers.js";

const router = Router();

const uploadMiddleware = fileUpload({
	createParentPath: true,
	limits: {
		fileSize: MAX_IMAGE_SIZE,
	},
	abortOnLimit: false,
});

router.post("/register", register);
router.post("/login", login);
router.get("/me", authenticate, me);
router.put("/profile", authenticate, uploadMiddleware, updateProfile);
router.post("/logout", logout);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", authenticate, resetPassword);
router.post("/verify-email", verifyEmail);
router.post("/verify-reset-otp", verifyResetOtp);
router.post("/reset-password-by-token", resetPasswordByToken);
router.post("/refresh-token", refreshToken);

export default router;
