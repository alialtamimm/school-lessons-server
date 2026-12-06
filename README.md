# London Lessons (server)

The Express.js server, it gets the lessons, orders and teachers from MongoDB Atlas and sends them as a REST API, and it serves the lesson images.

- Live server: https://m01042238-london-lessons.onrender.com/lessons
- Front-end repo: https://github.com/alialtamimm/school-lessons

## Routes

- `GET /lessons` sends every lesson
- `GET /search?q=text` sends the lessons with that text in their subject, location, price or spaces
- `POST /orders` saves a new order
- `PUT /lessons/:id` changes any fields of one lesson
- `GET /enrolment/:lessonid` sends how many spaces of a lesson have been bought
- `GET /teachers` sends every teacher
- `GET /teachers/:id/lessons` sends the lessons one teacher teaches

The database details go in a `config.env` file, which isn't on GitHub The `postman` folder has my Postman requests