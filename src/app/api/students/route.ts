import { connectToMongoDB } from "@/lib/mongodb";
import { ObjectId } from "mongodb";

// import { connectToMongoDB as connectMongoose } from "@/lib/mongoose";
// import { Student as StudentModel } from "@/models/Student";
// import { Class } from "@/models/Class";

// GET /api/students: list every student
export async function GET() {
  try {
    const db = await connectToMongoDB();
    // await connectMongoose();

    const students = await db.collection("students").find().toArray();
    // const students = await StudentModel.find();

    return Response.json(students);
  } catch (error) {
    console.log(error);
    return Response.json({ message: "Server error" }, { status: 500 });
  }
}

type Student = {
  name: string;
  age: number;
  card?: { number: string; expires: string };
  classId?: ObjectId;
};

// ===== Version 1 : 1 → EMBED =====
// The card lives INSIDE the student document: card: { number, expires }
export async function POST() {
  try {
    const db = await connectToMongoDB();
    // await connectMongoose();

    const student: Student = {
      name: "Sok Dara",
      age: 20,
      card: { number: "C-001", expires: "2027-12-31" },
    };

    const result = await db.collection("students").insertOne(student);
    // const result = await StudentModel.create(student);

    return Response.json(
      { message: "Student created (embed)", data: result.insertedId },
      // { message: "Student created (embed)", data: result._id },
      { status: 201 },
    );
  } catch (error) {
    console.log(error);
    return Response.json({ message: "Server error" }, { status: 500 });
  }
}

// ===== Version 1 : Many → REFERENCE =====
// The student only stores classId, which points to a class _id
// export async function POST() {
//   try {
//     const db = await connectToMongoDB();
//     // await connectMongoose();
//
//     // find a class to link to (the first one in the collection)
//     const firstClass = await db.collection("classes").findOne();
//     // const firstClass = await Class.findOne();
//     if (!firstClass) {
//       return Response.json({ message: "No class found" }, { status: 404 });
//     }
//
//     const student: Student = {
//       name: "Kim Vibol",
//       age: 19,
//       classId: firstClass._id,
//     };
//
//     const result = await db.collection("students").insertOne(student);
//     // const result = await StudentModel.create(student);
//
//     return Response.json(
//       { message: "Student created (reference)", data: result.insertedId },
//       // { message: "Student created (reference)", data: result._id },
//       { status: 201 },
//     );
//   } catch (error) {
//     console.log(error);
//     return Response.json({ message: "Server error" }, { status: 500 });
//   }
// }
