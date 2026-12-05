// express server for london lessons
const express = require("express");
const path = require("path");

const app = express();

// render picks the port when it's live, on my mac it's 3000
const port = process.env.PORT || 3000;

// logger, runs first for every request and prints it in the terminal
app.use(function(request, response, next) {
    console.log(new Date().toLocaleString("en-GB") + " " + request.method + " " + request.url);
    next();
});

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

// anything that didn't match a route above
app.use(function(request, response) {
    response.status(404).send("Page not found");
});

app.listen(port, function() {
    console.log("server running on port " + port);
});
