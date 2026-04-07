// Aplicação Principal - Dashboard

document.addEventListener('DOMContentLoaded', function() {
    // Verificar autenticação
    const currentUser = getCurrentUser();
    if (!currentUser) {
        window.location.href = 'index.html';
        return;
    }
    
    // Mostrar username
    document.getElementById('userDisplay').textContent = `Olá, ${currentUser.username}!`;
    
    // Carregar dados iniciais
    updateStats();
    renderBooks();
    
    // Event listeners
    setupDashboardListeners();
});

function setupDashboardListeners() {
    // Logout
    document.getElementById('logoutBtn').addEventListener('click', logout);
    
    // Adicionar livro
    document.getElementById('addBookBtn').addEventListener('click', () => {
        openBookModal();
    });
    
    // Fechar modais
    document.querySelector('.close').addEventListener('click', closeBookModal);
    document.getElementById('cancelBtn').addEventListener('click', closeBookModal);
    document.querySelector('.close-view').addEventListener('click', closeViewModal);
    
    // Submeter formulário de livro
    document.getElementById('bookForm').addEventListener('submit', handleBookSubmit);
    
    // Pesquisa
    document.getElementById('searchInput').addEventListener('input', debounce(function() {
        renderBooks();
    }, 300));
    
    // Exportar
    document.getElementById('exportBtn').addEventListener('click', handleExport);
    
    // Importar
    document.getElementById('importBtn').addEventListener('change', handleImport);
    
    // Fechar modal ao clicar fora
    window.addEventListener('click', function(e) {
        if (e.target.classList.contains('modal')) {
            e.target.style.display = 'none';
        }
    });
}

function updateStats() {
    const stats = getStats();
    document.getElementById('totalBooks').textContent = stats.total;
    document.getElementById('totalAuthors').textContent = stats.authors;
}

function renderBooks() {
    const searchQuery = document.getElementById('searchInput').value;
    const books = searchQuery ? searchBooks(searchQuery) : getBooks();
    const booksList = document.getElementById('booksList');
    
    if (books.length === 0) {
        booksList.innerHTML = `
            <div class="no-books" style="grid-column: 1/-1;">
                <h2>📚 Nenhum livro encontrado</h2>
                <p>Adiciona o teu primeiro livro clicando no botão acima!</p>
            </div>
        `;
        return;
    }
    
    booksList.innerHTML = books.map(book => `
        <div class="book-card" data-id="${book.id}">
            <h3>${escapeHtml(book.title)}</h3>
            <p><strong>Autor:</strong> ${escapeHtml(book.author)}</p>
            ${book.isbn ? `<p><strong>ISBN:</strong> ${escapeHtml(book.isbn)}</p>` : ''}
            ${book.year ? `<p><strong>Ano:</strong> ${book.year}</p>` : ''}
            ${book.description ? `<p>${escapeHtml(book.description.substring(0, 100))}${book.description.length > 100 ? '...' : ''}</p>` : ''}
            ${book.content ? '<p style="color: #667eea;">📄 Contém texto</p>' : ''}
            <div class="book-actions">
                <button class="btn btn-secondary" onclick="viewBook('${book.id}')">👁️ Ver</button>
                <button class="btn btn-secondary" onclick="editBook('${book.id}')">✏️ Editar</button>
                <button class="btn btn-danger" onclick="deleteBookConfirm('${book.id}')">🗑️</button>
            </div>
        </div>
    `).join('');
}

function openBookModal(book = null) {
    const modal = document.getElementById('bookModal');
    const title = document.getElementById('modalTitle');
    const form = document.getElementById('bookForm');
    
    if (book) {
        title.textContent = 'Editar Livro';
        document.getElementById('bookId').value = book.id;
        document.getElementById('bookTitle').value = book.title;
        document.getElementById('bookAuthor').value = book.author;
        document.getElementById('bookISBN').value = book.isbn || '';
        document.getElementById('bookYear').value = book.year || '';
        document.getElementById('bookDescription').value = book.description || '';
        document.getElementById('bookContent').value = book.content || '';
    } else {
        title.textContent = 'Adicionar Livro';
        form.reset();
        document.getElementById('bookId').value = '';
    }
    
    modal.style.display = 'flex';
}

function closeBookModal() {
    document.getElementById('bookModal').style.display = 'none';
}

function openViewModal(book) {
    const modal = document.getElementById('viewModal');
    const content = document.getElementById('viewBookContent');
    
    content.innerHTML = `
        <h2>${escapeHtml(book.title)}</h2>
        <p><strong>Autor:</strong> ${escapeHtml(book.author)}</p>
        ${book.isbn ? `<p><strong>ISBN:</strong> ${escapeHtml(book.isbn)}</p>` : ''}
        ${book.year ? `<p><strong>Ano:</strong> ${book.year}</p>` : ''}
        ${book.description ? `<p><strong>Descrição:</strong><br>${escapeHtml(book.description)}</p>` : ''}
        ${book.content ? `
            <h3>Conteúdo:</h3>
            <div class="book-content-view">${escapeHtml(book.content)}</div>
            <button class="btn btn-secondary" onclick="downloadTxt('${book.id}')">📥 Download TXT</button>
        ` : '<p><em>Sem conteúdo de texto</em></p>'}
    `;
    
    modal.style.display = 'flex';
}

function closeViewModal() {
    document.getElementById('viewModal').style.display = 'none';
}

function handleBookSubmit(e) {
    e.preventDefault();
    
    const bookId = document.getElementById('bookId').value;
    const bookData = {
        title: document.getElementById('bookTitle').value.trim(),
        author: document.getElementById('bookAuthor').value.trim(),
        isbn: document.getElementById('bookISBN').value.trim(),
        year: document.getElementById('bookYear').value,
        description: document.getElementById('bookDescription').value.trim(),
        content: document.getElementById('bookContent').value
    };
    
    if (bookId) {
        updateBook(bookId, bookData);
    } else {
        addBook(bookData);
    }
    
    closeBookModal();
    updateStats();
    renderBooks();
}

function viewBook(id) {
    const book = getBook(id);
    if (book) {
        openViewModal(book);
    }
}

function editBook(id) {
    const book = getBook(id);
    if (book) {
        openBookModal(book);
    }
}

function deleteBookConfirm(id) {
    if (confirm('Tens a certeza que queres eliminar este livro?')) {
        deleteBook(id);
        updateStats();
        renderBooks();
    }
}

function downloadTxt(bookId) {
    const book = getBook(bookId);
    if (!book || !book.content) return;
    
    const blob = new Blob([book.content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${book.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

function handleExport() {
    const data = exportData();
    if (!data) {
        alert('Erro ao exportar dados');
        return;
    }
    
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `biblioteca_backup_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

function handleImport(e) {
    const file = e.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = function(event) {
        const success = importData(event.target.result);
        if (success) {
            alert('Dados importados com sucesso!');
            updateStats();
            renderBooks();
        } else {
            alert('Erro ao importar dados. Verifica o formato do ficheiro.');
        }
    };
    reader.readAsText(file);
    e.target.value = '';
}

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}