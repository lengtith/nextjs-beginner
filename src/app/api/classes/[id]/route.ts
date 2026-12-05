import { connectToMongoDB } from "@/lib/mongodb";
import { ObjectId } from "mongodb";

// import { connectToMongoDB as connectMongoose } from "@/lib/mongoose";
// import { Class } from "@/models/Class";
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

    const found = await db
      .collection("classes")
      .findOne({ _id: new ObjectId(id) });
    // const found = await Class.findById(id);

    if (!found) {
      return Response.json({ message: "Class not found" }, { status: 404 });
    }

    return Response.json(found);
  } catch (error) {
    console.log(error);
    return Response.json({ message: "Server error" }, { status: 500 });
  }
}

// Reference = only 1 update here. Every student still points to the same _id.
export async function PATCH(request: Request, { params }: Params) {
  try {
    const { id } = await params;
    if (!ObjectId.isValid(id)) return invalidId();

    const { name } = await request.json();
    if (!name?.trim()) {
      return Response.json({ message: "Name is required" }, { status: 400 });
    }

    const db = await connectToMongoDB();
    // await connectMongoose();

    const result = await db
      .collection("classes")
      .updateOne({ _id: new ObjectId(id) }, { $set: { name } });
    // const result = await Class.updateOne({ _id: id }, { $set: { name } });

    if (result.matchedCount === 0) {
      return Response.json({ message: "Class not found" }, { status: 404 });
    }

    return Response.json({ message: "Class updated" });
  } catch (error) {
    console.log(error);
    return Response.json({ message: "Server error" }, { status: 500 });
  }
}

// delete a class and its enrollments
export async function DELETE(request: Request, { params }: Params) {
  try {
    const { id } = await params;
    if (!ObjectId.isValid(id)) return invalidId();

    const db = await connectToMongoDB();
    // await connectMongoose();

    const result = await db
      .collection("classes")
      .deleteOne({ _id: new ObjectId(id) });
    // const result = await Class.deleteOne({ _id: id });

    if (result.deletedCount === 0) {
      return Response.json({ message: "Class not found" }, { status: 404 });
    }

    await db
      .collection("enrollments")
      .deleteMany({ classId: new ObjectId(id) });
    // await Enrollment.deleteMany({ classId: id });

    return Response.json({ message: "Class deleted" });
  } catch (error) {
    console.log(error);
    return Response.json({ message: "Server error" }, { status: 500 });
  }
}
