// API Base URL
const API_URL = '/books';

// Global Books Data State
let books = [];

// DOM Elements
const booksGrid = document.getElementById('books-grid');
const loader = document.getElementById('loader');
const emptyState = document.getElementById('empty-state');
const searchInput = document.getElementById('search-input');

// Stats Elements
const statTotalBooks = document.getElementById('stat-total-books');
const statTotalValue = document.getElementById('stat-total-value');
const statTotalAuthors = document.getElementById('stat-total-authors');

// Modal Elements
const addModal = document.getElementById('add-modal');
const editModal = document.getElementById('edit-modal');

// Buttons
const btnOpenAddModal = document.getElementById('btn-open-add-modal');
const btnCloseAddModal = document.getElementById('btn-close-add-modal');
const btnCancelAdd = document.getElementById('btn-cancel-add');
const btnEmptyAdd = document.getElementById('btn-empty-add');

const btnCloseEditModal = document.getElementById('btn-close-edit-modal');
const btnCancelEdit = document.getElementById('btn-cancel-edit');

// Forms
const addBookForm = document.getElementById('add-book-form');
const editBookForm = document.getElementById('edit-book-form');

// Toast Notification Manager
function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    let iconClass = 'fa-circle-info';
    if (type === 'success') iconClass = 'fa-circle-check';
    if (type === 'error') iconClass = 'fa-circle-xmark';
    
    toast.innerHTML = `
        <i class="fa-solid ${iconClass} toast-icon"></i>
        <div class="toast-message">${message}</div>
    `;
    
    container.appendChild(toast);
    
    // Slide out and remove toast after 4s
    setTimeout(() => {
        toast.style.transform = 'translateX(120%)';
        toast.style.opacity = '0';
        setTimeout(() => toast.remove(), 300);
    }, 3500);
}

// Fetch All Books
async function fetchBooks() {
    toggleLoader(true);
    try {
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error('Failed to retrieve catalog data');
        books = await response.json();
        if (books === null) books = []; // GORM returns null for empty table
        renderDashboard();
    } catch (error) {
        showToast(error.message, 'error');
        booksGrid.innerHTML = '';
        emptyState.classList.add('hidden');
    } finally {
        toggleLoader(false);
    }
}

// Render Dashboard (Stats & Book Grid)
function renderDashboard(filterText = '') {
    const filtered = books.filter(book => {
        const query = filterText.toLowerCase();
        return (
            (book.name && book.name.toLowerCase().includes(query)) ||
            (book.author && book.author.toLowerCase().includes(query)) ||
            (book.publisher && book.publisher.toLowerCase().includes(query))
        );
    });

    updateStats(filtered);
    renderGrid(filtered);
}

// Update Dashboard Statistics Cards
function updateStats(bookList) {
    statTotalBooks.innerText = bookList.length;
    
    const totalVal = bookList.reduce((sum, b) => sum + (b.price || 0), 0);
    statTotalValue.innerText = `$${totalVal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    
    const authors = new Set(bookList.map(b => b.author).filter(Boolean));
    statTotalAuthors.innerText = authors.size;
}

// Populate Grid UI
function renderGrid(bookList) {
    booksGrid.innerHTML = '';
    
    if (bookList.length === 0) {
        emptyState.classList.remove('hidden');
        booksGrid.classList.add('hidden');
        return;
    }
    
    emptyState.classList.add('hidden');
    booksGrid.classList.remove('hidden');

    bookList.forEach(book => {
        const card = document.createElement('div');
        card.className = 'book-card';
        card.innerHTML = `
            <span class="book-badge">Book #${book.ID}</span>
            <div class="book-cover-placeholder">
                <i class="fa-solid fa-book"></i>
            </div>
            <div class="book-info">
                <h3 class="book-title" title="${book.name || 'Untitled'}">${book.name || 'Untitled'}</h3>
                <p class="book-author"><i class="fa-solid fa-feather-pointed"></i> ${book.author || 'Unknown'}</p>
                <p class="book-publisher"><i class="fa-solid fa-building-columns"></i> ${book.publisher || 'N/A'}</p>
            </div>
            <div class="book-footer">
                <div class="book-price">$${(book.price || 0).toFixed(2)}</div>
                <div class="book-actions">
                    <button class="action-btn edit-btn" onclick="openEditModal(${book.ID})" title="Edit Details">
                        <i class="fa-regular fa-pen-to-square"></i>
                    </button>
                    <button class="action-btn delete-btn" onclick="deleteBook(${book.ID})" title="Delete Book">
                        <i class="fa-regular fa-trash-can"></i>
                    </button>
                </div>
            </div>
        `;
        booksGrid.appendChild(card);
    });
}

// Create New Book
addBookForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const payload = {
        name: document.getElementById('add-title').value,
        author: document.getElementById('add-author').value,
        publisher: document.getElementById('add-publisher').value,
        price: parseFloat(document.getElementById('add-price').value)
    };

    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        
        if (!response.ok) throw new Error('Failed to create book record');
        
        showToast('Book created successfully!', 'success');
        closeModals();
        addBookForm.reset();
        await fetchBooks();
    } catch (error) {
        showToast(error.message, 'error');
    }
});

// Delete Book
async function deleteBook(id) {
    if (!confirm('Are you sure you want to delete this book?')) return;
    
    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'DELETE'
        });
        
        if (!response.ok) throw new Error('Failed to delete book record');
        
        showToast('Book removed from catalog', 'success');
        await fetchBooks();
    } catch (error) {
        showToast(error.message, 'error');
    }
}

// Open Edit Modal with Existing Values
function openEditModal(id) {
    const book = books.find(b => b.ID === id);
    if (!book) return;

    document.getElementById('edit-id').value = book.ID;
    document.getElementById('edit-title').value = book.name || '';
    document.getElementById('edit-author').value = book.author || '';
    document.getElementById('edit-publisher').value = book.publisher || '';
    document.getElementById('edit-price').value = book.price || '';
    
    editModal.classList.remove('hidden');
}

// Submit Edited Details
editBookForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('edit-id').value;
    const payload = {
        name: document.getElementById('edit-title').value,
        author: document.getElementById('edit-author').value,
        publisher: document.getElementById('edit-publisher').value,
        price: parseFloat(document.getElementById('edit-price').value)
    };

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        
        if (!response.ok) throw new Error('Failed to update book details');
        
        showToast('Book details updated!', 'success');
        closeModals();
        await fetchBooks();
    } catch (error) {
        showToast(error.message, 'error');
    }
});

// Event Listeners for Opening/Closing Modals
btnOpenAddModal.addEventListener('click', () => addModal.classList.remove('hidden'));
btnEmptyAdd.addEventListener('click', () => addModal.classList.remove('hidden'));

const closeModals = () => {
    addModal.classList.add('hidden');
    editModal.classList.add('hidden');
};

btnCloseAddModal.addEventListener('click', closeModals);
btnCancelAdd.addEventListener('click', closeModals);
btnCloseEditModal.addEventListener('click', closeModals);
btnCancelEdit.addEventListener('click', closeModals);

// Close modals when clicking outside
window.addEventListener('click', (e) => {
    if (e.target === addModal || e.target === editModal) closeModals();
});

// Search input handler
searchInput.addEventListener('input', (e) => {
    renderDashboard(e.target.value);
});

// UI Helpers
function toggleLoader(show) {
    if (show) {
        loader.classList.remove('hidden');
        booksGrid.classList.add('hidden');
        emptyState.classList.add('hidden');
    } else {
        loader.classList.add('hidden');
    }
}

// App Initialization
document.addEventListener('DOMContentLoaded', fetchBooks);
