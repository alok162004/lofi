import { Router } from "express";
import { authRateLimit } from "@/middleware/rateLimit.middleware";
import {
  register,
  login,
  logout,
  getMe,
  updateBusiness,
} from "@/controllers/auth.controller";
import { authenticate, requireRole } from "@/middleware/auth.middleware";

const router = Router();

router.post("/register", authRateLimit, register);
router.post("/login", authRateLimit, login);
router.post("/logout", logout);
router.get("/me", authenticate, getMe);
router.put("/business", authenticate, requireRole("OWNER", "ADMIN"), updateBusiness);

export default router;
