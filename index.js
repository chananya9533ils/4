// === DOM Elements ===
const noteIdEl = document.getElementById("noteId");
const passwordEl = document.getElementById("password");
const pinEl = document.getElementById("pin");
const noteContentEl = document.getElementById("noteContent");
const requirePinEl = document.getElementById("requirePin");
const pinContainer = document.getElementById("pinContainer");
const hintInputContainer = document.getElementById("hintInputContainer");
const noteIdHintEl = document.getElementById("noteIdHint");
const rememberOnlineEl = document.getElementById("rememberOnline");

const unlockNoteIdEl = document.getElementById("unlockNoteId");
const unlockPasswordEl = document.getElementById("unlockPassword");
const unlockPinEl = document.getElementById("unlockPin");
const unlockPinContainer = document.getElementById("unlockPinContainer");
const unlockedNoteEl = document.getElementById("unlockedNote");
const editToggleEl = document.getElementById("editToggle");

const saveBtn = document.getElementById("saveBtn");
const resetBtn = document.getElementById("resetBtn");
const unlockBtn = document.getElementById("unlockBtn");
const editBtn = document.getElementById("editBtn");
const deleteBtn = document.getElementById("deleteBtn");

const copyNoteIdBtn = document.getElementById("copyNoteIdBtn");
const copyUnlockedNoteBtn = document.getElementById("copyUnlockedNoteBtn");

const recentNotesPanel = document.getElementById("recentNotesPanel");
const toggleRecentNotesBtn = document.getElementById("toggleRecentNotesBtn");
const recentNotesList = document.getElementById("recentNotesList");
const closeRecentBtn = document.getElementById("closeRecentBtn");

const clearAllBtn = document.getElementById("clearAllBtn");
const darkModeToggle = document.getElementById("darkModeToggle");
const messageBar = document.getElementById("messageBar");

const homeBtn = document.getElementById("homeBtn");
const passwordStrengthEl = document.getElementById("passwordStrength");

// === Utility Functions ===
function showMessage(msg, duration = 3000) {
  messageBar.textContent = msg;
  messageBar.style.display = "block";
  setTimeout(() => {
    messageBar.style.display = "none";
  }, duration);
}

function copyToClipboard(text, label = "Text") {
  navigator.clipboard.writeText(text).then(() => {
    showMessage(`${label} copied to clipboard`);
  });
}

function toggleVisibility(fieldId) {
  const input = document.getElementById(fieldId);
  input.type = input.type === "password" ? "text" : "password";
}

// === Dark Mode Toggle ===
darkModeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  const mode = document.body.classList.contains("dark") ? "Dark" : "Light";
  showMessage(`${mode} mode enabled`);
  localStorage.setItem("darkMode", mode);
});

window.addEventListener("DOMContentLoaded", () => {
  if (localStorage.getItem("darkMode") === "Dark") {
    document.body.classList.add("dark");
  }
});

// === Logo/Home Button Click ===
homeBtn.addEventListener("click", () => {
  showMessage("You have returned to the home page.");
  window.scrollTo({ top: 0, behavior: "smooth" });
});

// === Password Strength Meter ===
passwordEl.addEventListener("input", () => {
  const value = passwordEl.value;
  let strength = "Weak";

  if (/^\d{4}$/.test(value)) {
    if (new Set(value).size > 2) {
      strength = "Strong";
    } else if (new Set(value).size === 2) {
      strength = "Moderate";
    }
  }

  passwordStrengthEl.textContent = `Strength: ${strength}`;
});
// === Save Note ===
saveBtn.addEventListener("click", () => {
  const noteId = noteIdEl.value.trim();
  const password = passwordEl.value.trim();
  const pin = requirePinEl.checked ? pinEl.value.trim() : null;
  const content = noteContentEl.value.trim();
  const hint = noteIdHintEl.value.trim();

  if (!noteId || !password || !content) {
    showMessage("Please fill in note ID, password, and content.");
    return;
  }

  const noteData = {
    id: noteId,
    pw: password,
    pin: pin || "",
    content,
    hint,
    time: Date.now()
  };

  // Save to localStorage
  localStorage.setItem(`note-${noteId}`, JSON.stringify(noteData));

  // Add to recent notes list
  updateRecentNotes(noteId);

  // Scroll to top and show confirmation message
  window.scrollTo({ top: 0, behavior: "smooth" });
  const pinPart = pin ? ` and PIN (${pin})` : "";
  showMessage(`Your message (ID: ${noteId}), password (${password})${pinPart} have been saved successfully.`);
});

// === Reset Form ===
resetBtn.addEventListener("click", () => {
  noteIdEl.value = "";
  passwordEl.value = "";
  pinEl.value = "";
  noteContentEl.value = "";
  noteIdHintEl.value = "";
  requirePinEl.checked = false;
  pinContainer.style.display = "none";
  showMessage("Form cleared");
});

// === PIN Toggle ===
requirePinEl.addEventListener("change", () => {
  pinContainer.style.display = requirePinEl.checked ? "block" : "none";
});

// === Memory Aid Buttons ===
document.querySelectorAll(".memory-aid-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    noteIdHintEl.value = btn.dataset.hint || "";
    showMessage(`Memory aid set to: ${noteIdHintEl.value}`);
  });
});

// === Recent Notes List ===
function updateRecentNotes(noteId) {
  let notes = JSON.parse(localStorage.getItem("recentNotes")) || [];
  notes = notes.filter(n => n !== noteId); // Remove if already exists
  notes.unshift(noteId); // Add to beginning
  if (notes.length > 10) notes.pop(); // Limit to 10
  localStorage.setItem("recentNotes", JSON.stringify(notes));
  renderRecentNotes();
}

function renderRecentNotes() {
  const notes = JSON.parse(localStorage.getItem("recentNotes")) || [];
  recentNotesList.innerHTML = "";

  notes.forEach(id => {
    const li = document.createElement("li");
    li.className = "recent-note-item";

    const btn = document.createElement("button");
    btn.textContent = id;
    btn.addEventListener("click", () => {
      unlockNoteIdEl.value = id;
      window.scrollTo({ top: 0, behavior: "smooth" });
      showMessage(`Selected recent note: ${id}`);
    });

    const xBtn = document.createElement("span");
    xBtn.textContent = "✕";
    xBtn.className = "recent-note-x";
    xBtn.addEventListener("click", () => {
      const newNotes = notes.filter(n => n !== id);
      localStorage.setItem("recentNotes", JSON.stringify(newNotes));
      renderRecentNotes();
      showMessage(`Removed ${id} from recent notes`);
    });

    li.appendChild(btn);
    li.appendChild(xBtn);
    recentNotesList.appendChild(li);
  });
}
// === Unlock Note ===
unlockBtn.addEventListener("click", () => {
  const id = unlockNoteIdEl.value.trim();
  const pw = unlockPasswordEl.value.trim();
  const pin = unlockPinEl.value.trim();

  if (!id || !pw) {
    showMessage("Please enter note ID and password.");
    return;
  }

  const raw = localStorage.getItem(`note-${id}`);
  if (!raw) {
    showMessage("Note not found.");
    return;
  }

  const note = JSON.parse(raw);
  if (note.pw !== pw) {
    showMessage("Incorrect password.");
    return;
  }

  if (note.pin && note.pin !== pin) {
    showMessage("Incorrect PIN.");
    return;
  }

  // Display content
  unlockedNoteSection.style.display = "block";
  unlockedNoteDisplay.textContent = note.content;
  copyUnlockedBtn.style.display = "inline-block";
  noteIdHintEl.value = note.hint || "";

  // Store for editing
  currentUnlockedId = id;
  currentUnlockedPassword = pw;
  currentUnlockedPIN = pin;

  showMessage("Note unlocked successfully.");
});

// === Copy Note Content ===
copyUnlockedBtn.addEventListener("click", () => {
  navigator.clipboard.writeText(unlockedNoteDisplay.textContent).then(() => {
    showMessage("Note content copied to clipboard.");
  });
});

// === Enable Editing ===
enableEditingEl.addEventListener("change", () => {
  if (enableEditingEl.checked && currentUnlockedId) {
    noteContentEl.value = unlockedNoteDisplay.textContent;
    noteIdEl.value = currentUnlockedId;
    passwordEl.value = currentUnlockedPassword;
    requirePinEl.checked = !!currentUnlockedPIN;
    pinEl.value = currentUnlockedPIN || "";
    pinContainer.style.display = currentUnlockedPIN ? "block" : "none";
    showMessage("Editing enabled for this note.");
  } else {
    noteContentEl.value = "";
    noteIdEl.value = "";
    passwordEl.value = "";
    pinEl.value = "";
    pinContainer.style.display = "none";
  }
});

// === Delete Note ===
deleteBtn.addEventListener("click", () => {
  const id = noteIdEl.value.trim();
  if (!id) {
    showMessage("No note ID to delete.");
    return;
  }
  if (confirm(`Are you sure you want to delete the note "${id}"?`)) {
    localStorage.removeItem(`note-${id}`);
    let notes = JSON.parse(localStorage.getItem("recentNotes")) || [];
    notes = notes.filter(n => n !== id);
    localStorage.setItem("recentNotes", JSON.stringify(notes));
    renderRecentNotes();
    showMessage(`Note "${id}" deleted.`);
  }
});

const editToggle = document.getElementById('editToggle');
const noteField = document.getElementById('noteContent'); // Replace with your actual textarea's ID

function updateEditMode() {
  const isEditable = editToggle.checked;
  noteField.readOnly = !isEditable;
  localStorage.setItem('enableEditing', isEditable); // Optional: remember user choice
}

window.addEventListener('DOMContentLoaded', () => {
  const savedPref = localStorage.getItem('enableEditing');
  if (savedPref !== null) {
    const isEditable = savedPref === 'true';
    editToggle.checked = isEditable;
    noteField.readOnly = !isEditable;
  } else {
    noteField.readOnly = false; // default: editable
  }
});

editToggle.addEventListener('change', updateEditMode);



let inactivityTimer;
function resetInactivityTimer() {
  clearTimeout(inactivityTimer);
  inactivityTimer = setTimeout(() => {
    lockNote();
    showMessage("Auto-locked due to inactivity.");
  }, 5 * 60 * 1000); // 5 minutes
}
['click', 'keydown', 'mousemove'].forEach(evt =>
  document.addEventListener(evt, resetInactivityTimer)
);
resetInactivityTimer();

// === Autosave Draft (optional) ===
window.addEventListener("beforeunload", () => {
  const draft = {
    id: noteIdEl.value.trim(),
    pw: passwordEl.value.trim(),
    pin: pinEl.value.trim(),
    content: noteContentEl.value.trim(),
    hint: noteIdHintEl.value.trim()
  };
  localStorage.setItem("draftNote", JSON.stringify(draft));
});

window.addEventListener("load", () => {
  const draft = JSON.parse(localStorage.getItem("draftNote"));
  if (draft) {
    noteIdEl.value = draft.id || "";
    passwordEl.value = draft.pw || "";
    pinEl.value = draft.pin || "";
    noteContentEl.value = draft.content || "";
    noteIdHintEl.value = draft.hint || "";
    requirePinEl.checked = !!draft.pin;
    pinContainer.style.display = draft.pin ? "block" : "none";
    showMessage("Draft loaded.");
  }
});



  // Make the note editable if the checkbox is checked
  noteField.readOnly = !editToggle.checked;

  // Toggle editing when the checkbox is changed
  editToggle.addEventListener('change', () => {
    noteField.readOnly = !editToggle.checked;
  });

// === Sort Notes ===
sortBtn.addEventListener("click", () => {
  const method = sortBtn.dataset.method || "time";
  let notes = JSON.parse(localStorage.getItem("recentNotes")) || [];

  if (method === "time") {
    // No change needed
    sortBtn.textContent = "Sort A-Z";
    sortBtn.dataset.method = "alpha";
  } else {
    notes.sort();
    sortBtn.textContent = "Sort by Time";
    sortBtn.dataset.method = "time";
  }

  localStorage.setItem("recentNotes", JSON.stringify(notes));
  renderRecentNotes();
});
// === Export Notes ===
exportBtn.addEventListener("click", () => {
  const all = {};
  for (let key in localStorage) {
    if (key.startsWith("note-")) {
      all[key] = localStorage.getItem(key);
    }
  }
  const blob = new Blob([JSON.stringify(all, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "secure-notes-backup.json";
  a.click();
  URL.revokeObjectURL(url);
  showMessage("Notes exported successfully.");
});

// === Import Notes ===
importBtn.addEventListener("click", () => {
  importFileEl.click();
});

importFileEl.addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function () {
    try {
      const data = JSON.parse(reader.result);
      for (let key in data) {
        if (key.startsWith("note-")) {
          localStorage.setItem(key, data[key]);
        }
      }
      renderRecentNotes();
      showMessage("Notes imported successfully.");
    } catch (err) {
      showMessage("Invalid JSON file.");
    }
  };
  reader.readAsText(file);
});

// === Manual Cloud Upload (JSONBin) ===
cloudBtn.addEventListener("click", () => {
  const binKey = prompt("Enter your JSONBin.io secret key:");
  const binId = prompt("Enter your Bin ID:");
  if (!binKey || !binId) {
    showMessage("Upload cancelled.");
    return;
  }

  const all = {};
  for (let key in localStorage) {
    if (key.startsWith("note-")) {
      all[key] = localStorage.getItem(key);
    }
  }

  fetch(`https://api.jsonbin.io/v3/b/${binId}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      "X-Master-Key": binKey
    },
    body: JSON.stringify(all)
  })
    .then(res => res.json())
    .then(() => showMessage("Notes uploaded to JSONBin."))
    .catch(() => showMessage("Upload failed. Check credentials."));
});

// === Storage Meter ===
function updateStorageMeter() {
  const used = new Blob(Object.values(localStorage)).size;
  const limit = 5 * 1024 * 1024; // 5MB localStorage limit (approx)
  const percent = Math.min((used / limit) * 100, 100).toFixed(1);
  storageUsageEl.textContent = `Storage Used: ${percent}%`;
}

setInterval(updateStorageMeter, 3000);

// === Show Message Helper ===
function showMessage(msg, timeout = 3500) {
  messageEl.textContent = msg;
  messageEl.style.opacity = "1";
  setTimeout(() => {
    messageEl.style.opacity = "0";
  }, timeout);
}
