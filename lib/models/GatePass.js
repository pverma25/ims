import mongoose from "mongoose";

const GatePassSchema = new mongoose.Schema(
  {
    intern: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    requestDate: { type: Date, required: true }, // when the pass is needed
    reason: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ["PENDING", "ACCEPTED", "REJECTED"],
      default: "PENDING",
    },
    isLessThan24Hours: { type: Boolean, default: false },
    adminRemark: { type: String, trim: true, default: "" },
    respondedAt: { type: Date, default: null },
  },
  {
    timestamps: true,
  }
);

GatePassSchema.index({ intern: 1 });
GatePassSchema.index({ status: 1 });
GatePassSchema.index({ requestDate: 1 });

export default mongoose.models.GatePass ||
  mongoose.model("GatePass", GatePassSchema);
