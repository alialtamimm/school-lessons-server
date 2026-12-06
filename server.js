// express server for london lessons
const express = require("express");
const path = require("path");
const cors = require("cors");

// loads the database details from config.env into process.env (config.env stays off github)
require("dotenv").config({ path: "./config.env" });
const { MongoClient, ObjectId } = require("mongodb");

// connection string put together from config.env, so the password is never in the code
const uri = process.env.MONGODB_PREFIX + process.env.MONGODB_USERNAME + ":" +
    process.env.MONGODB_PASSWORD + process.env.MONGODB_URL;
const client = new MongoClient(uri);
const db = client.db("LondonLessons");

// connects once when the server starts, so the terminal says straight away if it worked
async function connectToMongoDB() {
    try {
        await client.connect();
        console.log("connected to mongodb");
    } catch (error) {
        console.log("couldn't connect to mongodb: " + error.message);
    }
}
connectToMongoDB();

const app = express();

// render picks the port when it's live, on my mac it's 3000
const port = process.env.PORT || 3000;

// logger, runs first for every request and prints it in the terminal
app.use(function(request, response, next) {
    console.log(new Date().toLocaleString("en-GB") + " " + request.method + " " + request.url);
    next();
});

// lets the front end on github pages call this server from a different address
app.use(cors());

// lets the server read json sent in a request body (needed for post and put)
app.use(express.json());

// lesson images live in the images folder, so /images/culinary.jpg sends that file
const imagesPath = path.resolve(__dirname, "images");
app.use("/images", express.static(imagesPath));

// if the image isn't there, say so instead of leaving the request hanging
app.use("/images", function(request, response) {
    response.status(404).send("Image not found");
});

// quick check that the server is up
app.get("/", function(request, response) {
    response.send("London Lessons server is running");
});

// sends every lesson in the database back as json
app.get("/lessons", async function(request, response) {
    const collection = db.collection("lessons");
    const results = await collection.find({}).toArray();
    response.send(results);
});

// search, e.g. /search?q=so finds lessons with "so" in the subject, location, price or spaces
app.get("/search", async function(request, response) {
    const text = (request.query.q || "").toLowerCase();
    const collection = db.collection("lessons");
    const lessons = await collection.find({}).toArray();
    let results = [];
    for (let lesson of lessons) {
        // every field as lowercase text, so "so" matches "Soho" and "12" matches 120
        const fields = [String(lesson.subject), String(lesson.location), String(lesson.price), String(lesson.spaces)];
        for (let field of fields) {
            if (field.toLowerCase().includes(text)) {
                results.push(lesson);
                break;
            }
        }
    }
    response.send(results);
});

// saves a new order in the orders collection, the body is the order the front end sends
app.post("/orders", async function(request, response) {
    const collection = db.collection("orders");
    const result = await collection.insertOne(request.body);
    response.send(result);
});

// changes any fields of one lesson to whatever is sent, e.g. { "spaces": 3 }
// the :id in the address is the lesson's _id from the database
app.put("/lessons/:id", async function(request, response) {
    const collection = db.collection("lessons");
    const query = { _id: new ObjectId(request.params.id) };
    const updates = { $set: request.body };
    const result = await collection.updateOne(query, updates);
    response.send(result);
});

// how many spaces of one lesson have been bought, e.g. /enrolment/1 adds up lesson 1 from every order
app.get("/enrolment/:lessonid", async function(request, response) {
    // the id comes from the address as text, but the orders store it as a number
    const lessonID = Number(request.params.lessonid);
    const collection = db.collection("orders");
    // only the orders that have this lesson somewhere in their lessonIDs
    const orders = await collection.find({ lessonIDs: lessonID }).toArray();
    let total = 0;
    for (let order of orders) {
        // lessonIDs and spaces line up, so this lesson's spaces are in the same position
        const position = order.lessonIDs.indexOf(lessonID);
        total = total + order.spaces[position];
    }
    response.send({ lessonID: lessonID, enrolment: total });
});

// sends every teacher back as json, each one has the ids of the lessons they teach
app.get("/teachers", async function(request, response) {
    const collection = db.collection("teachers");
    const results = await collection.find({}).toArray();
    response.send(results);
});

// the lessons one teacher teaches, e.g. /teachers/2/lessons
app.get("/teachers/:id/lessons", async function(request, response) {
    // the id comes from the address as text, but the teachers store it as a number
    const teacherID = Number(request.params.id);
    const teacher = await db.collection("teachers").findOne({ id: teacherID });
    if (teacher === null) {
        response.status(404).send("Teacher not found");
        return;
    }
    // $in finds every lesson whose id is one of the teacher's lessonIDs
    const lessons = await db.collection("lessons").find({ id: { $in: teacher.lessonIDs } }).toArray();
    response.send(lessons);
});

// anything that didn't match a route above
app.use(function(request, response) {
    response.status(404).send("Page not found");
});

app.listen(port, function() {
    console.log("server running on port " + port);
});
