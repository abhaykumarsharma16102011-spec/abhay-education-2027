const defaults = {
  subjects: ["Physics", "Chemistry", "Mathematics", "Biology"],
  notes: [],
  tasks: [],
  timetable: [],
  videos: [],
  documents: [],
  profile: {name: "Abhay"},
  theme: "dark"
};

let data;

try {
  data = JSON.parse(localStorage.getItem("abhayEducationData")) || defaults;
} catch {
  data = JSON.parse(JSON.stringify(defaults));
}

function save() {
  localStorage.setItem("abhayEducationData", JSON.stringify(data));
  render();
}

function safe(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",
    '"':"&quot;","'":"&#39;"
  })[char]);
}

// Navigation
document.querySelectorAll("[data-page]").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".page").forEach(page =>
      page.classList.remove("active")
    );
    document.getElementById(button.dataset.page).classList.add("active");

    document.querySelectorAll("[data-page]").forEach(b =>
      b.classList.remove("selected")
    );
    button.classList.add("selected");
  });
});

// Theme
function applyTheme() {
  document.body.classList.toggle("light", data.theme === "light");
  document.getElementById("themeBtn").textContent =
    data.theme === "light" ? "☀️" : "🌙";
}

document.getElementById("themeBtn").onclick = () => {
  data.theme = data.theme === "dark" ? "light" : "dark";
  save();
};

// Subjects
document.getElementById("addSubject").onclick = () => {
  const value = document.getElementById("subjectInput").value.trim();
  if (!value) return alert("Subject का नाम लिखें।");
  data.subjects.push(value);
  document.getElementById("subjectInput").value = "";
  save();
};

function deleteItem(list, index) {
  if (!confirm("क्या आप इसे हटाना चाहते हैं?")) return;
  list.splice(index, 1);
  save();
}

// Notes
document.getElementById("saveNote").onclick = () => {
  const title = document.getElementById("noteTitle").value.trim();
  const text = document.getElementById("noteText").value.trim();

  if (!title || !text) return alert("Note का नाम और जानकारी लिखें।");

  data.notes.push({title, text});
  document.getElementById("noteTitle").value = "";
  document.getElementById("noteText").value = "";
  save();
};

// Tasks
document.getElementById("addTask").onclick = () => {
  const value = document.getElementById("taskInput").value.trim();
  if (!value) return alert("Task लिखें।");

  data.tasks.push({title:value, done:false});
  document.getElementById("taskInput").value = "";
  save();
};

function toggleTask(index) {
  data.tasks[index].done = !data.tasks[index].done;
  save();
}

// Timetable
document.getElementById("addTime").onclick = () => {
  const subject = document.getElementById("timeSubject").value.trim();
  const slot = document.getElementById("timeSlot").value.trim();
  const day = document.getElementById("timeDay").value;

  if (!subject || !slot) return alert("Subject और समय लिखें।");

  data.timetable.push({subject, slot, day});
  document.getElementById("timeSubject").value = "";
  document.getElementById("timeSlot").value = "";
  save();
};

// Videos
document.getElementById("addVideo").onclick = () => {
  const title = document.getElementById("videoTitle").value.trim();
  const url = document.getElementById("videoUrl").value.trim();

  try {
    const parsed = new URL(url);
    if (!["https:", "http:"].includes(parsed.protocol)) throw Error();
  } catch {
    return alert("सही Video Link डालें।");
  }

  if (!title) return alert("Video का नाम लिखें।");

  data.videos.push({title, url});
  document.getElementById("videoTitle").value = "";
  document.getElementById("videoUrl").value = "";
  save();
};

// Documents
document.getElementById("documentFile").onchange = event => {
  const files = [...event.target.files];

  files.forEach(file => {
    const reader = new FileReader();

    reader.onload = () => {
      data.documents.push({
        name:file.name,
        content:reader.result
      });
      save();
    };

    reader.readAsDataURL(file);
  });

  event.target.value = "";
};

// Profile
document.getElementById("saveProfile").onclick = () => {
  data.profile.name =
    document.getElementById("profileName").value.trim() || "Abhay";
  save();
  alert("Profile सेव हो गया।");
};

// Profile Photo
const photoInput = document.getElementById("photoInput");

photoInput.onchange = event => {
  const file = event.target.files[0];
  if (!file) return;

  if (!file.type.startsWith("image/")) {
    return alert("कृपया फोटो चुनें।");
  }

  const reader = new FileReader();

  reader.onload = () => {
    localStorage.setItem("abhayProfilePhoto", reader.result);
    showPhoto();
    alert("Profile Photo सेव हो गई।");
  };

  reader.readAsDataURL(file);
};

function showPhoto() {
  const photo = localStorage.getItem("abhayProfilePhoto");
  const image = document.getElementById("profileImage");

  if (photo) image.src = photo;
  else image.removeAttribute("src");
}

// Backup
document.getElementById("exportData").onclick = () => {
  const backup = {
    app: "Abhay Education 2027",
    version: 1,
    data,
    photo: localStorage.getItem("abhayProfilePhoto")
  };

  const blob = new Blob(
    [JSON.stringify(backup, null, 2)],
    {type:"application/json"}
  );

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "Abhay-Education-Backup.json";
  link.click();

  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

// Restore
document.getElementById("importData").onclick = () => {
  const file = document.getElementById("importFile").files[0];
  if (!file) return alert("पहले Backup फाइल चुनें।");

  const reader = new FileReader();

  reader.onload = () => {
    try {
      const backup = JSON.parse(reader.result);

      if (!backup.data || !Array.isArray(backup.data.subjects)) {
        throw Error("Invalid backup");
      }

      if (!confirm("पुराना डेटा बदलकर Backup Restore करें?")) return;

      data = {...defaults, ...backup.data};

      if (backup.photo) {
        localStorage.setItem("abhayProfilePhoto", backup.photo);
      }

      save();
      showPhoto();
      alert("Backup Restore हो गया।");
    } catch {
      alert("यह सही Backup फाइल नहीं है।");
    }
  };

  reader.readAsText(file);
};

// Display
function render() {
  document.getElementById("subjectCount").textContent = data.subjects.length;
  document.getElementById("noteCount").textContent = data.notes.length;
  document.getElementById("taskCount").textContent = data.tasks.length;

  const completed = data.tasks.filter(task => task.done).length;
  const progress = data.tasks.length
    ? Math.round(completed / data.tasks.length * 100)
    : 0;

  document.getElementById("progressCount").textContent = progress + "%";
  document.getElementById("progressText").textContent =
    progress + "% Completed";
  document.getElementById("progressFill").style.width = progress + "%";

  document.getElementById("subjectList").innerHTML =
    data.subjects.map((subject,i) => `
      <div class="item">
        <strong>📚 ${safe(subject)}</strong>
        <button onclick="deleteItem(data.subjects,${i})">Delete</button>
      </div>
    `).join("");

  document.getElementById("homeSubjects").innerHTML =
    data.subjects.map(subject =>
      `<div class="card"><h3>📘 ${safe(subject)}</h3></div>`
    ).join("");

  document.getElementById("notesList").innerHTML =
    data.notes.map((note,i) => `
      <div class="item">
        <div><strong>${safe(note.title)}</strong>
        <p>${safe(note.text)}</p></div>
        <button onclick="deleteItem(data.notes,${i})">Delete</button>
      </div>
    `).join("");

  document.getElementById("tasksList").innerHTML =
    data.tasks.map((task,i) => `
      <div class="item ${task.done ? "done" : ""}">
        <span>${safe(task.title)}</span>
        <div>
          <button onclick="toggleTask(${i})">
            ${task.done ? "Undo" : "Complete"}
          </button>
          <button onclick="deleteItem(data.tasks,${i})">Delete</button>
        </div>
      </div>
    `).join("");

  document.getElementById("timeList").innerHTML =
    data.timetable.map((item,i) => `
      <div class="item">
        <span><strong>${safe(item.day)}</strong> —
        ${safe(item.subject)} (${safe(item.slot)})</span>
        <button onclick="deleteItem(data.timetable,${i})">Delete</button>
      </div>
    `).join("");

  document.getElementById("videoList").innerHTML =
    data.videos.map((video,i) => `
      <div class="item">
        <a href="${safe(video.url)}" target="_blank" rel="noopener">
          ▶ ${safe(video.title)}
        </a>
        <button onclick="deleteItem(data.videos,${i})">Delete</button>
      </div>
    `).join("");

  document.getElementById("documentList").innerHTML =
    data.documents.map((doc,i) => `
      <div class="item">
        <a href="${doc.content}" download="${safe(doc.name)}">
          📄 ${safe(doc.name)}
        </a>
        <button onclick="deleteItem(data.documents,${i})">Delete</button>
      </div>
    `).join("");

  document.getElementById("profileName").value =
    data.profile.name || "Abhay";

  applyTheme();
}

render();
showPhoto();

// Service Worker
if ("serviceWorker" in navigator && location.protocol === "https:") {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js")
      .then(() => console.log("PWA Ready"))
      .catch(error => console.error("PWA Error:", error));
  });
}
