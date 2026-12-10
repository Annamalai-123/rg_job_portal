const mongoose = require("mongoose");
const { Job, VALID_PRIORITIES, VALID_STATUSES } = require("../models/Job");
const User = require("../models/User");

const formatJob = (job) => ({
  id: job._id,
  title: job.title,
  description: job.description,
  priority: job.priority,
  status: job.status,
  dueDate: job.dueDate,
  assignedTo: job.assignedTo
    ? {
        id: job.assignedTo._id,
        name: job.assignedTo.name,
        email: job.assignedTo.email,
        status: job.assignedTo.status,
      }
    : null,
  createdBy: job.createdBy
    ? {
        id: job.createdBy._id,
        name: job.createdBy.name,
        email: job.createdBy.email,
      }
    : null,
  createdAt: job.createdAt,
  updatedAt: job.updatedAt,
});

const populateJob = (query) =>
  query
    .populate("assignedTo", "_id name email status")
    .populate("createdBy", "_id name email");

// ---------------------------------------------------------------------------
// createJob
// POST /api/jobs
// Protected: ADMIN only
// ---------------------------------------------------------------------------
const createJob = async (req, res) => {
  try {
    const { title, description, assignedTo, priority, dueDate } = req.body;

    if (!title || !title.toString().trim()) {
      return res.status(400).json({
        success: false,
        message: "Job title is required.",
      });
    }

    if (!assignedTo || !mongoose.Types.ObjectId.isValid(assignedTo)) {
      return res.status(400).json({
        success: false,
        message: "A valid designer must be selected.",
      });
    }

    const designer = await User.findById(assignedTo);
    if (!designer || designer.role !== "DESIGNER") {
      return res.status(404).json({
        success: false,
        message: "Assigned designer not found.",
      });
    }

    if (designer.status === "INACTIVE") {
      return res.status(400).json({
        success: false,
        message: "Cannot assign a job to an inactive designer.",
      });
    }

    const resolvedPriority = priority ? priority.toString().toUpperCase() : "MEDIUM";
    if (!VALID_PRIORITIES.includes(resolvedPriority)) {
      return res.status(400).json({
        success: false,
        message: `priority must be one of: ${VALID_PRIORITIES.join(", ")}.`,
      });
    }

    let parsedDueDate = null;
    if (dueDate) {
      parsedDueDate = new Date(dueDate);
      if (Number.isNaN(parsedDueDate.getTime())) {
        return res.status(400).json({
          success: false,
          message: "Invalid due date.",
        });
      }
    }

    const createdJob = await Job.create({
      title: title.toString().trim(),
      description: description ? description.toString().trim() : "",
      assignedTo: designer._id,
      createdBy: req.user.userId,
      priority: resolvedPriority,
      status: "PENDING",
      dueDate: parsedDueDate,
    });

    const populatedJob = await populateJob(Job.findById(createdJob._id));

    return res.status(201).json({
      success: true,
      message: "Job created and assigned successfully.",
      data: formatJob(populatedJob),
    });
  } catch (error) {
    console.error("createJob error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

// ---------------------------------------------------------------------------
// getJobs
// GET /api/jobs
// Protected: ADMIN (all jobs) or DESIGNER (only jobs assigned to them)
// ---------------------------------------------------------------------------
const getJobs = async (req, res) => {
  try {
    const filter =
      req.user.role === "DESIGNER" ? { assignedTo: req.user.userId } : {};

    const jobs = await populateJob(Job.find(filter)).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: jobs.length,
      data: jobs.map(formatJob),
    });
  } catch (error) {
    console.error("getJobs error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

// ---------------------------------------------------------------------------
// updateJobStatus
// PATCH /api/jobs/:id/status
// Protected: DESIGNER (only their assigned jobs) or ADMIN
// ---------------------------------------------------------------------------
const updateJobStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid job ID.",
      });
    }

    const resolvedStatus = status ? status.toString().toUpperCase() : "";
    if (!VALID_STATUSES.includes(resolvedStatus)) {
      return res.status(400).json({
        success: false,
        message: `status must be one of: ${VALID_STATUSES.join(", ")}.`,
      });
    }

    const job = await Job.findById(id);
    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found.",
      });
    }

    if (
      req.user.role === "DESIGNER" &&
      job.assignedTo.toString() !== req.user.userId
    ) {
      return res.status(403).json({
        success: false,
        message: "Access denied. You can only update jobs assigned to you.",
      });
    }

    job.status = resolvedStatus;
    await job.save();

    const populatedJob = await populateJob(Job.findById(job._id));

    return res.status(200).json({
      success: true,
      message: "Job status updated successfully.",
      data: formatJob(populatedJob),
    });
  } catch (error) {
    console.error("updateJobStatus error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

module.exports = { createJob, getJobs, updateJobStatus };

