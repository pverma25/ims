import mongoose from "mongoose";

const CustomColumnSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true }, // Display name
    key: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.models.CustomColumn ||
  mongoose.model("CustomColumn", CustomColumnSchema);
