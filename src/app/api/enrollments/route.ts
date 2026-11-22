import { connectToMongoDB } from "@/lib/mongodb";

// import { connectToMongoDB as connectMongoose } from "@/lib/mongoose";
// import { Student as StudentModel } from "@/models/Student";
// import { Class } from "@/models/Class";
// import { Enrollment } from "@/models/Enrollment";

// list every enrollment
export async function GET() {
  try {
    const db = await connectToMongoDB();
    // await connectMongoose();

    const enrollments = await db.collection("enrollments").find().toArray();
    // const enrollments = await Enrollment.find();

    return Response.json(enrollments);
  } catch (error) {
    console.log(error);
    return Response.json({ message: "Server error" }, { status: 500 });
  }
}

// N : N: 1 enrollment = 1 student in 1 class.
export async function POST() {
  try {
    // const { studentId, classId } = await request.json();

    const db = await connectToMongoDB();
    // await connectMongoose();

    // Both sides must exist
    const student = await db.collection("students").findOne();
    // const student = await StudentModel.findOne();
    const found = await db.collection("classes").findOne();
    // const found = await Class.findOne();
    if (!student || !found) {
      return Response.json(
        { message: "Student or class not found" },
        { status: 404 },
      );
    }

    const enrollment = { studentId: student._id, classId: found._id };

    // Already enrolled? Stop.
    const exists = await db.collection("enrollments").findOne(enrollment);
    // const exists = await Enrollment.findOne(enrollment);
    if (exists) {
      return Response.json({ message: "Already enrolled" }, { status: 409 });
    }

    const result = await db.collection("enrollments").insertOne(enrollment);
    // const result = await Enrollment.create(enrollment);

    return Response.json(
      { message: "Enrolled", data: result.insertedId },
      // { message: "Enrolled", data: result._id },
      { status: 201 },
    );
  } catch (error) {
    console.log(error);
    return Response.json({ message: "Server error" }, { status: 500 });
  }
}

// remove a student from a class
export async function DELETE() {
  try {
    // const { studentId, classId } = await request.json();

    const db = await connectToMongoDB();
    // await connectMongoose();

    const student = await db.collection("students").findOne();
    // const student = await StudentModel.findOne();
    const found = await db.collection("classes").findOne();
    // const found = await Class.findOne();
    if (!student || !found) {
      return Response.json(
        { message: "Student or class not found" },
        { status: 404 },
      );
    }

    const enrollment = { studentId: student._id, classId: found._id };

    const result = await db.collection("enrollments").deleteOne(enrollment);
    // const result = await Enrollment.deleteOne(enrollment);

    if (result.deletedCount === 0) {
      return Response.json({ message: "Not enrolled" }, { status: 404 });
    }

    return Response.json({ message: "Unenrolled" });
  } catch (error) {
    console.log(error);
    return Response.json({ message: "Server error" }, { status: 500 });
  }
}
