import { connectToMongoDB } from "@/lib/mongodb";
import { ObjectId } from "mongodb";

// import { connectToMongoDB as connectMongoose } from "@/lib/mongoose";
// import { Student as StudentModel } from "@/models/Student";
// import { Enrollment } from "@/models/Enrollment";

type Params = { params: Promise<{ id: string }> };

function invalidId() {
  return Response.json({ message: "Invalid id" }, { status: 400 });
}

export async function GET(request: Request, { params }: Params) {
  try {
    const { id } = await params;
    if (!ObjectId.isValid(id)) return invalidId();

    const db = await connectToMongoDB();
    // await connectMongoose();

    const student = await db
      .collection("students")
      .findOne({ _id: new ObjectId(id) });
    // const student = await StudentModel.findById(id);

    if (!student) {
      return Response.json({ message: "Student not found" }, { status: 404 });
    }

    return Response.json(student);
  } catch (error) {
    console.log(error);
    return Response.json({ message: "Server error" }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: Params) {
  try {
    const { id } = await params;
    if (!ObjectId.isValid(id)) return invalidId();

    const { name, age, card } = await request.json();
    if (!name?.trim() || Number.isNaN(Number(age))) {
      return Response.json(
        { message: "Name and a valid age are required" },
        { status: 400 },
      );
    }
    const form = { name, age: Number(age), card };

    const db = await connectToMongoDB();
    // await connectMongoose();

    const result = await db
      .collection("students")
      .replaceOne({ _id: new ObjectId(id) }, form);
    // const result = await StudentModel.replaceOne({ _id: id }, form);

    if (result.matchedCount === 0) {
      return Response.json({ message: "Student not found" }, { status: 404 });
    }

    return Response.json({ message: "Student replaced" });
  } catch (error) {
    console.log(error);
    return Response.json({ message: "Server error" }, { status: 500 });
  }
}

// PATCH: update only the fields sent. Other fields stay the same.
export async function PATCH(request: Request, { params }: Params) {
  try {
    const { id } = await params;
    if (!ObjectId.isValid(id)) return invalidId();

    // only keep the fields the form actually sent
    const body = await request.json();
    const form: Record<string, unknown> = {};
    if (body.name !== undefined) form.name = body.name;
    if (body.age !== undefined) form.age = Number(body.age);
    if (body.card !== undefined) form.card = body.card;

    const db = await connectToMongoDB();
    // await connectMongoose();

    const result = await db
      .collection("students")
      .updateOne({ _id: new ObjectId(id) }, { $set: form });
    // const result = await StudentModel.updateOne({ _id: id }, { $set: form });

    if (result.matchedCount === 0) {
      return Response.json({ message: "Student not found" }, { status: 404 });
    }

    return Response.json({ message: "Student updated" });
  } catch (error) {
    console.log(error);
    return Response.json({ message: "Server error" }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: Params) {
  try {
    const { id } = await params;
    if (!ObjectId.isValid(id)) return invalidId();

    const db = await connectToMongoDB();
    // await connectMongoose();

    const result = await db
      .collection("students")
      .deleteOne({ _id: new ObjectId(id) });
    // const result = await StudentModel.deleteOne({ _id: id });

    if (result.deletedCount === 0) {
      return Response.json({ message: "Student not found" }, { status: 404 });
    }

    // remove enrollments too
    await db
      .collection("enrollments")
      .deleteMany({ studentId: new ObjectId(id) });
    // await Enrollment.deleteMany({ studentId: id });

    return Response.json({ message: "Student deleted" });
  } catch (error) {
    console.log(error);
    return Response.json({ message: "Server error" }, { status: 500 });
  }
}
