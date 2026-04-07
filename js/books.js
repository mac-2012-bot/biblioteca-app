// Gestão de Livros

const BOOKS_KEY = 'biblioteca_books';

function getBooks() {
    const currentUser = getCurrentUser();
    if (!currentUser) return [];
    
    const booksJson = localStorage.getItem(`${BOOKS_KEY}_${currentUser.id}`);
    return booksJson ? JSON.parse(booksJson) : [];
}

function saveBooks(books) {
    const currentUser = getCurrentUser();
    if (!currentUser) return;
    
    localStorage.setItem(`${BOOKS_KEY}_${currentUser.id}`, JSON.stringify(books));
}

function addBook(bookData) {
    const books = getBooks();
    const newBook = {
        id: Date.now().toString(),
        ...bookData,
        createdAt: new Date().toISOString()
    };
    books.push(newBook);
    saveBooks(books);
    return newBook;
}

function updateBook(id, bookData) {
    const books = getBooks();
    const index = books.findIndex(b => b.id === id);
    if (index !== -1) {
        books[index] = { ...books[index], ...bookData };
        saveBooks(books);
        return books[index];
    }
    return null;
}

function deleteBook(id) {
    const books = getBooks();
    const filtered = books.filter(b => b.id !== id);
    saveBooks(filtered);
}

function getBook(id) {
    const books = getBooks();
    return books.find(b => b.id === id);
}

function searchBooks(query) {
    const books = getBooks();
    if (!query || query.trim() === '') return books;
    
    const lowerQuery = query.toLowerCase();
    return books.filter(book => 
        book.title.toLowerCase().includes(lowerQuery) ||
        book.author.toLowerCase().includes(lowerQuery) ||
        (book.isbn && book.isbn.toLowerCase().includes(lowerQuery))
    );
}

function getStats() {
    const books = getBooks();
    const authors = [...new Set(books.map(b => b.author))];
    
    return {
        total: books.length,
        authors: authors.length
    };
}

function exportData() {
    const currentUser = getCurrentUser();
    if (!currentUser) return null;
    
    const data = {
        user: currentUser,
        books: getBooks(),
        exportedAt: new Date().toISOString()
    };
    
    return JSON.stringify(data, null, 2);
}

function importData(jsonString) {
    try {
        const data = JSON.parse(jsonString);
        const currentUser = getCurrentUser();
        
        if (!currentUser || !data.books) {
            return false;
        }
        
        // Adicionar livros importados
        const existingBooks = getBooks();
        const newBooks = data.books.filter(importedBook => 
            !existingBooks.some(existingBook => existingBook.id === importedBook.id)
        );
        
        saveBooks([...existingBooks, ...newBooks]);
        return true;
    } catch (e) {
        console.error('Erro ao importar:', e);
        return false;
    }
}