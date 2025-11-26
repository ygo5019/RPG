// js/cabare.js

const loggedUser = sessionStorage.getItem('loggedUser');
if (!loggedUser) window.location.href = "../index.html";
let accountData = JSON.parse(localStorage.getItem(loggedUser));
let player = accountData.playerData;

const missingHp = player.maxHp - player.currentHp;
const healCost = Math.ceil(missingHp * 1);
const restMinutes = Math.ceil(missingHp / 10);

document.getElementById('display-gold').innerText = Math.floor(player.gold);
if (missingHp <= 0) {
    document.getElementById('heal-cost').innerText = "Saudável";
    document.getElementById('rest-time').innerText = "Sem sono";
} else {
    document.getElementById('heal-cost').innerText = `Custo: ${healCost} Ouro`;
    document.getElementById('rest-time').innerText = `Tempo: ${restMinutes} min`;
}

function healInstant() {
    if (missingHp <= 0) { alert("Vida cheia!"); return; }
    if (player.gold >= healCost) {
        player.gold -= healCost;
        player.currentHp = player.maxHp;
        if(player.activeAction && player.activeAction.type === 'resting') player.activeAction = null;
        saveAndExit("Curado!");
    } else { alert("Sem ouro!"); }
}

function restSleep() {
    if (missingHp <= 0) { alert("Sem sono."); return; }
    if (player.activeAction && !confirm("Cancelar ação atual?")) return;
    
    if (confirm(`Dormir por ${restMinutes} min?`)) {
        const totalMs = restMinutes * 60 * 1000;
        player.activeAction = { type: 'resting', totalTime: totalMs, remainingTime: totalMs, lastTick: Date.now() };
        saveAndExit("Zzz...");
    }
}

function saveAndExit(msg) {
    accountData.playerData = player;
    localStorage.setItem(loggedUser, JSON.stringify(accountData));
    alert(msg); window.location.href = "hub.html";
}