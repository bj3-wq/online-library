// --- Seed Data initialization if library is completely empty ---
const initialBooks = [
    {
        id: "1",
        title: "The Republic",
        author: "Plato",
        category: "Literature",
        description: "A foundational Socratic dialogue concerning justice, the order and character of the just city-state, and the citizens within it.",
        cover: ""
    },
    {
        id: "2",
        title: "A Brief History of Time",
        author: "Stephen Hawking",
        category: "Physics",
        description: "An exploratory roadmap breaking down complex cosmological physics constructs including space, time, black holes and the big bang.",
        cover: ""
    }
];

// Load dataset state from storage or establish defaults
let library = JSON.parse(localStorage.getItem('school_library')) || initialBooks;
let isAdminMode = false;

// --- DOM Cache Selectors ---
const libraryGrid = document.getElementById('library-grid');
const adminPanel = document.getElementById('admin-panel');
const adminToggleBtn = document.getElementById('admin-toggle-btn');
const bookForm = document.getElementById('book-form');
const searchInput = document.getElementById('search-input');
const emptyState = document.getElementById('empty-state');

// Form Element Fields
const bookIdInput = document.getElementById('book-id');
const titleInput = document.getElementById('book-title');
const authorInput = document.getElementById('book-author');
const categoryInput = document.getElementById('book-category');
const coverInput = document.getElementById('book-cover');
const descInput = document.getElementById('book-description');
const submitBtn = document.getElementById('submit-btn');
const cancelBtn = document.getElementById('cancel-btn');

// --- Render Engine ---
function displayBooks(booksToRender) {
    libraryGrid.innerHTML = '';
    
    if (booksToRender.length === 0) {
        emptyState.classList.remove('hidden');
        return;
    }
    emptyState.classList.add('hidden');

    booksToRender.forEach(book => {
        const card = document.createElement('div');
        card.className = 'book-card';
        
        // Setup Book UI Artwork
        const imageElement = book.cover 
            ? `<img src="${book.cover}" class="book-cover-img" alt="${book.title}" onerror="this.src='https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=400'">`
            : `<div class="book-cover-placeholder"><i class="fa-solid fa-book"></i></div>`;

        // Render Action Buttons conditionally if user is in Admin View Mode
        const adminControls = isAdminMode 
            ? `<div class="admin-actions">
                <button class="btn btn-sm btn-edit" onclick="prepareEdit('${book.id}')"><i class="fa-solid fa-pen-to-square"></i> Edit</button>
                <button class="btn btn-sm btn-delete" onclick="deleteBook('${book.id}')"><i class="fa-solid fa-trash"></i> Delete</button>
               </div>`
            : '';

        card.innerHTML = `
            ${imageElement}
            <div class="book-info">
                <span class="book-tag">${book.category}</span>
                <h4>${book.title}</h4>
                <p class="book-author">by ${book.author}</p>
                <p class="book-desc">${book.description}</p>
                ${adminControls}
            </div>
        `;
        libraryGrid.appendChild(card);
    });
}

// --- Sync state back to storage ---
function saveToStorage() {
    localStorage.setItem('school_library', JSON.stringify(library));
    displayBooks(library);
}

// --- Controller Handlers ---

// Toggle Admin view layout privileges
adminToggleBtn.addEventListener('click', () => {
    isAdminMode = !isAdminMode;
    if (isAdminMode) {
        adminPanel.classList.remove('hidden');
        adminToggleBtn.innerHTML = `<i class="fa-solid fa-graduation-cap"></i> Student View`;
        adminToggleBtn.style.backgroundColor = '#2563eb';
    } else {
        adminPanel.classList.add('hidden');
        adminToggleBtn.innerHTML = `<i class="fa-solid fa-user-gear"></i> Admin View`;
        adminToggleBtn.style.backgroundColor = '#0f172a';
        resetForm();
    }
    displayBooks(library); // Rerender items to add or remove editing buttons
});

// Create Or Update submission logic
bookForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const bookId = bookIdInput.value;
    const bookData = {
        title: titleInput.value.trim(),
        author: authorInput.value.trim(),
        category: categoryInput.value,
        cover: coverInput.value.trim(),
        description: descInput.value.trim()
    };

    if (bookId) {
        // --- EDIT CONTEXT MODE ---
        const targetIndex = library.findIndex(b => b.id === bookId);
        if (targetIndex !== -1) {
            library[targetIndex] = { id: bookId, ...bookData };
        }
    } else {
        // --- UPLOAD NEW BOOK MODE ---
        const newBook = {
            id: Date.now().toString(), // Generates a unique safe string ID
            ...bookData
        };
        library.unshift(newBook); // Prepend to the top of the collection list
    }

    saveToStorage();
    resetForm();
});

// Prepare inputs for execution modifications
window.prepareEdit = function(id) {
    const targetBook = library.find(b => b.id === id);
    if (!targetBook) return;

    // Populate existing field variables inside inputs
    bookIdInput.value = targetBook.id;
    titleInput.value = targetBook.title;
    authorAuthor = authorInput.value = targetBook.author;
    categoryInput.value = targetBook.category;
    coverInput.value = targetBook.cover;
    descInput.value = targetBook.description;

    // Swap text indicators to express active processing adjustments
    submitBtn.innerHTML = `<i class="fa-solid fa-floppy-disk"></i> Save Content Changes`;
    cancelBtn.classList.remove('hidden');
    
    // Smooth scroll straight into view workspace focus adjustments
    adminPanel.scrollIntoView({ behavior: 'smooth' });
};

// --- DELETE OPERATION ---
window.deleteBook = function(id) {
    if (confirm('Are you certain you wish to purge this book catalog record entirely from system tracking?')) {
        library = library.filter(book => book.id !== id);
        
        // If they deleted an object currently loaded onto active adjustments, reset fields.
        if (bookIdInput.value === id) resetForm();
        
        saveToStorage();
    }
};

// Reset interface inputs configuration setup mapping back cleanly
function resetForm() {
    bookForm.reset();
    bookIdInput.value = '';
    submitBtn.innerHTML = `<i class="fa-solid fa-plus"></i> Upload Book`;
    cancelBtn.classList.add('hidden');
}

cancelBtn.addEventListener('click', resetForm);

// --- SEARCH FILTER HANDLING ---
searchInput.addEventListener('input', (e) => {
    const searchTerm = e.target.value.toLowerCase().trim();
    
    const filteredResults = library.filter(book => {
        return book.title.toLowerCase().includes(searchTerm) || 
               book.author.toLowerCase().includes(searchTerm) || 
               book.category.toLowerCase().includes(searchTerm) ||
               book.description.toLowerCase().includes(searchTerm);
    });
    
    displayBooks(filteredResults);
});

// Run Initial App Mount Load execution loop on startup
displayBooks(library);