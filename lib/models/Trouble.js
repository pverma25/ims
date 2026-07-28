import mongoose from "mongoose";

const TroubleSchema = new mongoose.Schema(
  {
    intern: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    type: {
      type: String,
      enum: ["TROUBLE", "LEAVE"],
      required: true,
    },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    isResolved: { type: Boolean, default: false },
    adminResolvedTag: { type: String, trim: true, default: "" },
    resolvedAt: { type: Date, default: null },
  },
  {
    timestamps: true,
  }
);

TroubleSchema.index({ intern: 1 });
TroubleSchema.index({ isResolved: 1 });
TroubleSchema.index({ type: 1 });

export default mongoose.models.Trouble ||
  mongoose.model("Trouble", TroubleSchema);
