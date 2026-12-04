import { Router } from "express";
import { authenticate } from "../../middleware/authenticate.js";
import * as controller from "./opportunity.controller.js";

const router = Router();
router.use(authenticate);

router.post("/", controller.create);
router.get("/", controller.list);
router.get("/:id", controller.get);
router.patch("/:id", controller.update);
router.delete("/:id", controller.remove);

export default router;