// js/dungeon.js

const loggedUser = sessionStorage.getItem('loggedUser');
if (!loggedUser) window.location.href = "../index.html";
let accountData = JSON.parse(localStorage.getItem(loggedUser));
let player = accountData.playerData;

const dungeonData = [
    { id: 0, name: "Caverna dos Ratos", reqLevel: 1, enemy: { name: "Rato Gigante", hp: 20, maxHp: 20, atk: 1, xp: 20, gold: 5 }, drops: [{ item: "Rabo de Rato", chance: 50 }, { item: "Queijo Velho", chance: 20 }] },
    { id: 1, name: "Floresta Sombria", reqLevel: 2, enemy: { name: "Lobo", hp: 45, maxHp: 45, atk: 3, xp: 50, gold: 15 }, drops: [{ item: "Pele de Lobo", chance: 40 }, { item: "Presa Afiada", chance: 15 }] },
    { id: 2, name: "Cripta Esquecida", reqLevel: 5, enemy: { name: "Esqueleto", hp: 100, maxHp: 100, atk: 8, xp: 120, gold: 40 }, drops: [{ item: "Osso", chance: 60 }, { item: "Espada Enferrujada", chance: 10 }] }
];

let currentEnemy = null;
let isCombatActive = false;

function initDungeonList() {
    const list = document.getElementById('dungeon-list');
    list.innerHTML = "";
    dungeonData.forEach(d => {
        const isLocked = player.level < d.reqLevel;
        const card = document.createElement('div');
        card.className = `dungeon-card ${isLocked ? 'locked' : ''}`;
        card.innerHTML = `<h3>${d.name}</h3><p style="color:${isLocked?'#f44':'#888'}">Req Nível: ${d.reqLevel}</p><p>Inimigo: ${d.enemy.name}</p><div class="dungeon-loot-preview">Drops: ${d.drops.map(i=>i.item).join(', ')}</div>${!isLocked?`<button onclick="startCombat(${d.id})" style="margin-top:15px;width:100%">Entrar</button>`:''}`;
        list.appendChild(card);
    });
    updateHeaderHP();
}

function updateHeaderHP() { document.getElementById('combat-player-hp').innerText = `${Math.floor(player.currentHp)}/${player.maxHp}`; }

function startCombat(id) {
    if (player.currentHp <= 0) { alert("Sem vida!"); return; }
    const d = dungeonData.find(x => x.id === id);
    currentEnemy = { ...d.enemy, currentHp: d.enemy.hp, drops: d.drops };
    document.getElementById('selection-screen').style.display = 'none';
    document.getElementById('combat-screen').style.display = 'flex';
    document.getElementById('enemy-name').innerText = currentEnemy.name;
    document.getElementById('btn-attack').disabled = false;
    document.getElementById('btn-flee').style.display = 'inline-block';
    document.getElementById('btn-return').style.display = 'none';
    document.getElementById('combat-log').innerHTML = "";
    isCombatActive = true;
    log(`Batalha iniciada: ${d.name}`, 'info');
    updateCombatUI();
}

function updateCombatUI() {
    document.getElementById('display-player-hp').innerText = `${Math.floor(player.currentHp)}/${player.maxHp}`;
    document.getElementById('bar-player-hp').style.width = `${(player.currentHp/player.maxHp)*100}%`;
    document.getElementById('display-enemy-hp').innerText = `${currentEnemy.currentHp}/${currentEnemy.maxHp}`;
    document.getElementById('bar-enemy-hp').style.width = `${(currentEnemy.currentHp/currentEnemy.maxHp)*100}%`;
}

function log(msg, type='info') {
    const div = document.getElementById('combat-log');
    const p = document.createElement('div');
    p.className = `log-entry log-${type}`; p.innerText = `> ${msg}`;
    div.appendChild(p); div.scrollTop = div.scrollHeight;
}

function playerAttack() {
    if (!isCombatActive) return;
    const dmg = Math.floor(player.attack * (0.8 + Math.random() * 0.4));
    currentEnemy.currentHp -= dmg;
    log(`Você causou ${dmg} de dano!`, 'player');
    
    if (currentEnemy.currentHp <= 0) {
        currentEnemy.currentHp = 0; updateCombatUI(); winCombat(); return;
    }
    updateCombatUI();
    document.getElementById('btn-attack').disabled = true;
    setTimeout(enemyTurn, 600);
}

function enemyTurn() {
    if (!isCombatActive) return;
    if (Math.random() * 100 < player.dodge) { log(`Você esquivou!`, 'info'); }
    else {
        const dmg = Math.max(1, Math.floor(currentEnemy.atk * (0.8 + Math.random() * 0.4)) - Math.floor(player.defense/4));
        player.currentHp -= dmg;
        log(`${currentEnemy.name} causou ${dmg} dano!`, 'enemy');
    }
    if (player.currentHp <= 0) { player.currentHp = 0; updateCombatUI(); loseCombat(); return; }
    updateCombatUI();
    document.getElementById('btn-attack').disabled = false;
    saveData();
}

function winCombat() {
    isCombatActive = false;
    log(`VITÓRIA!`, 'gold');
    player.gold += currentEnemy.gold;
    player.currentXp += currentEnemy.xp;
    log(`Ganhou ${currentEnemy.gold} Ouro e ${currentEnemy.xp} XP.`, 'gold');
    currentEnemy.drops.forEach(d => {
        if (Math.random()*100 <= d.chance) { player.inventory.push(d.item); log(`DROP: ${d.item}!`, 'gold'); }
    });
    checkLevelUp(); saveData();
    document.getElementById('btn-attack').style.display='none';
    document.getElementById('btn-flee').style.display='none';
    document.getElementById('btn-return').style.display='inline-block';
}

function loseCombat() {
    isCombatActive = false; log("DERROTA", 'enemy'); player.currentHp = 1; saveData();
    document.getElementById('btn-attack').style.display='none';
    document.getElementById('btn-flee').style.display='none';
    document.getElementById('btn-return').innerText="Voltar";
    document.getElementById('btn-return').style.display='inline-block';
}

function checkLevelUp() {
    if (player.currentXp >= player.maxXp) {
        player.level++; player.currentXp -= player.maxXp; player.maxXp = Math.floor(player.maxXp * 1.5);
        player.maxHp += 10; player.currentHp = player.maxHp; player.attack++; player.defense++;
        log(`LEVEL UP! Nível ${player.level}`, 'info');
    }
}

function flee() { isCombatActive = false; log("Fugiu.", 'info'); document.getElementById('btn-attack').style.display='none'; document.getElementById('btn-flee').style.display='none'; document.getElementById('btn-return').style.display='inline-block'; }
function finishCombat() { window.location.href = "hub.html"; }
function saveData() { accountData.playerData = player; localStorage.setItem(loggedUser, JSON.stringify(accountData)); updateHeaderHP(); }

initDungeonList();