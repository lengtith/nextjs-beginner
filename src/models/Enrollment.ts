import mongoose, { Schema } from "mongoose";

// N : N: 1 enrollment = 1 student in 1 class
const schema = new Schema(
  {
    studentId: { type: Schema.Types.ObjectId, ref: "Student", required: true },
    classId: { type: Schema.Types.ObjectId, ref: "Class", required: true },
  },
  { timestamps: true },
);

export const Enrollment =
  mongoose.models.Enrollment || mongoose.model("Enrollment", schema);
