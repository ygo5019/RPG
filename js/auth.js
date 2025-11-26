// js/auth.js

const defaultPlayer = {
    level: 1,
    currentHp: 50,
    maxHp: 50,
    currentXp: 0,
    maxXp: 100,
    xpMultiplier: 1.5,
    attack: 2,
    defense: 2,
    dodge: 0.5,
    gold: 0,
    inventory: [],
    activeAction: null // { type, totalTime, remainingTime, lastTick }
};

function register() {
    const user = document.getElementById('username').value;
    const pass = document.getElementById('password').value;
    const msg = document.getElementById('msg');

    if (!user || !pass) { msg.innerText = "Preencha tudo."; return; }
    if (localStorage.getItem(user)) { msg.innerText = "Usuário existe!"; return; }

    const accountData = {
        password: pass,
        playerData: { ...defaultPlayer }
    };

    localStorage.setItem(user, JSON.stringify(accountData));
    msg.style.color = "#fff";
    msg.innerText = "Conta criada! Faça login.";
}

function login() {
    const user = document.getElementById('username').value;
    const pass = document.getElementById('password').value;
    const msg = document.getElementById('msg');
    const stored = localStorage.getItem(user);

    if (!stored) { msg.innerText = "Usuário não encontrado."; return; }
    
    const account = JSON.parse(stored);
    if (account.password === pass) {
        sessionStorage.setItem('loggedUser', user);
        window.location.href = "pages/hub.html";
    } else {
        msg.innerText = "Senha incorreta.";
    }
}