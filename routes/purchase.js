const express = require("express");
const router = express.Router();
const sql = require("mssql");
const connectToDatabase = require("../db");

router.post("/", async (req, res) => {
    const { eventId, quantity, buyerName, buyerEmail } = req.body;

    // Validation before Database
    if (!eventId || isNaN(eventId)) {
        return res.status(400).json({ error: "Invalid or missing eventId" });
    }

    if (!quantity || isNaN(quantity) || quantity <= 0) {
        return res.status(400).json({ error: "Quantity must be a positive number" });
    }

    if (!buyerName || buyerName.trim().length < 2) {
        return res.status(400).json({ error: "Invalid buyerName" });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(buyerEmail)) {
        return res.status(400).json({ error: "Invalid buyerEmail" });
    }

    try {
        const pool = await connectToDatabase();

        // Getting the ticket info
        const ticketResult = await pool.request()
            .input("EventId", sql.Int, eventId)
            .query("SELECT * FROM Tickets WHERE EventId = @EventId");

        if (ticketResult.recordset.length === 0) {
            return res.status(404).json({ error: "No tickets found for this event" });
        }

        const ticket = ticketResult.recordset[0];

        if (ticket.Quantity < quantity) {
            return res.status(400).json({ error: "Not enough tickets available" });
        }

        const totalPrice = ticket.Price * quantity;

        // Inserting purchase
        await pool.request()
            .input("EventId", sql.Int, eventId)
            .input("Quantity", sql.Int, quantity)
            .input("BuyerName", sql.NVarChar, buyerName)
            .input("BuyerEmail", sql.NVarChar, buyerEmail)
            .input("TotalPrice", sql.Decimal(10, 2), totalPrice)
            .query(`
                INSERT INTO Purchases (EventId, Quantity, BuyerName, BuyerEmail, TotalPrice)
                VALUES (@EventId, @Quantity, @BuyerName, @BuyerEmail, @TotalPrice)
            `);

        // Updates the ticket quantity
        await pool.request()
            .input("EventId", sql.Int, eventId)
            .input("Quantity", sql.Int, quantity)
            .query(`
                UPDATE Tickets SET Quantity = Quantity - @Quantity
                WHERE EventId = @EventId
            `);

        res.json({
            message: "Purchase successful!",
            eventId,
            quantity,
            buyerName,
            buyerEmail,
            totalPrice
        });

    } catch (err) {
        // Error handling
        console.error("Purchase error:", err.message);
        res.status(500).json({
            error: "Server error processing purchase",
            details: err.message
        });
    }
});

module.exports = router;
