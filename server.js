// express server for london lessons
const express = require("express");

const app = express();

// render picks the port when it's live, on my mac it's 3000
const port = process.env.PORT || 3000;

// logger, runs first for every request and prints it in the terminal
app.use(function(request, response, next) {
    console.log(new Date().toLocaleString("en-GB") + " " + request.method + " " + request.url);
    next();
});

// quick check that the server is up
app.get("/", function(request, response) {
    response.send("London Lessons server is running");
});

app.listen(port, function() {
    console.log("server running on port " + port);
});
