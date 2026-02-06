document.addEventListener("DOMContentLoaded", function () {

    const form = document.getElementById("readinessForm");
    const resultDiv = document.getElementById("result");
    const recordsBtn = document.getElementById("viewRecords");
    const recordsSection = document.getElementById("recordsSection");

    // 🔹 Submit form and get readiness result
    form.addEventListener("submit", function (event) {
        event.preventDefault();

        const data = {
            dsa: document.getElementById("dsa").checked,
            projects: document.getElementById("projects").checked,
            oop: document.getElementById("oop").checked,
            git: document.getElementById("git").checked,
            communication: Number(document.getElementById("communication").value)
        };

        fetch("/check-readiness", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(data)
        })
        .then(res => res.json())
        .then(result => {

            resultDiv.innerHTML = `
                <h3>Assessment Result</h3>

                <div class="result-summary">
                    <div class="badge">
                        <p>Coding Score</p>
                        <strong>${result.codingScore}</strong>
                    </div>

                    <div class="badge">
                        <p>Status</p>
                        <strong>${result.readinessStatus}</strong>
                    </div>
                </div>

                <p><strong>Recommended Role:</strong> ${result.recommendedRole}</p>
                <p>${result.roleExplanation}</p>
            `;

            resultDiv.classList.add("show");

            // ✅ Auto scroll to result
            setTimeout(() => {
                resultDiv.scrollIntoView({ behavior: "smooth" });
            }, 200);
        })
        .catch(() => {
            resultDiv.innerHTML = "<p>Error connecting to server</p>";
        });
    });


    // 🔹 View previous records
    recordsBtn.addEventListener("click", () => {

        fetch("/records")
            .then(res => res.json())
            .then(data => {

                if (data.length === 0) {
                    recordsSection.innerHTML = "<p>No records found.</p>";
                    return;
                }

                recordsSection.innerHTML = `
                    <h3>Previous Records</h3>
                    <table>
                        <tr>
                            <th>Score</th>
                            <th>Status</th>
                            <th>Role</th>
                            <th>Date</th>
                        </tr>
                        ${data.map(r => `
                            <tr>
                                <td>${r.coding_score}</td>
                                <td>${r.readiness_status}</td>
                                <td>${r.recommended_role}</td>
                                <td>${new Date(r.created_at).toLocaleString()}</td>
                            </tr>
                        `).join("")}
                    </table>
                `;

                // Scroll to records
                setTimeout(() => {
                    recordsSection.scrollIntoView({ behavior: "smooth" });
                }, 200);
            });
    });

});
