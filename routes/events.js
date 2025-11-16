console.log("Events router loaded");

const express = require("express");
const router = express.Router();
const sql = require("mssql");
const connectToDatabase = require("../db");

// GET all events
router.get("/", async (req, res) => {
    try {
        const pool = await connectToDatabase();  
        const result = await pool.request().query("SELECT * FROM Events");
        res.json(result.recordset);
    } catch (err) {
        console.error("Error fetching events:", err);
        res.status(500).json({ error: err.message });
    }
});

// GET event by ID
router.get("/:id", async (req, res) => {
    try {
        const pool = await connectToDatabase();
        const result = await pool.request()
            .input("EventId", sql.Int, req.params.id)
            .query("SELECT * FROM Events WHERE EventId = @EventId");

        if (result.recordset.length === 0) {
            return res.status(404).json({ error: "Event not found" });
        }

        res.json(result.recordset[0]);
    } catch (err) {
        console.error("Error fetching event by ID:", err);
        res.status(500).json({ error: "Server error fetching event" });
    }
});

module.exports = router;
