
import { Router } from "express";
import { authenticate } from "../../middleware/authenticate.js";
import { leadScoringQueue } from "../../lib/queue.js";
import prisma from "../../lib/prisma.js";

const router = Router();

router.post("/score-lead/:id", authenticate, async (req, res) => {
  try {
    const id = Array.isArray(req.params.id)
      ? req.params.id[0]
      : req.params.id;

    const lead = await prisma.lead.findUnique({
      where: { id },
    });

    if (!lead) {
      res.status(404).json({
        success: false,
        message: "Lead not found",
      });
      return;
    }

    const job = await leadScoringQueue.add(
      "score-lead",
      { leadId: id },
      { jobId: `lead-score-${id}` }
    );

    res.status(202).json({
      success: true,
      message: "Lead scoring job queued",
      jobId: job.id,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Unable to queue lead scoring",
    });
  }
});

export default router;
