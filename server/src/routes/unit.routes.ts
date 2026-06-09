import { Router, Response } from "express";
import { authenticate, AuthRequest } from "@/middleware/auth.middleware";
import { requireBusinessId } from "@/middleware/tenant.middleware";
import * as unit from "@/services/unit.service";
import { sendSuccess, sendError } from "@/utils/response";

const router = Router();
router.use(authenticate, requireBusinessId);

// GET /api/units — list all units for this business
router.get("/", async (req: AuthRequest, res: Response) => {
  try {
    const data = await unit.getAll(req.businessId!);
    return sendSuccess(res, data);
  } catch (err: any) {
    return sendError(res, err.message);
  }
});

// POST /api/units — create a new unit
router.post("/", async (req: AuthRequest, res: Response) => {
  try {
    const { name, abbreviation } = req.body;
    if (!name || !abbreviation) {
      return sendError(res, "name and abbreviation are required", 400);
    }
    const data = await unit.create(req.businessId!, { name, abbreviation });
    return sendSuccess(res, data, "Unit created", 201);
  } catch (err: any) {
    return sendError(res, err.message);
  }
});

// PUT /api/units/:id — update a unit
router.put("/:id", async (req: AuthRequest, res: Response) => {
  try {
    await unit.update(req.params.id as string, req.businessId!, req.body);
    return sendSuccess(res, null, "Unit updated");
  } catch (err: any) {
    return sendError(res, err.message);
  }
});

// DELETE /api/units/:id — delete a unit (blocks if items use it)
router.delete("/:id", async (req: AuthRequest, res: Response) => {
  try {
    await unit.remove(req.params.id as string, req.businessId!);
    return sendSuccess(res, null, "Unit deleted");
  } catch (err: any) {
    return sendError(res, err.message, 400);
  }
});

export default router;
