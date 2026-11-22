import mongoose, { Schema } from "mongoose";

const schema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    age: { type: Number, required: true, min: 0 },

    // 1 : 1 EMBED: a sub-document stored inside the student
    card: {
      number: { type: String },
      expires: { type: String },
    },

    // 1 : N REFERENCE: stores a Class _id; `ref` lets us use .populate("classId")
    classId: { type: Schema.Types.ObjectId, ref: "Class" },
  },
  { timestamps: true },
);

export const Student =
  mongoose.models.Student || mongoose.model("Student", schema);
