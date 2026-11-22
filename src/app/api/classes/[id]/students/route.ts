import { connectToMongoDB } from "@/lib/mongodb";
import { ObjectId } from "mongodb";

// import { connectToMongoDB as connectMongoose } from "@/lib/mongoose";
// import { Student as StudentModel } from "@/models/Student";
// import { Enrollment } from "@/models/Enrollment";

type Params = { params: Promise<{ id: string }> };

// N : N: find every student in this class through enrollments.
export async function GET(request: Request, { params }: Params) {
  try {
    const { id } = await params;
    if (!ObjectId.isValid(id)) {
      return Response.json({ message: "Invalid id" }, { status: 400 });
    }

    const db = await connectToMongoDB();
    // await connectMongoose();

    // 1 : N version (one class per student, the student keeps classId):
    // const students = await db
    //   .collection("students")
    //   .find({ classId: new ObjectId(id) })
    //   .toArray();
    // // const students = await StudentModel.find({ classId: id });
    //
    // With enrollments, the 3 steps below replace it.

    // Step 1: enrollments of this class
    const enrollments = await db
      .collection("enrollments")
      .find({ classId: new ObjectId(id) })
      .toArray();
    // const enrollments = await Enrollment.find({ classId: id });

    // Step 2: list of student ids
    const studentIds = enrollments.map((e) => e.studentId);

    // Step 3: the students
    const students = await db
      .collection("students")
      .find({ _id: { $in: studentIds } })
      .toArray();
    // const students = await StudentModel.find({ _id: { $in: studentIds } });

    return Response.json(students);
  } catch (error) {
    console.log(error);
    return Response.json({ message: "Server error" }, { status: 500 });
  }
}
