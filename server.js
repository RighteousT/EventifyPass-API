const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectToDatabase = require("./db");
const eventsRouter = require("./routes/events");
const purchaseRouter = require("./routes/purchase");

const app = express();


app.use(cors());
app.use(express.json());


app.use("/api/events", eventsRouter);
app.use("/api/purchase", purchaseRouter);

app.get("/", (req, res) => {
    res.send("EventifyPass API is running...");
});


connectToDatabase();

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
