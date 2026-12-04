
import { Router } from "express";
import { authenticate } from "../../middleware/authenticate.js";
import {
  createLeadHandler,
  listLeadsHandler,
  getLeadHandler,
  updateLeadHandler,
  deleteLeadHandler,
} from "./lead.controller.js";

const router = Router();

router.use(authenticate);

router.post("/", createLeadHandler);
router.get("/", listLeadsHandler);
router.get("/:id", getLeadHandler);
router.patch("/:id", updateLeadHandler);
router.delete("/:id", deleteLeadHandler);

export default router;
