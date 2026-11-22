import { connectToMongoDB } from "@/lib/mongodb";

// import { connectToMongoDB as connectMongoose } from "@/lib/mongoose";
// import { Class } from "@/models/Class";

// GET /api/classes: list every class
export async function GET() {
  try {
    const db = await connectToMongoDB();
    // await connectMongoose();

    const classes = await db.collection("classes").find().toArray();
    // const classes = await Class.find();

    return Response.json(classes);
  } catch (error) {
    console.log(error);
    return Response.json({ message: "Server error" }, { status: 500 });
  }
}

// POST /api/classes: create a class { name }
export async function POST() {
  try {
    // const { name } = await request.json();
    const name = "Web Development";

    const db = await connectToMongoDB();
    // await connectMongoose();

    const result = await db.collection("classes").insertOne({ name });
    // const result = await Class.create({ name });

    return Response.json(
      { message: "Class created", data: result.insertedId },
      // { message: "Class created", data: result._id },
      { status: 201 },
    );
  } catch (error) {
    console.log(error);
    return Response.json({ message: "Server error" }, { status: 500 });
  }
}
