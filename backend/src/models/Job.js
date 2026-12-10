const mongoose = require("mongoose");

const VALID_PRIORITIES = ["LOW", "MEDIUM", "HIGH"];
const VALID_STATUSES = ["PENDING", "IN_PROGRESS", "COMPLETED"];

/**
 * Job Schema
 *
 * Represents a design task created by an Admin and assigned to a Designer.
 */
const jobSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      trim: true,
      default: "",
    },

    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    priority: {
      type: String,
      enum: VALID_PRIORITIES,
      default: "MEDIUM",
    },

    status: {
      type: String,
      enum: VALID_STATUSES,
      default: "PENDING",
    },

    dueDate: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

const Job = mongoose.model("Job", jobSchema);

module.exports = { Job, VALID_PRIORITIES, VALID_STATUSES };

