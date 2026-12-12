import mongoose from "mongoose";

const habitSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    score: {
      type: String,
      enum: ["positive", "negative", "neutral", null],
      default: null,
    },
    goodReason: {
      type: String,
      default: "",
      maxlength: 2000,
    },
    badReason: {
      type: String,
      default: "",
      maxlength: 2000,
    },
  },
  { timestamps: true },
);

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      minlength: 3,
      maxlength: 32,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    identity: {
      type: String,
      default: "",
      maxlength: 200,
    },
    habits: {
      type: [habitSchema],
      default: [],
    },
  },
  { timestamps: true },
);

export const User = mongoose.model("User", userSchema);

export function toPublicUser(user) {
  return {
    id: user._id.toString(),
    username: user.username,
    identity: user.identity ?? "",
  };
}
