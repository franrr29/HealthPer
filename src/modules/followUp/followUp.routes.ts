import { Router } from "express";
import { authMiddle } from "../../middleware/auth.middleware";
import { getFollowUps, patchFollowUp, postFollowUp } from "./followUp.controller";

const router = Router();

router.get("/", authMiddle, getFollowUps);
router.post("/", authMiddle, postFollowUp);
router.patch("/:id", authMiddle, patchFollowUp);

export default router;
