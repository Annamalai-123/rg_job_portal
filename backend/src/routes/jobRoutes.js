const express = require("express");
const router = express.Router();
const { authenticateToken } = require("../middleware/authMiddleware");
const { requireRole } = require("../middleware/roleMiddleware");
const {
  createJob,
  getJobs,
  updateJobStatus,
} = require("../controllers/jobController");

// GET /api/jobs
// ADMIN receives all jobs; DESIGNER receives only jobs assigned to them.
router.get(
  "/",
  authenticateToken,
  requireRole("ADMIN", "DESIGNER"),
  getJobs
);

// POST /api/jobs
// ADMIN creates and assigns a job to a Designer.
router.post("/", authenticateToken, requireRole("ADMIN"), createJob);

// PATCH /api/jobs/:id/status
// DESIGNER updates status on their assigned jobs (ADMIN also permitted).
router.patch(
  "/:id/status",
  authenticateToken,
  requireRole("ADMIN", "DESIGNER"),
  updateJobStatus
);

module.exports = router;

