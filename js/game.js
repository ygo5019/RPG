// js/game.js

// --- 1. CONFIGURAÇÃO DE ITENS E PREÇOS ---
const itemData = {
    "Rabo de Rato": 2,
    "Queijo Velho": 5,
    "Pele de Lobo": 10,
    "Presa Afiada": 15,
    "Osso": 8,
    "Espada Enferrujada": 25,
    "Picareta": 40,
    "Barra de Ouro": 125
};

// --- 2. VERIFICAÇÃO DE LOGIN E CARREGAMENTO ---
const loggedUser = sessionStorage.getItem('loggedUser');
if (!loggedUser) {
    window.location.href = "../index.html";
}

let accountData = JSON.parse(localStorage.getItem(loggedUser));
let player = accountData.playerData;

// --- MIGRATION CHECK (Compatibilidade com contas antigas) ---
// Garante que todas as propriedades existam
if (player.gold === undefined) player.gold = 0;
if (player.inventory === undefined) player.inventory = [];
if (player.activeAction === undefined) player.activeAction = null;
if (player.boostExpires === undefined) player.boostExpires = 0;

// Helper: Verifica se o Boost está ativo agora
function isBoostActive() {
    return Date.now() < player.boostExpires;
}

// --- 3. MOTOR DE TEMPO (TIME ENGINE) ---

// A. PROCESSAMENTO OFFLINE (Ao carregar a página)
if (player.activeAction) {
    const now = Date.now();
    const lastTick = player.activeAction.lastTick || now;
    const elapsedReal = now - lastTick; // Tempo real que passou

    // Se tiver boost ativo, aplica 3x também no offline (generosidade)
    // Caso contrário, offline é 1x
    const multiplier = isBoostActive() ? 3.0 : 1.0;

    player.activeAction.remainingTime -= (elapsedReal * multiplier);
    player.activeAction.lastTick = now;

    // Verifica se terminou enquanto estava fora
    if (player.activeAction.remainingTime <= 0) {
        completeAction(player.activeAction);
    }
}
saveData(); // Salva o cálculo offline imediatamente

// B. PROCESSAMENTO ONLINE (Game Loop)
// Roda a cada 1 segundo (1000ms)
setInterval(() => {
    // 1. Lógica de Tempo da Ação
    if (player.activeAction) {
        const now = Date.now();
        const delta = now - player.activeAction.lastTick;

        // CÁLCULO DE VELOCIDADE
        // Padrão Online: 1.25x
        // Boost Ativo: 3.0x
        let speedMultiplier = 1.25;
        if (isBoostActive()) speedMultiplier = 3.0;

        const effectiveDelta = delta * speedMultiplier;

        player.activeAction.remainingTime -= effectiveDelta;
        player.activeAction.lastTick = now;

        if (player.activeAction.remainingTime <= 0) {
            completeAction(player.activeAction);
        }

        saveData(); // Salva progresso constante
    }

    // 2. Atualiza a UI a cada segundo (para ver o relógio e barras andando)
    updateUI();

}, 1000);

// --- 4. LÓGICA DE COMPLETAR AÇÃO ---
function completeAction(action) {
    let message = "";

    if (action.type === 'train_atk') {
        player.attack += 1;
        message = "💪 TREINO CONCLUÍDO: +1 Ataque!";
    } else if (action.type === 'train_def') {
        player.defense += 1;
        message = "🛡️ TREINO CONCLUÍDO: +1 Defesa!";
    } else if (action.type === 'train_dodge') {
        player.dodge = parseFloat((player.dodge + 0.1).toFixed(2));
        message = "💨 TREINO CONCLUÍDO: +0.1% Esquiva!";
    } else if (action.type === 'resting') {
        player.currentHp = player.maxHp;
        message = "💤 DESCANSADO: Sua vida foi totalmente restaurada!";
    }

    player.activeAction = null;
    saveData();

    // Pequeno delay para a UI atualizar antes do alerta travar a tela
    setTimeout(() => alert(message), 100);
}

// --- 5. FUNÇÕES DE UI E UTILITÁRIOS ---

function saveData() {
    accountData.playerData = player;
    localStorage.setItem(loggedUser, JSON.stringify(accountData));
}

function updateUI() {
    // Top Bar Info
    const elUser = document.getElementById('nav-username');
    const elGold = document.getElementById('nav-gold');
    if (elUser) elUser.innerText = loggedUser.toUpperCase();
    if (elGold) elGold.innerText = Math.floor(player.gold);

    // --- INDICADOR DE BOOST (Timer) ---
    const boostDiv = document.getElementById('boost-timer');
    if (boostDiv) {
        if (isBoostActive()) {
            const timeLeft = player.boostExpires - Date.now();
            const min = Math.floor(timeLeft / 60000); // Minutos restantes
            boostDiv.innerHTML = `🔥 BOOST ATIVO: ${min}m`;
            boostDiv.style.display = "block";
        } else {
            boostDiv.style.display = "none";
        }
    }

    // --- STATUS DO JOGADOR ---
    const statusDiv = document.getElementById('player-status-text');
    if (statusDiv) {
        if (player.activeAction) {
            // Converte ms restantes para MM:SS
            const totalSeconds = Math.max(0, Math.floor(player.activeAction.remainingTime / 1000));
            const minutes = Math.floor(totalSeconds / 60);
            const seconds = totalSeconds % 60;
            const timeString = `${minutes}:${seconds.toString().padStart(2, '0')}`;

            // Texto da velocidade
            const currentSpeed = isBoostActive() ? "3x" : "1.25x";

            statusDiv.innerHTML = `<span style="color: #ffeb3b">⚡ ${getActionName(player.activeAction.type)} (${timeString}) <span style="font-size:10px; border:1px solid #555; padding:2px; border-radius:3px;">🚀 ${currentSpeed}</span></span>`;
        } else {
            statusDiv.innerHTML = `<span style="color: #4CAF50">🟢 Livre</span>`;
        }
    }

    // --- ATUALIZAÇÃO DE BARRAS (Só se existirem na tela) ---
    if (document.getElementById('bar-hp')) {
        // Vida
        const hpPercent = (player.currentHp / player.maxHp) * 100;
        document.getElementById('bar-hp').style.width = `${Math.min(100, hpPercent)}%`;
        document.getElementById('text-hp').innerText = `${Math.floor(player.currentHp)} / ${player.maxHp}`;

        // XP
        const xpPercent = (player.currentXp / player.maxXp) * 100;
        document.getElementById('bar-xp').style.width = `${Math.min(100, xpPercent)}%`;
        document.getElementById('text-level').innerText = player.level;
        document.getElementById('xp-details').innerText = `${Math.floor(player.currentXp)} / ${Math.floor(player.maxXp)}`;

        // Stats Numéricos
        document.getElementById('stat-atk').innerText = player.attack;
        document.getElementById('stat-def').innerText = player.defense;
        document.getElementById('stat-dodge').innerText = player.dodge;
    }
}

function getActionName(type) {
    const names = {
        'train_atk': 'Treinando Força',
        'train_def': 'Treinando Defesa',
        'train_dodge': 'Treinando Agilidade',
        'resting': 'Dormindo'
    };
    return names[type] || 'Ocupado';
}

// --- 6. SISTEMA DE INVENTÁRIO (Vendas) ---

function toggleInventory() {
    const modal = document.getElementById('inventory-modal');
    const list = document.getElementById('inventory-list');

    if (modal.style.display === 'flex') {
        modal.style.display = 'none';
    } else {
        renderInventory(list);
        modal.style.display = 'flex';
    }
}

function renderInventory(listElement) {
    listElement.innerHTML = "";
    if (player.inventory.length === 0) {
        listElement.innerHTML = "<li style='text-align:center; padding:20px; color:#666'>Vazio...</li>";
        return;
    }

    // Agrupa itens repetidos
    const itemCounts = {};
    player.inventory.forEach(item => itemCounts[item] = (itemCounts[item] || 0) + 1);

    // Mensagem de ajuda
    const infoMsg = document.createElement('div');
    infoMsg.innerText = "Dica: Clique 2x no item para vender.";
    infoMsg.style.cssText = "font-size: 12px; color: #888; text-align: center; margin-bottom: 10px;";
    listElement.appendChild(infoMsg);

    // Cria lista
    for (const [itemName, quantity] of Object.entries(itemCounts)) {
        const li = document.createElement('li');
        const price = itemData[itemName] || 1;

        li.style.cssText = "display: flex; justify-content: space-between; padding: 10px; border-bottom: 1px solid #333; cursor: pointer; user-select: none;";
        li.title = `Vender por ${price} ouro`;

        li.innerHTML = `
            <span>${itemName}</span>
            <span style="color: #888;">x${quantity} ($${price})</span>
        `;

        // Evento de Venda
        li.ondblclick = () => sellItem(itemName);

        listElement.appendChild(li);
    }
}

function sellItem(itemName) {
    // Encontra o item no array original
    const index = player.inventory.indexOf(itemName);
    if (index > -1) {
        const price = itemData[itemName] || 1;

        player.inventory.splice(index, 1); // Remove 1 unidade
        player.gold += price;

        saveData();

        // Atualiza a lista visualmente
        document.getElementById('nav-gold').innerText = Math.floor(player.gold);
        renderInventory(document.getElementById('inventory-list'));
    }
}

// --- 7. NAVEGAÇÃO ---

function goToDungeon() {
    // Dungeons permitidas mesmo treinando (multitarefa)
    window.location.href = "dungeon.html";
}

function goToTrain() {
    // Bloqueia se já estiver treinando (para não sobrescrever sem querer)
    if (player.activeAction && player.activeAction.type.includes('train')) {
        alert("Você já está treinando!");
        return;
    }
    window.location.href = "train.html";
}

function goToCabare() {
    window.location.href = "cabare.html";
}

function logout() {
    sessionStorage.removeItem('loggedUser');
    window.location.href = "../index.html";
}

// Inicializa UI na primeira carga
updateUI();