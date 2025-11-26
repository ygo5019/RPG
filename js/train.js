// js/train.js

const loggedUser = sessionStorage.getItem('loggedUser');
if (!loggedUser) window.location.href = "../index.html";
let accountData = JSON.parse(localStorage.getItem(loggedUser));
let player = accountData.playerData;

function startTrain(type) {
    if (player.activeAction) {
        if (!confirm("Já fazendo algo. Cancelar atual e começar este?")) return;
    }

    let mins = 0; let actionType = "";
    if (type === 'atk') { mins = 20; actionType = 'train_atk'; }
    else if (type === 'def') { mins = 20; actionType = 'train_def'; }
    else if (type === 'dodge') { mins = 15; actionType = 'train_dodge'; }

    const totalMs = mins * 60 * 1000;
    
    if (confirm(`Treinar por ${mins} minutos?`)) {
        player.activeAction = {
            type: actionType,
            totalTime: totalMs,
            remainingTime: totalMs,
            lastTick: Date.now()
        };
        accountData.playerData = player;
        localStorage.setItem(loggedUser, JSON.stringify(accountData));
        window.location.href = "hub.html";
    }
}