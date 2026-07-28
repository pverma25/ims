import mongoose from "mongoose";

const SubmissionSchema = new mongoose.Schema(
  {
    content: { type: String, required: true, trim: true },
    link: { type: String, trim: true, default: "" },
    files: [{ type: String }], // Cloudinary URLs
    feedback: { type: String, trim: true, default: "" },
    task: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Task",
      required: true,
    },
    intern: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

SubmissionSchema.index({ task: 1, intern: 1 });
SubmissionSchema.index({ createdAt: -1 });

export default mongoose.models.Submission ||
  mongoose.model("Submission", SubmissionSchema);
