
const express = require("express");
const path = require("path");

const db = require("./db");

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, "Frontend")));

// API: Check readiness
app.post("/check-readiness", (req, res) => {

    const {
        dsa,
        projects,
        oop,
        git,
        communication
    } = req.body;


    // Coding score calculation
    let codingScore = 0;
    if (dsa) codingScore += 1;
    if (oop) codingScore += 1;
    if (git) codingScore += 1;
    if (projects) codingScore += 2;

    // Readiness status
    let readinessStatus = "Not Ready";
    if (codingScore >= 4 && communication >= 4) {
        readinessStatus = "Placement Ready";
    } else if (codingScore >= 3) {
        readinessStatus = "Almost Ready";
    } else if (codingScore >= 1) {
        readinessStatus = "Beginner Level";
    }

    // Recommended role
    let recommendedRole = "Not Eligible for Technical Roles";
    if (codingScore >= 4) {
        recommendedRole = "Backend Developer";
    } else if (codingScore >= 3) {
        recommendedRole = "Junior Developer / Trainee";
    } else if (codingScore >= 1) {
        recommendedRole = "Intern / Support Role";
    }

    // Role explanation (safe & honest)
    let roleExplanation = "Based on the information provided, this role reflects your current readiness level.";
    if (codingScore >= 4 && communication >= 4) {
        roleExplanation = "Your self-reported technical skills and communication suggest readiness for backend-focused roles.";
    } else if (codingScore >= 3) {
        roleExplanation = "Your inputs indicate partial readiness. With more consistency, higher roles may be achievable.";
    }


    // Save record into database
const query = `
INSERT INTO student_records 
(dsa, projects, oop, git, communication, coding_score, readiness_status, recommended_role)
VALUES (?, ?, ?, ?, ?, ?, ?, ?)
`;

db.query(query, [
    dsa,
    projects,
    oop,
    git,
    communication,
    codingScore,
    readinessStatus,
    recommendedRole
], (err, result) => {
    if (err) {
        console.error("Error saving to database:", err);
    } else {
        console.log("Data saved to database");
    }
});


    res.json({
        codingScore,
        readinessStatus,
        recommendedRole,
        roleExplanation
    });
});

// API to fetch all past records
app.get("/records", (req, res) => {
    const query = "SELECT * FROM student_records ORDER BY created_at DESC";

    db.query(query, (err, results) => {
        if (err) {
            console.error("Error fetching records:", err);
            res.status(500).send("Error fetching records");
        } else {
            res.json(results);
        }
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`Server started on http://localhost:${PORT}`);
});
