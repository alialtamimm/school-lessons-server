// express server for london lessons
const express = require("express");

const app = express();

// render picks the port when it's live, on my mac it's 3000
const port = process.env.PORT || 3000;

// quick check that the server is up
app.get("/", function(request, response) {
    response.send("London Lessons server is running");
});

app.listen(port, function() {
    console.log("server running on port " + port);
});
