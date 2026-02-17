const express = require("express");
const app = express();
const morgan = require("morgan");

app.use(morgan("dev"));
app.get("/api", (req, res) => {
  res.json({ message: "Hello from Backend!" });
});

app.listen(5000, () => console.log("Server running on port 5000"));
