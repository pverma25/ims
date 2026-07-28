import mongoose from "mongoose";

const BroadcastSchema = new mongoose.Schema(
  {
    message: { type: String, required: true, trim: true },
    sentBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    // "ALL" means everyone, otherwise array of specific intern IDs
    recipientType: {
      type: String,
      enum: ["ALL", "SELECTED"],
      default: "ALL",
    },
    recipients: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
  },
  {
    timestamps: true,
  }
);

BroadcastSchema.index({ createdAt: -1 });
BroadcastSchema.index({ recipients: 1 });

export default mongoose.models.Broadcast ||
  mongoose.model("Broadcast", BroadcastSchema);
