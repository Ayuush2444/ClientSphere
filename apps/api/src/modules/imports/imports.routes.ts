import { Router } from "express";
import multer from "multer";
import { authenticate } from "../../middleware/authenticate.js";
import { importLeads } from "./imports.service.js";

const router = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});

router.post(
  "/leads",
  authenticate,
  upload.single("file"),
  async (req, res) => {
    try {
      if (!req.file) {
        res.status(400).json({
          success: false,
          message: "Upload a CSV file using the file field",
        });
        return;
      }

      const result = await importLeads(
        req.file.buffer.toString("utf8"),
        req.auth!.userId
      );

      res.json({ success: true, data: result });
    } catch (error) {
      console.error(error);
      res.status(400).json({
        success: false,
        message: "CSV import failed",
      });
    }
  }
);

export default router;