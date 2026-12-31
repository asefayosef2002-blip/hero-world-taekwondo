const express = require("express");
const cors = require("cors");
const path = require("path");
const { DatabaseSync } = require("node:sqlite");

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

const dbPath = path.join(__dirname, "registrations.db");
const db = new DatabaseSync(dbPath);

db.exec(`
    CREATE TABLE IF NOT EXISTS members (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        full_name TEXT NOT NULL,
        phone TEXT NOT NULL,
        program TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
`);

app.post("/api/register", (req, res) => {
    const { full_name, phone, program } = req.body;

    if (!full_name || !phone || !program) {
        return res.status(400).json({ error: "ሁሉንም መረጃዎች ይሙሉ።" });
    }

    try {
        const stmt = db.prepare(
            "INSERT INTO members (full_name, phone, program) VALUES (?, ?, ?)"
        );
        const result = stmt.run(full_name, phone, program);
        res.status(201).json({
            id: Number(result.lastInsertRowid),
            message: "በተሳካ ሁኔታ ተመዝግበዋል!"
        });
    } catch (err) {
        res.status(500).json({ error: "መረጃ ማስቀመጥ አልተቻለም።" });
    }
});

app.get("/api/members", (req, res) => {
    try {
        const rows = db.prepare("SELECT * FROM members ORDER BY created_at DESC").all();
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: "ዝርዝሩን ማምጣት አልተቻለም።" });
    }
});

app.listen(PORT, () => {
    console.log(`Server እየሠራ ነው: http://localhost:${PORT}`);
});