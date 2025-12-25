const JSON_URL = "https://opensheet.elk.sh/1YiIu9GkHjEzt0qpFERPHj3u4tu7Euue7aM5R7fM07PI/Sheet1";

// Convert DD/MM/YYYY → Date object
function parseDate(dateStr) {
  if (!dateStr) return null;
  const parts = dateStr.split("/");
  if (parts.length !== 3) return null;

  const day = parseInt(parts[0], 10);
  const month = parseInt(parts[1], 10) - 1; // JS months start at 0
  const year = parseInt(parts[2], 10);

  return new Date(year, month, day);
}

// Calculate days left
function daysLeft(dateStr) {
  const targetDate = parseDate(dateStr);
  if (!targetDate) return null;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  targetDate.setHours(0, 0, 0, 0);

  const diffTime = targetDate - today;
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

fetch(JSON_URL)
  .then(response => response.json())
  .then(data => {
    const container = document.getElementById("examCards");

    // 🔹 Filter valid rows
    const validExams = data.filter(exam => exam["Exam Name"]);

    // 🔹 Sort by Application Last Date (nearest first)
    validExams.sort((a, b) => {
      const dateA = parseDate(a["Application Last date"]);
      const dateB = parseDate(b["Application Last date"]);

      if (!dateA) return 1;
      if (!dateB) return -1;

      return dateA - dateB;
    });

    // 🔹 Render cards
    validExams.forEach(exam => {
      const remainingDays = daysLeft(exam["Application Last date"]);

      let daysLeftText = "";
      let badgeClass = "days-normal";

      if (remainingDays < 0) {
        daysLeftText = "Closed";
        badgeClass = "days-closed";
      } else if (remainingDays === 0) {
        daysLeftText = "Last Day";
        badgeClass = "days-last";
      } else {
        daysLeftText = `${remainingDays} days left`;
        if (remainingDays <= 7) badgeClass = "days-urgent";
      }

      const card = document.createElement("div");
      card.className = "exam-card";

      card.innerHTML = `
        <div class="days-badge ${badgeClass}">
          ⏳ ${daysLeftText}
        </div>

        <h2>${exam["Exam Name"]}</h2>

        <div class="exam-info">
          <span>Application Last Date:</span> ${exam["Application Last date"]}
        </div>

        <div class="exam-info">
          <span>Exam Date:</span> ${exam["Exam Date"]}
        </div>

        ${
          exam["Application Link"]
            ? `<a href="${exam["Application Link"]}" target="_blank" class="apply-btn">Apply Now</a>`
            : ""
        }
      `;

      container.appendChild(card);
    });
  })
  .catch(error => {
    console.error("Error loading exam data:", error);
  });
