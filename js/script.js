
// ==========================================
// 1. DOM ELEMENTS
// ==========================================

const noteTitle = document.getElementById("noteTitle");
const noteContent = document.getElementById("noteContent");
const addNote = document.getElementById("addNote");
const cancelEdit = document.getElementById("cancelEdit");
const notesList = document.getElementById("notesList");

const searchNotes = document.getElementById("searchNotes");
const noteCategory = document.getElementById("noteCategory");
const filterCategory = document.getElementById("filterCategory");
const sortNotes = document.getElementById("sortNotes");

const showFavorites = document.getElementById("showFavorites");
const showAllNotes = document.getElementById("showAllNotes");
const showRecent = document.getElementById("showRecent");
const showArchived = document.getElementById("showArchived");
const showPinned = document.getElementById("showPinned");

const activeCountElement = document.getElementById("activeCount");
const favoriteCountElement = document.getElementById("favoriteCount");
const archivedCountElement = document.getElementById("archivedCount");
const pinnedCountElement = document.getElementById("pinnedCount");

const exportNotes = document.getElementById("exportNotes");
const importFile = document.getElementById("importFile");


// ==========================================
// 2. APPLICATION STATE
// ==========================================

let notes = [];
let editingNoteId = null;

let showingFavorites = false;
let showingRecent = false;
let showingArchived = false;
let showingPinned = false;

const listCategory = ["personal", "work", "programming", "other"];


// ==========================================
// 3. HELPER FUNCTIONS
// ==========================================

// Find a note using its ID.

function findNoteById(id) {
    return notes.find((note) => note.id === id);
}


// Save notes to localStorage.

function saveNotes() {
    localStorage.setItem("notes", JSON.stringify(notes));
}


// Validate one note.

function isValidNote(note) {
    return note !== null &&
        typeof note === "object" &&
        Number.isFinite(note.id) &&
        Number.isFinite(note.createdAt) &&
        typeof note.title === "string" &&
        typeof note.content === "string" &&
        note.title.trim() !== "" &&
        note.content.trim() !== "" &&
        typeof note.category === "string" &&
        listCategory.includes(note.category) &&
        typeof note.isFavorite === "boolean" &&
        typeof note.isArchived === "boolean" &&
        typeof note.isPinned === "boolean" &&
        (note.pinnedAt === null || Number.isFinite(note.pinnedAt));
}


// Validate an entire array of notes.

function isValidNotesArray(notesToCheck) {
    return Array.isArray(notesToCheck) &&
        notesToCheck.every(isValidNote);
}


// Check for duplicate note IDs.

function hasDuplicateIds(notesToCheck) {
    const ids = notesToCheck.map((note) => note.id);

    return new Set(ids).size !== ids.length;
}


// Create a reusable action button.

function createNoteButton(text, className) {
    const button = document.createElement("button");

    button.type = "button";
    button.textContent = text;
    button.classList.add(className);

    return button;
}


// ==========================================
// 4. DISPLAY NOTES
// ==========================================

function displayNote(note) {
    const div = document.createElement("div");
    div.classList.add("note");
    div.dataset.id = note.id;

    const category = document.createElement("span");
    category.textContent = note.category;

    const title = document.createElement("h3");
    title.textContent = note.title;

    const content = document.createElement("p");
    content.textContent = note.content;

    const date = document.createElement("small");

    const createdDate = new Date(note.createdAt ?? note.id);

    date.textContent = createdDate.toLocaleDateString("en-US", {
        month: "short",
        day: "2-digit",
        year: "numeric"
    });

    const deleteBtn = createNoteButton("Delete", "delete-btn");

    const editBtn = createNoteButton("Edit", "edit-btn");

    const favoriteBtn = createNoteButton(
        note.isFavorite ? "★ Favorite" : "☆ Favorite",
        "favorite-btn"
    );

    const archiveBtn = createNoteButton(
        note.isArchived ? "Restore" : "Archive",
        "archive-btn"
    );

    const pinBtn = createNoteButton(
        note.isPinned ? "Unpin" : "📌 Pin",
        "pin-btn"
    );

    div.append(
        category,
        title,
        content,
        date,
        deleteBtn,
        editBtn,
        favoriteBtn,
        archiveBtn,
        pinBtn
    );

    notesList.appendChild(div);
}


// ==========================================
// 5. RENDER STATISTICS
// ==========================================

function renderStatistics() {
    const activeCount = notes.filter((note) => !note.isArchived).length;

    const favoriteCount = notes.filter((note) => note.isFavorite).length;

    const archivedCount = notes.filter((note) => note.isArchived).length;

    const pinnedCount = notes.filter((note) => note.isPinned).length;

    activeCountElement.textContent = activeCount;
    favoriteCountElement.textContent = favoriteCount;
    archivedCountElement.textContent = archivedCount;
    pinnedCountElement.textContent = pinnedCount;
}


// ==========================================
// 6. RENDER NOTES
// ==========================================

function renderNotes() {
    notesList.innerHTML = "";

    renderStatistics();

    const search = searchNotes.value.toLowerCase();
    const searchCategory = filterCategory.value;
    const sortingOption = sortNotes.value;

    // Filter notes.

    let filteredNotes = notes.filter((note) => {

        const matchesSearch =
            note.title.toLowerCase().includes(search) ||
            note.content.toLowerCase().includes(search);

        const matchesCategory =
            searchCategory === "all" ||
            note.category === searchCategory;

        const matchesFavorite =
            !showingFavorites || note.isFavorite;

        const matchesArchived =
            showingArchived === note.isArchived;

        const matchesPinned =
            !showingPinned || note.isPinned;

        return matchesSearch &&
            matchesCategory &&
            matchesFavorite &&
            matchesArchived &&
            matchesPinned;
    });


    // Sort notes.

    filteredNotes.sort((a, b) => {

        const pinDifference = Number(b.isPinned) - Number(a.isPinned);

        // Pinned notes always come first.

        if (pinDifference !== 0) {
            return pinDifference;
        }

        // Sort pinned notes by their pinning time.

        if (a.isPinned && b.isPinned) {
            const aPinTime = a.pinnedAt ?? a.id;
            const bPinTime = b.pinnedAt ?? b.id;

            return bPinTime - aPinTime;
        }

        // Apply the selected sorting option.

        if (sortingOption === "newest") {
            return b.id - a.id;
        }

        if (sortingOption === "oldest") {
            return a.id - b.id;
        }

        if (sortingOption === "alphabetical") {
            return a.title.localeCompare(b.title);
        }

        return b.id - a.id;
    });


    // Show only the five most recent notes.

    if (showingRecent) {
        filteredNotes = filteredNotes.slice(0, 5);
    }


    // Display an empty-state message.

    if (filteredNotes.length === 0) {

        if (showingArchived) {
            notesList.textContent = "No archived notes yet!";
        } else if (showingFavorites) {
            notesList.textContent = "No favorite notes yet!";
        } else if (showingPinned) {
            notesList.textContent = "No pinned notes yet!";
        } else {
            notesList.textContent = "No notes found. Try another search!";
        }

        return;
    }


    // Display the filtered notes.

    filteredNotes.forEach((note) => {
        displayNote(note);
    });
}


// ==========================================
// 7. RESET FORM
// ==========================================

function resetForm() {
    noteTitle.value = "";
    noteContent.value = "";
    noteCategory.value = "personal";

    editingNoteId = null;

    cancelEdit.hidden = true;
    addNote.textContent = "+ Add Note";
}


// ==========================================
// 8. NOTE ACTIONS
// ==========================================

notesList.addEventListener("click", (event) => {

    const actionButton = event.target.closest("button");

    if (!actionButton) {
        return;
    }

    const noteElement = actionButton.closest(".note");

    if (!noteElement) {
        return;
    }

    const noteId = Number(noteElement.dataset.id);

    const note = findNoteById(noteId);

    if (!note) {
        return;
    }


    // Delete note.

    if (actionButton.classList.contains("delete-btn")) {

        notes = notes.filter((item) => item.id !== noteId);

        if (noteId === editingNoteId) {
            resetForm();
        }

        saveNotes();
        renderNotes();

        return;
    }


    // Edit note.

    if (actionButton.classList.contains("edit-btn")) {

        noteTitle.value = note.title;
        noteContent.value = note.content;
        noteCategory.value = note.category;

        editingNoteId = noteId;

        cancelEdit.hidden = false;
        addNote.textContent = "Update Note";

        return;
    }


    // Toggle favorite.

    if (actionButton.classList.contains("favorite-btn")) {

        note.isFavorite = !note.isFavorite;

        saveNotes();
        renderNotes();

        return;
    }


    // Toggle archive.

    if (actionButton.classList.contains("archive-btn")) {

        note.isArchived = !note.isArchived;

        saveNotes();
        renderNotes();

        return;
    }


    // Toggle pin.

    if (actionButton.classList.contains("pin-btn")) {

        note.isPinned = !note.isPinned;

        note.pinnedAt = note.isPinned ? Date.now() : null;

        saveNotes();
        renderNotes();
    }
});


// ==========================================
// 9. NAVIGATION
// ==========================================

const navigationItems = [
    { element: showAllNotes, view: "all" },
    { element: showFavorites, view: "favorites" },
    { element: showRecent, view: "recent" },
    { element: showArchived, view: "archived" },
    { element: showPinned, view: "pinned" }
];


function changeView(view) {

    showingFavorites = view === "favorites";
    showingRecent = view === "recent";
    showingArchived = view === "archived";
    showingPinned = view === "pinned";

    navigationItems.forEach((item) => {
        item.element.classList.toggle("active", item.view === view);
    });

    renderNotes();
}


// Register navigation listeners.

navigationItems.forEach((item) => {

    item.element.addEventListener("click", (event) => {

        event.preventDefault();

        changeView(item.view);
    });
});


// Search notes.

searchNotes.addEventListener("input", renderNotes);


// Filter by category.

filterCategory.addEventListener("change", renderNotes);


// Change sorting.

sortNotes.addEventListener("change", renderNotes);


// Cancel editing.

cancelEdit.addEventListener("click", resetForm);


// ==========================================
// 10. EXPORT NOTES
// ==========================================

exportNotes.addEventListener("click", () => {

    if (notes.length === 0) {
        alert("There are no notes to export!");
        return;
    }

    const notesData = JSON.stringify(notes);

    const blob = new Blob([notesData], {
        type: "application/json"
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = "versa-notes.json";

    link.click();

    URL.revokeObjectURL(url);
});


// ==========================================
// 11. IMPORT NOTES
// ==========================================

importFile.addEventListener("change", (event) => {

    const file = event.target.files[0];

    importFile.value = "";

    if (!file) {
        return;
    }

    const reader = new FileReader();


    // Runs when the file has finished loading.

    reader.addEventListener("load", () => {

        try {

            let importedNotes;

            // Parse JSON.

            try {
                importedNotes = JSON.parse(reader.result);

            } catch (error) {

                alert("Invalid JSON file!");
                console.error(error);

                return;
            }


            // Check that the imported data is an array.

            if (!Array.isArray(importedNotes)) {
                alert("Invalid backup file. Expected an array of notes.");
                return;
            }


            // Validate imported notes.

            if (!isValidNotesArray(importedNotes)) {

                alert("Invalid notes. One or more notes have missing or incorrect properties.");

                return;
            }


            // Check for duplicate IDs.

            if (hasDuplicateIds(importedNotes)) {

                alert("Invalid backup. Duplicate note IDs detected.");

                return;
            }


            // Ask for confirmation.

            const confirmImport = confirm(
                "Importing this backup will update matching notes and add new ones. Continue?"
            );

            if (!confirmImport) {
                return;
            }


            // Merge imported notes with existing notes.

            importedNotes.forEach((importedNote) => {

                const existingIndex = notes.findIndex((note) => {
                    return note.id === importedNote.id;
                });

                if (existingIndex !== -1) {

                    notes[existingIndex] = importedNote;

                } else {

                    notes.push(importedNote);
                }
            });


            // Save and refresh.

            saveNotes();
            renderNotes();

        } catch (error) {

            alert("Failed to import notes. Please try again.");
            console.error(error);
        }
    });


    // Handle file-reading errors.

    reader.addEventListener("error", (event) => {

        alert("Failed to read the selected file!");

        console.error(event.target.error);
    });


    reader.readAsText(file);
});


// ==========================================
// 12. ADD AND UPDATE NOTES
// ==========================================

addNote.addEventListener("click", () => {

    const userTitle = noteTitle.value;
    const noteText = noteContent.value;
    const category = noteCategory.value;


    // Validate form fields.

    if (userTitle.trim() === "" || noteText.trim() === "") {

        alert("Please fill in both fields!");

        return;
    }


    // Update an existing note.

    if (editingNoteId !== null) {

        const noteToUpdate = findNoteById(editingNoteId);

        if (!noteToUpdate) {
            resetForm();
            return;
        }

        noteToUpdate.title = userTitle;
        noteToUpdate.content = noteText;
        noteToUpdate.category = category;

        saveNotes();

        resetForm();
        renderNotes();

        return;
    }


    // Create a new note.

    const newNote = {
        id: Date.now(),
        title: userTitle,
        content: noteText,
        category: category,
        isFavorite: false,
        isArchived: false,
        isPinned: false,
        pinnedAt: null,
        createdAt: Date.now()
    };


    // Add the note to the array.

    notes.push(newNote);

    saveNotes();

    resetForm();
    renderNotes();
});


// ==========================================
// 13. LOAD SAVED NOTES
// ==========================================

function loadSavedNotes() {

    try {

        const savedNotes = localStorage.getItem("notes");

        if (savedNotes === null) {
            return;
        }

        const parsedNotes = JSON.parse(savedNotes);


        // Validate saved data.

        if (!isValidNotesArray(parsedNotes)) {

            notes = [];

            console.error("Saved notes contain invalid data.");

            return;
        }


        notes = parsedNotes;

    } catch (error) {

        console.error("Failed to load saved notes:", error);

        notes = [];
    }
}


// ==========================================
// 14. INITIALIZE APPLICATION
// ==========================================

loadSavedNotes();

renderNotes();
