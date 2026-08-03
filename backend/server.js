require("dotenv").config();

const app = require("./src/app");

const PORT =
  process.env.PORT || 5000;

const server = app.listen(
  PORT,
  () => {
    console.log(
      `SpeechCare backend is running on http://localhost:${PORT}`
    );
  }
);

server.on("error", (error) => {
  console.error(
    "Server startup error:",
    error
  );
});