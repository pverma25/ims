import mongoose from "mongoose";

const UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, required: true, minlength: 6 },
    role: {
      type: String,
      enum: ["ADMIN", "INTERN"],
      default: "INTERN",
    },
    // Intern-specific fields
    college: { type: String, trim: true, default: "" },
    reference: { type: String, trim: true, default: "" },
    branch: { type: String, trim: true, default: "" },
    mobileNo: { type: String, trim: true, default: "" },
    areaOfInterest: { type: String, trim: true, default: "" },
    startingDate: { type: Date, default: null },
    endingDate: { type: Date, default: null },
    profilePhoto: { type: String, default: "" }, // Cloudinary URL
    department: { type: String, trim: true, default: "General" },
    // Admin-defined custom fields stored as key-value pairs
    customFields: {
      type: Map,
      of: String,
      default: new Map(),
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for faster queries
UserSchema.index({ role: 1 });
UserSchema.index({ name: "text", email: "text", college: "text", branch: "text" });

export default mongoose.models.User || mongoose.model("User", UserSchema);
