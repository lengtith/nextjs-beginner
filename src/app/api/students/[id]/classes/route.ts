import { connectToMongoDB } from "@/lib/mongodb";
import { ObjectId } from "mongodb";

// import { connectToMongoDB as connectMongoose } from "@/lib/mongoose";
// import { Class } from "@/models/Class";
// import { Enrollment } from "@/models/Enrollment";

type Params = { params: Promise<{ id: string }> };

// N : N: find every class this student is enrolled in.
export async function GET(request: Request, { params }: Params) {
  try {
    const { id } = await params;
    if (!ObjectId.isValid(id)) {
      return Response.json({ message: "Invalid id" }, { status: 400 });
    }

    const db = await connectToMongoDB();
    // await connectMongoose();

    // Step 1: enrollments of this student
    const enrollments = await db
      .collection("enrollments")
      .find({ studentId: new ObjectId(id) })
      .toArray();
    // const enrollments = await Enrollment.find({ studentId: id });

    // Step 2: list of class ids
    const classIds = enrollments.map((e) => e.classId);

    // Step 3: the classes
    const classes = await db
      .collection("classes")
      .find({ _id: { $in: classIds } })
      .toArray();
    // const classes = await Class.find({ _id: { $in: classIds } });

    return Response.json(classes);
  } catch (error) {
    console.log(error);
    return Response.json({ message: "Server error" }, { status: 500 });
  }
}
