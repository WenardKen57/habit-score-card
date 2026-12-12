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

export async function loadUser(userId, select) {
  if (!mongoose.isValidObjectId(userId)) return null;
  const query = User.findById(userId);
  if (select) query.select(select);
  return query.exec();
}

export function toPublicUser(user) {
  return {
    id: user._id.toString(),
    username: user.username,
    identity: user.identity ?? "",
  };
}

export function toPublicHabit(habit) {
  return {
    id: habit._id.toString(),
    name: habit.name,
    score: habit.score ?? null,
    goodReason: habit.goodReason ?? "",
    badReason: habit.badReason ?? "",
    createdAt: habit.createdAt,
    updatedAt: habit.updatedAt,
  };
}
