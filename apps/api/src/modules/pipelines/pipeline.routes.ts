import { Router } from "express";
import { authenticate } from "../../middleware/authenticate.js";
import { authorize } from "../../middleware/authorize.js";
import * as controller from "./pipeline.controller.js";

const router = Router();
router.use(authenticate);

router.get("/", controller.list);
router.get("/:id", controller.get);
router.post("/", authorize("CRM_ADMIN", "SALES_MANAGER"), controller.create);
router.patch("/:id", authorize("CRM_ADMIN", "SALES_MANAGER"), controller.update);
router.delete("/:id", authorize("CRM_ADMIN"), controller.remove);

export default router;