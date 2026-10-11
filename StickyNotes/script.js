
let noteCount = 0;

const noteText = document.getElementById("noteText");
const addButton = document.getElementById("addButton");
const notesContainer = document.getElementById("notesContainer");

addButton.addEventListener("click", function () {

    let text = noteText.value.trim();

    if (text === "") {
        return;
    }

    // Create a new note
    let note = document.createElement("div");
    note.classList.add("note");

    // Alternate the note colors
    if (noteCount % 2 === 0) {
        note.classList.add("note-blue");
    } else {
        note.classList.add("note-white");
    }

    // Add the note text
    note.textContent = text;

    // Create the delete button
    let deleteButton = document.createElement("button");
    deleteButton.textContent = "X";
    deleteButton.classList.add("deleteButton");

    // Delete the note when X is clicked
    deleteButton.addEventListener("click", function () {
        note.remove();
    });

    // Add the delete button to the note
    note.appendChild(deleteButton);

    // Display the note
    notesContainer.appendChild(note);

    // Increase the count and clear the text area
    noteCount++;
    noteText.value = "";
});
