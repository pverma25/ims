import mongoose from "mongoose";

const InternStatusSchema = new mongoose.Schema(
  {
    intern: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    status: {
      type: String,
      enum: ["TODO", "IN_PROGRESS", "SUBMITTED", "CHANGES_REQUESTED", "COMPLETED"],
      default: "TODO",
    },
    completedAt: { type: Date, default: null },
  },
  { _id: false }
);

const RemarkSchema = new mongoose.Schema(
  {
    by: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    text: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const TaskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    priority: {
      type: String,
      enum: ["LOW", "MEDIUM", "HIGH"],
      default: "MEDIUM",
    },
    deadline: { type: Date, default: null }, // optional
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      default: null,
    },
    // Many-to-many: one task → many interns, each with their own status
    assignedTo: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
    internStatuses: [InternStatusSchema],
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    remarks: [RemarkSchema],
    overallRemark: { type: String, default: "" },
  },
  {
    timestamps: true,
  }
);

TaskSchema.index({ "assignedTo": 1 });
TaskSchema.index({ project: 1 });
TaskSchema.index({ createdBy: 1 });
TaskSchema.index({ deadline: 1 });

export default mongoose.models.Task || mongoose.model("Task", TaskSchema);
