import mongoose from "mongoose";

const groupSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    members: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    admin: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    creator: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    groupIcon: { type: String, default: "" },
  },
  { timestamps: true }
);

// Ensure the creator is always an admin
groupSchema.pre("save", function (next) {
  // If creator is not already in admin list, add them
  if (!this.admin.includes(this.creator)) {
    this.admin.push(this.creator);
  }
  // Ensure creator is a member
  if (!this.members.includes(this.creator)) {
    this.members.push(this.creator);
  }
  next();
});

// Validate that the members field is the array and has min length of 2
groupSchema.path("members").validate(function (value) {
  return Array.isArray(value) && value.length >= 2;
}, "A group must have at least 2 members.");

export const Group = mongoose.model("Group", groupSchema);
