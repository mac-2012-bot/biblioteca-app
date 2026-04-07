// Sistema de Autenticação

const AUTH_KEY = 'biblioteca_auth';
const USERS_KEY = 'biblioteca_users';

// Verificar se já está logado
document.addEventListener('DOMContentLoaded', function() {
    const currentUser = getCurrentUser();
    
    // Se estiver na página de login e já estiver autenticado, redirecionar
    if (window.location.pathname.includes('index.html') && currentUser) {
        window.location.href = 'dashboard.html';
        return;
    }
    
    // Se estiver no dashboard e não estiver autenticado, redirecionar
    if (window.location.pathname.includes('dashboard.html') && !currentUser) {
        window.location.href = 'index.html';
        return;
    }
    
    setupAuthListeners();
});

function setupAuthListeners() {
    // Toggle entre login e registo
    const showRegister = document.getElementById('showRegister');
    const showLogin = document.getElementById('showLogin');
    
    if (showRegister) {
        showRegister.addEventListener('click', function(e) {
            e.preventDefault();
            document.getElementById('loginForm').style.display = 'none';
            document.getElementById('registerForm').style.display = 'block';
        });
    }
    
    if (showLogin) {
        showLogin.addEventListener('click', function(e) {
            e.preventDefault();
            document.getElementById('registerForm').style.display = 'none';
            document.getElementById('loginForm').style.display = 'block';
        });
    }
    
    // Login
    const loginForm = document.getElementById('loginFormElement');
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            handleLogin();
        });
    }
    
    // Registo
    const registerForm = document.getElementById('registerFormElement');
    if (registerForm) {
        registerForm.addEventListener('submit', function(e) {
            e.preventDefault();
            handleRegister();
        });
    }
}

function handleLogin() {
    const username = document.getElementById('loginUsername').value.trim();
    const password = document.getElementById('loginPassword').value;
    
    if (!username || !password) {
        showError('Por favor, preenche todos os campos');
        return;
    }
    
    const users = getUsers();
    const user = users.find(u => u.username === username);
    
    if (!user) {
        showError('Utilizador não encontrado');
        return;
    }
    
    if (user.password !== hashPassword(password)) {
        showError('Password incorreta');
        return;
    }
    
    // Login bem-sucedido
    setCurrentUser(user);
    window.location.href = 'dashboard.html';
}

function handleRegister() {
    const username = document.getElementById('regUsername').value.trim();
    const password = document.getElementById('regPassword').value;
    const passwordConfirm = document.getElementById('regPasswordConfirm').value;
    
    if (!username || !password || !passwordConfirm) {
        showError('Por favor, preenche todos os campos');
        return;
    }
    
    if (password !== passwordConfirm) {
        showError('As passwords não coincidem');
        return;
    }
    
    if (password.length < 4) {
        showError('A password deve ter pelo menos 4 caracteres');
        return;
    }
    
    const users = getUsers();
    
    if (users.find(u => u.username === username)) {
        showError('Este username já existe');
        return;
    }
    
    // Criar novo utilizador
    const newUser = {
        id: Date.now().toString(),
        username: username,
        password: hashPassword(password),
        createdAt: new Date().toISOString()
    };
    
    users.push(newUser);
    saveUsers(users);
    
    // Login automático
    setCurrentUser(newUser);
    window.location.href = 'dashboard.html';
}

function getUsers() {
    const usersJson = localStorage.getItem(USERS_KEY);
    return usersJson ? JSON.parse(usersJson) : [];
}

function saveUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function getCurrentUser() {
    const authJson = sessionStorage.getItem(AUTH_KEY);
    return authJson ? JSON.parse(authJson) : null;
}

function setCurrentUser(user) {
    // Não guardar a password na sessão
    const sessionUser = {
        id: user.id,
        username: user.username
    };
    sessionStorage.setItem(AUTH_KEY, JSON.stringify(sessionUser));
}

function logout() {
    sessionStorage.removeItem(AUTH_KEY);
    window.location.href = 'index.html';
}

function hashPassword(password) {
    // Simple hash para demonstração (não usar em produção!)
    let hash = 0;
    for (let i = 0; i < password.length; i++) {
        const char = password.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash;
    }
    return hash.toString();
}

function showError(message) {
    // Verificar se já existe uma mensagem de erro
    const existingError = document.querySelector('.error-message');
    if (existingError) {
        existingError.remove();
    }
    
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.style.cssText = 'background: #fed7d7; color: #c53030; padding: 12px; border-radius: 8px; margin-bottom: 15px;';
    errorDiv.textContent = message;
    
    const form = document.querySelector('.form-section[style="display: block;"] form') || 
                 document.querySelector('.form-section form');
    form.parentNode.insertBefore(errorDiv, form);
    
    setTimeout(() => {
        errorDiv.remove();
    }, 5000);
}