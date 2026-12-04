// ==================== СИСТЕМА БАНА, СЕЗОНЫ, РЕКОРДЫ И АДМИН-ПАНЕЛЬ ====================
function getLocalBan() {
    migrateLegacyKey('gameHubBanned');
    try {
        const raw = localStorage.getItem(userKey('gameHubBanned'));
        return raw ? JSON.parse(raw) : null;
    } catch { return null; }
}

function setLocalBan(data) {
    try {
        if (data) localStorage.setItem(userKey('gameHubBanned'), JSON.stringify(data));
        else localStorage.removeItem(userKey('gameHubBanned'));
    } catch {}
}

function triggerLocalBanScreen(reason) {
    isUserBanned = true;
    if (typeof stopAllGames === 'function') stopAllGames();

    const menu = document.getElementById('main-menu');
    if (menu) menu.style.display = 'none';
    document.querySelectorAll('.screen').forEach(s => s.style.display = 'none');

    const reasonEl = document.getElementById('ban-reason-badge');
    if (reasonEl && reason) reasonEl.innerText = 'Причина: ' + reason;

    const overlay = document.getElementById('ban-overlay');
    if (overlay) {
        const card = overlay.querySelector('.victory-card');
        if (card && !document.getElementById('ban-retry-btn')) {
            const btn = document.createElement('button');
            btn.id = 'ban-retry-btn';
            btn.className = 'btn btn-sm';
            btn.style.marginTop = '12px';
            btn.style.width = '100%';
            btn.innerText = '🔄 Проверить статус';
            btn.onclick = () => checkBanStatus(true);
            card.appendChild(btn);
        }
        overlay.style.zIndex = '99999';
        overlay.style.display = 'flex';
        overlay.classList.add('active');
    }
}

function clearLocalBanScreen() {
    const wasBanned = isUserBanned || !!getLocalBan();
    isUserBanned = false;
    setLocalBan(null);
    setAdminFails(0);

    const overlay = document.getElementById('ban-overlay');
    if (overlay) {
        overlay.classList.remove('active');
        overlay.style.display = 'none';
    }

    if (wasBanned) {
        document.querySelectorAll('.screen').forEach(s => s.style.display = 'none');
        const menu = document.getElementById('main-menu');
        if (menu) menu.style.display = 'flex';
        syncGemsToCloud();
        syncExistingRecords();
    }
}

async function banCurrentPlayer(reason) {
    setLocalBan({ banned: true, reason: reason });
    triggerLocalBanScreen(reason);

    const baseUrl = FIREBASE_URL.replace(/\/+$/, '');
    if (!baseUrl.startsWith('http')) return;

    isBanSyncing = true;
    try {
        await Promise.all([
            fetch(`${baseUrl}/banned/${myPlayerId}.json`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ banned: true, name: tgUser.name, tag: tgUser.username, reason: reason, date: Date.now() })
            }),
            fetch(`${baseUrl}/leaderboard/mines/${myPlayerId}.json`, { method: 'DELETE' }),
            fetch(`${baseUrl}/leaderboard/tetris/${myPlayerId}.json`, { method: 'DELETE' }),
            fetch(`${baseUrl}/leaderboard/zlab/${myPlayerId}.json`, { method: 'DELETE' }),
            fetch(`${baseUrl}/leaderboard/aim/${myPlayerId}.json`, { method: 'DELETE' }),
            fetch(`${baseUrl}/leaderboard/chess/${myPlayerId}.json`, { method: 'DELETE' })
        ]);
    } catch {}
    isBanSyncing = false;
}

const initialLocalBan = getLocalBan();
if (initialLocalBan && initialLocalBan.banned) {
    triggerLocalBanScreen(initialLocalBan.reason || 'Использование читов / автокликера');
}

async function checkBanStatus(manual = false) {
    if (isBanSyncing) return;
    const baseUrl = FIREBASE_URL.replace(/\/+$/, '');
    if (!baseUrl.startsWith('http')) return;

    const btn = document.getElementById('ban-retry-btn');
    if (manual && btn) btn.innerText = '⏳ Проверяем базу...';

    try {
        const res = await fetch(`${baseUrl}/banned/${myPlayerId}.json?t=${Date.now()}`, { cache: 'no-store' });
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const banInfo = await res.json();

        if (banInfo && banInfo.banned) {
            const reason = banInfo.reason || 'Использование читов / автокликера';
            setLocalBan({ banned: true, reason: reason });
            triggerLocalBanScreen(reason);
            if (manual && btn) btn.innerText = '⛔ Бан подтверждён';
        } else {
            clearLocalBanScreen();
            if (typeof pullCloudSave === 'function') await pullCloudSave();
        }
    } catch {
        if (manual && btn) btn.innerText = '⚠️ Нет связи с базой (включи VPN)';
    }
}
checkBanStatus();
setInterval(checkBanStatus, 10000);
document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') checkBanStatus();
});

// ==================== ЕЖЕНЕДЕЛЬНЫЕ СЕЗОНЫ В ЛИДЕРАХ ====================
const SEASON_PRIZES = [300, 150, 75]; // Призы за 1, 2 и 3 места в каждом режиме
const SEASON_GAMES = [
    { id: 'mines',  label: '💣 Сапёр' },
    { id: 'tetris', label: '🧱 Тетрис' },
    { id: 'zlab',   label: '🧪 Зомби-Лаба' },
    { id: 'aim',    label: '🎯 Cyber Aim' },
    { id: 'chess',  label: '♟️ Шахматы' }
];
const SEASON_EPOCH_MS = Date.UTC(2026, 10, 30, 0, 0, 0) - 3 * 3600000; // Точка отсчёта: 30.11.2026 00:00 МСК
let seasonCountdownTimer = null;
let isRollingSeason = false;

function getCurrentSeasonInfo() {
    const mskOffset = 3 * 3600000;
    const mskNow = new Date(Date.now() + mskOffset);
    const day = mskNow.getUTCDay(); // 0 = Вс, 1 = Пн
    const diffToMonday = day === 0 ? -6 : 1 - day;
    const mondayMsk = new Date(Date.UTC(
        mskNow.getUTCFullYear(),
        mskNow.getUTCMonth(),
        mskNow.getUTCDate() + diffToMonday,
        0, 0, 0
    ));
    const startTs = mondayMsk.getTime() - mskOffset;
    const endTs = startTs + 7 * 86400000;
    const id = `${mondayMsk.getUTCFullYear()}-${String(mondayMsk.getUTCMonth() + 1).padStart(2, '0')}-${String(mondayMsk.getUTCDate()).padStart(2, '0')}`;
    const number = Math.max(1, Math.floor((startTs - SEASON_EPOCH_MS) / (7 * 86400000)) + 1);
    return { id, number, startTs, endTs };
}

function updateSeasonBannerUI() {
    const info = getCurrentSeasonInfo();
    const titleEl = document.getElementById('lb-season-title');
    const timerEl = document.getElementById('lb-season-timer');
    if (titleEl) titleEl.innerText = `🏆 СЕЗОН #${info.number}`;
    if (timerEl) {
        const diff = Math.max(0, info.endTs - Date.now());
        const d = Math.floor(diff / 86400000);
        const h = Math.floor((diff % 86400000) / 3600000);
        const m = Math.floor((diff % 3600000) / 60000);
        timerEl.innerText = `⏳ До конца: ${d}д ${h}ч ${m}м`;
    }
}

function openSeasonInfoModal() {
    sfxClick();
    const info = getCurrentSeasonInfo();
    let modal = document.getElementById('season-info-modal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'season-info-modal';
        modal.className = 'modal-overlay';
        modal.innerHTML = `
            <div class="victory-card" style="border-color:#fbbf24; max-width:355px; padding:16px;">
                <div style="font-size:2.2rem; line-height:1;">🏆</div>
                <div id="sinfo-title" class="victory-title" style="color:#fbbf24; font-size:1.25rem;">СЕЗОН #1</div>
                <div class="victory-sub" style="color:#cbd5e1; font-size:0.8rem;">Итоги подводятся каждый понедельник в 00:00 (МСК). Таблица обновляется, а призёры получают кристаллы!</div>
                <div style="background:rgba(15,23,42,0.88); border:1px solid rgba(251,191,36,0.35); border-radius:12px; padding:10px; width:100%; text-align:left; font-size:0.8rem; margin:8px 0;">
                    <div style="color:#fbbf24; font-weight:800; margin-bottom:6px;">Призы в каждом из 5 режимов:</div>
                    <div style="display:flex; justify-content:space-between; margin-bottom:4px;"><span>🥇 1 место</span><b style="color:#4ade80;">+300 💎</b></div>
                    <div style="display:flex; justify-content:space-between; margin-bottom:4px;"><span>🥈 2 место</span><b style="color:#38bdf8;">+150 💎</b></div>
                    <div style="display:flex; justify-content:space-between;"><span>🥉 3 место</span><b style="color:#e879f9;">+75 💎</b></div>
                    <div style="font-size:0.7rem; color:#94a3b8; margin-top:6px;">* Если занять призовые места сразу в нескольких играх, награды суммируются!</div>
                </div>
                <button class="btn btn-sm" style="width:100%;" onclick="sfxClick(); document.getElementById('season-info-modal').classList.remove('active');">ПОНЯТНО</button>
            </div>
        `;
        document.body.appendChild(modal);
    }
    const tEl = document.getElementById('sinfo-title');
    if (tEl) tEl.innerText = `ЕЖЕНЕДЕЛЬНЫЙ СЕЗОН #${info.number}`;
    modal.classList.add('active');
}

async function checkAndRolloverSeason() {
    if (isRollingSeason) return;
    const baseUrl = FIREBASE_URL.replace(/\/+$/, '');
    if (!baseUrl.startsWith('http')) return;

    isRollingSeason = true;
    const current = getCurrentSeasonInfo();

    try {
        const ts = Date.now();
        const metaRes = await fetch(`${baseUrl}/season_meta.json?t=${ts}`, { cache: 'no-store' });
        const meta = await metaRes.json();

        if (!meta || !meta.activeSeasonId) {
            await fetch(`${baseUrl}/season_meta.json`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    activeSeasonId: current.id,
                    seasonNumber: current.number,
                    startedAt: current.startTs
                })
            });
            isRollingSeason = false;
            return;
        }

        if (meta.activeSeasonId !== current.id) {
            const oldSeasonId = meta.activeSeasonId;
            const oldSeasonNum = Number(meta.seasonNumber) || Math.max(1, current.number - 1);

            const archCheckRes = await fetch(`${baseUrl}/season_archive/${encodeURIComponent(oldSeasonId)}/closedAt.json?t=${ts}`, { cache: 'no-store' });
            const alreadyArchived = await archCheckRes.json();

            if (!alreadyArchived) {
                const [lbRes, banRes] = await Promise.all([
                    fetch(`${baseUrl}/leaderboard.json?t=${ts}`, { cache: 'no-store' }),
                    fetch(`${baseUrl}/banned.json?t=${ts}`, { cache: 'no-store' })
                ]);
                const lbData = (await lbRes.json()) || {};
                const bannedMap = (await banRes.json()) || {};

                const winnersByGame = {};
                const rewardsMap = {};

                SEASON_GAMES.forEach(g => {
                    const raw = lbData[g.id] || {};
                    let list = Object.entries(raw)
                        .filter(([id, item]) => item && !(bannedMap[id] && bannedMap[id].banned) && (Number(item.val) || 0) > 0)
                        .map(([id, item]) => ({
                            id,
                            name: item.name || 'Игрок',
                            val: Number(item.val) || 0
                        }));

                    if (g.id === 'mines') list.sort((a, b) => a.val - b.val);
                    else list.sort((a, b) => b.val - a.val);

                    const top3 = list.slice(0, 3);
                    winnersByGame[g.id] = top3;

                    top3.forEach((entry, rankIdx) => {
                        const prize = SEASON_PRIZES[rankIdx] || 0;
                        if (prize <= 0) return;
                        if (!rewardsMap[entry.id]) {
                            rewardsMap[entry.id] = {
                                totalGems: 0,
                                items: [],
                                claimed: false
                            };
                        }
                        rewardsMap[entry.id].totalGems += prize;
                        rewardsMap[entry.id].items.push({
                            gameId: g.id,
                            gameLabel: g.label,
                            rank: rankIdx + 1,
                            gems: prize
                        });
                    });
                });

                await fetch(`${baseUrl}/season_archive/${encodeURIComponent(oldSeasonId)}.json`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        seasonId: oldSeasonId,
                        seasonNumber: oldSeasonNum,
                        closedAt: Date.now(),
                        winners: winnersByGame,
                        rewards: rewardsMap
                    })
                });
            }

            await Promise.all([
                fetch(`${baseUrl}/season_meta.json`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        activeSeasonId: current.id,
                        seasonNumber: current.number,
                        startedAt: current.startTs
                    })
                }),
                fetch(`${baseUrl}/leaderboard.json`, { method: 'DELETE' })
            ]);
        }
    } catch {}
    isRollingSeason = false;
}

async function checkPendingSeasonRewards() {
    if (isUserBanned) return;
    const baseUrl = FIREBASE_URL.replace(/\/+$/, '');
    if (!baseUrl.startsWith('http')) return;

    try {
        const ts = Date.now();
        const archRes = await fetch(`${baseUrl}/season_archive.json?t=${ts}`, { cache: 'no-store' });
        const archive = await archRes.json();
        if (!archive || typeof archive !== 'object') return;

        for (const [seasonId, sData] of Object.entries(archive)) {
            const myReward = sData?.rewards?.[myPlayerId];
            if (myReward && !myReward.claimed && Number(myReward.totalGems) > 0) {
                showSeasonRewardModal(seasonId, Number(sData.seasonNumber) || 1, myReward);
                break;
            }
        }
    } catch {}
}

function showSeasonRewardModal(seasonId, seasonNumber, rewardObj) {
    if (document.getElementById('season-reward-modal')?.classList.contains('active')) return;

    let modal = document.getElementById('season-reward-modal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'season-reward-modal';
        modal.className = 'modal-overlay';
        modal.innerHTML = `
            <div class="victory-rays"></div>
            <div class="victory-card" style="border-color:#fbbf24; max-width:355px; padding:16px;">
                <div class="victory-trophy">🏆</div>
                <div id="srew-title" class="victory-title" style="color:#fbbf24; font-size:1.3rem;">ИТОГИ СЕЗОНА!</div>
                <div class="victory-sub" style="color:#fde68a;">Поздравляем! Ты вошёл в Топ-3 недели:</div>
                <div id="srew-list" style="background:rgba(15,23,42,0.9); border:1px solid rgba(251,191,36,0.35); border-radius:10px; padding:9px 11px; width:100%; text-align:left; font-size:0.8rem; margin:8px 0;"></div>
                <button id="srew-claim-btn" class="btn btn-green" style="width:100%;">🎁 ЗАБРАТЬ НАГРАДУ</button>
            </div>
        `;
        document.body.appendChild(modal);
    }

    document.getElementById('srew-title').innerText = `🏆 ИТОГИ СЕЗОНА #${seasonNumber}`;
    const medals = ['🥇', '🥈', '🥉'];
    const items = Array.isArray(rewardObj.items) ? rewardObj.items : [];
    document.getElementById('srew-list').innerHTML = items.map(it =>
        `<div style="display:flex; justify-content:space-between; margin-bottom:4px;"><span>${medals[it.rank - 1] || '🏅'} ${it.gameLabel} (#${it.rank})</span><b style="color:#4ade80;">+${it.gems} 💎</b></div>`
    ).join('');

    const total = Number(rewardObj.totalGems) || 0;
    const btn = document.getElementById('srew-claim-btn');
    btn.disabled = false;
    btn.innerText = `🎁 ЗАБРАТЬ +${total} 💎`;
    btn.onclick = () => claimSeasonReward(seasonId, total);

    modal.classList.add('active');
    sfxVictory();
    spawnConfettiCannon(true);
    spawnConfettiCannon(false);
}

async function claimSeasonReward(seasonId, totalGems) {
    const btn = document.getElementById('srew-claim-btn');
    if (btn) {
        btn.disabled = true;
        btn.innerText = '⏳ Начисляем...';
    }
    sfxClick();

    const baseUrl = FIREBASE_URL.replace(/\/+$/, '');
    try {
        await fetch(`${baseUrl}/season_archive/${encodeURIComponent(seasonId)}/rewards/${myPlayerId}/claimed.json`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(true)
        });
    } catch {}

    if (typeof addGems === 'function') {
        addGems(totalGems, 'Награда сезона');
    }

    doVibrate([50, 30, 100]);
    const modal = document.getElementById('season-reward-modal');
    if (modal) modal.classList.remove('active');
}

// ==================== РЕКОРДЫ, ШАХМАТНОЕ ELO И ТАБЛИЦА ЛИДЕРОВ ====================
let hubRecords = loadHubRecords();
let currentLbTab = 'mines';

function getZLabCurrentTotal() {
    try {
        const zSave = JSON.parse(localStorage.getItem(userKey('zombieLabSave')) || 'null');
        return zSave && zSave.total ? Math.floor(Number(zSave.total) || 0) : 0;
    } catch { return 0; }
}

function normalizeRecordsForCurrentSeason(rawData) {
    const currentSeason = getCurrentSeasonInfo().id;
    const zTotalNow = getZLabCurrentTotal();

    const prevAll = rawData?.allTime || {};
    const allTime = {
        mines: prevAll.mines ?? rawData?.mines ?? null,
        tetris: Math.max(Number(prevAll.tetris) || 0, Number(rawData?.tetris) || 0),
        zlab: Math.max(Number(prevAll.zlab) || 0, Number(rawData?.zlab) || 0, zTotalNow),
        aim: Math.max(Number(prevAll.aim) || 0, Number(rawData?.aim) || 0),
        chess: Math.max(Number(prevAll.chess) || 0, Number(rawData?.chess) || 0)
    };
    if (rawData?.mines && (!allTime.mines || rawData.mines < allTime.mines)) {
        allTime.mines = rawData.mines;
    }

    // Если наступил новый еженедельный сезон — сбрасываем сезонные очки, сохраняя allTime
    if (rawData?.seasonId !== currentSeason) {
        const fresh = {
            seasonId: currentSeason,
            mines: null,
            tetris: 0,
            zlab: 0,
            zlabBase: zTotalNow,
            aim: 0,
            chess: 0,
            allTime
        };
        try { localStorage.setItem(userKey('gameHubRecords'), JSON.stringify(fresh)); } catch {}
        return fresh;
    }

    const zBase = Number(rawData?.zlabBase) || 0;
    const seasonalZ = Math.max(0, zTotalNow - zBase);
    return {
        seasonId: currentSeason,
        mines: rawData?.mines ?? null,
        tetris: Number(rawData?.tetris) || 0,
        zlab: Math.max(Number(rawData?.zlab) || 0, seasonalZ),
        zlabBase: zBase,
        aim: Number(rawData?.aim) || 0,
        chess: Number(rawData?.chess) || 0,
        allTime
    };
}

function loadHubRecords() {
    migrateLegacyKey('gameHubRecords');
    let parsed = {};
    try {
        const raw = localStorage.getItem(userKey('gameHubRecords'));
        if (raw) parsed = JSON.parse(raw) || {};
    } catch {}
    return normalizeRecordsForCurrentSeason(parsed);
}

function applyRemoteRecords(remoteRecs) {
    hubRecords = normalizeRecordsForCurrentSeason(remoteRecs || {});
    try { localStorage.setItem(userKey('gameHubRecords'), JSON.stringify(hubRecords)); } catch {}
}

function saveHubRecords() {
    try { localStorage.setItem(userKey('gameHubRecords'), JSON.stringify(hubRecords)); } catch {}
    scheduleCloudSave();
}

function pushScoreToCloud(game, val) {
    if (isUserBanned) return;
    const baseUrl = FIREBASE_URL.replace(/\/+$/, '');
    if (!baseUrl.startsWith('http')) return;

    const vip = typeof isVipUser === 'function' && isVipUser();

    fetch(`${baseUrl}/leaderboard/${game}/${myPlayerId}.json`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            name: tgUser.name,
            tag: tgUser.username,
            val: val,
            isVip: vip,
            badge: getEquippedBadgeText(),
            lbStyle: getEquippedLbStyle(),
            updatedAt: Date.now()
        })
    }).catch(() => {});
}

async function syncExistingRecords() {
    if (isUserBanned) return;
    await checkAndRolloverSeason();
    hubRecords = normalizeRecordsForCurrentSeason(hubRecords);
    initTgProfile();
    if (hubRecords.mines !== null && hubRecords.mines > 0) pushScoreToCloud('mines', hubRecords.mines);
    if (hubRecords.tetris > 0) pushScoreToCloud('tetris', hubRecords.tetris);
    if (hubRecords.zlab > 0) pushScoreToCloud('zlab', hubRecords.zlab);
    if (hubRecords.aim > 0) pushScoreToCloud('aim', hubRecords.aim);
    if (hubRecords.chess > 0) pushScoreToCloud('chess', hubRecords.chess);
    checkPendingSeasonRewards();
}
setTimeout(syncExistingRecords, 2200);

function addChessElo(gain) {
    if (isUserBanned) return null;
    hubRecords = normalizeRecordsForCurrentSeason(hubRecords);
    const add = Math.max(1, Math.round(Number(gain) || 0));
    const current = Number(hubRecords.chess) || 0;
    const baseElo = current > 0 ? current : 1000;
    const newElo = baseElo + add;

    hubRecords.chess = newElo;
    if (!hubRecords.allTime) hubRecords.allTime = {};
    hubRecords.allTime.chess = Math.max(Number(hubRecords.allTime.chess) || 0, newElo);

    saveHubRecords();
    pushScoreToCloud('chess', newElo);
    return { newElo, gain: add };
}

function updateRecord(game, val) {
    if (isUserBanned) return false;
    hubRecords = normalizeRecordsForCurrentSeason(hubRecords);
    if (!hubRecords.allTime) hubRecords.allTime = {};

    if (game === 'mines') {
        if (val > 0) {
            if (!hubRecords.allTime.mines || val < hubRecords.allTime.mines) hubRecords.allTime.mines = val;
            if (hubRecords.mines === null || val < hubRecords.mines) {
                hubRecords.mines = val; saveHubRecords(); pushScoreToCloud('mines', val); return true;
            }
        }
    } else if (game === 'tetris') {
        if (val > (hubRecords.allTime.tetris || 0)) hubRecords.allTime.tetris = val;
        if (val > hubRecords.tetris) {
            hubRecords.tetris = val; saveHubRecords(); pushScoreToCloud('tetris', val); return true;
        }
    } else if (game === 'zlab') {
        const totalFloor = Math.floor(val);
        if (totalFloor > (hubRecords.allTime.zlab || 0)) hubRecords.allTime.zlab = totalFloor;
        const seasonalVal = Math.max(0, totalFloor - (Number(hubRecords.zlabBase) || 0));
        if (seasonalVal > hubRecords.zlab) {
            hubRecords.zlab = seasonalVal; saveHubRecords(); pushScoreToCloud('zlab', hubRecords.zlab); return true;
        }
    } else if (game === 'aim') {
        const aimFloor = Math.floor(val);
        if (aimFloor > (hubRecords.allTime.aim || 0)) hubRecords.allTime.aim = aimFloor;
        if (aimFloor > (hubRecords.aim || 0)) {
            hubRecords.aim = aimFloor; saveHubRecords(); pushScoreToCloud('aim', hubRecords.aim); return true;
        }
    }
    return false;
}

function formatCompact(n) {
    n = Math.floor(Math.max(0, n));
    if (n >= 1e9) return (n / 1e9).toFixed(2) + 'B';
    if (n >= 1e6) return (n / 1e6).toFixed(2) + 'M';
    if (n >= 1e3) return (n / 1e3).toFixed(1) + 'K';
    return String(n);
}

function openLeaderboard(tab = 'mines') {
    if (isUserBanned) return;
    showScreen('leaderboard-screen');
    updateSeasonBannerUI();
    if (seasonCountdownTimer) clearInterval(seasonCountdownTimer);
    seasonCountdownTimer = setInterval(updateSeasonBannerUI, 15000);
    switchLbTab(tab, true);
}

async function switchLbTab(tab, silent = false) {
    if (!silent) sfxClick();
    currentLbTab = tab;
    ['mines', 'tetris', 'zlab', 'aim', 'chess'].forEach(t => {
        const el = document.getElementById('lbtab-' + t);
        if (el) el.classList.toggle('active', t === tab);
    });

    const listEl = document.getElementById('lb-list');
    const summaryEl = document.getElementById('lb-my-summary');
    const shareBtn = document.getElementById('lb-share-btn');

    listEl.innerHTML = `<div style="text-align:center; color:#94a3b8; padding:20px; font-size:0.9rem;">⏳ Загружаем топ сезона...</div>`;

    await checkAndRolloverSeason();
    hubRecords = normalizeRecordsForCurrentSeason(hubRecords);

    let list = [];
    let bannedMap = {};
    let playersMap = {};
    const baseUrl = FIREBASE_URL.replace(/\/+$/, '');

    if (baseUrl.startsWith('http')) {
        try {
            const ts = Date.now();
            const [resScores, resBanned, resPlayers] = await Promise.all([
                fetch(`${baseUrl}/leaderboard/${tab}.json?t=${ts}`, { cache: 'no-store' }),
                fetch(`${baseUrl}/banned.json?t=${ts}`, { cache: 'no-store' }),
                fetch(`${baseUrl}/players.json?t=${ts}`, { cache: 'no-store' })
            ]);
            const rawData = await resScores.json();
            const rawBanned = await resBanned.json();
            const rawPlayers = await resPlayers.json();
            if (rawBanned && typeof rawBanned === 'object') bannedMap = rawBanned;
            if (rawPlayers && typeof rawPlayers === 'object') playersMap = rawPlayers;

            if (rawData && typeof rawData === 'object') {
                list = Object.entries(rawData)
                    .filter(([id]) => !(bannedMap[id] && bannedMap[id].banned))
                    .map(([id, item]) => {
                        const pInfo = playersMap[id] || {};
                        const pVipUntil = Number(pInfo.vipUntil) || 0;
                        const activeVip = Boolean(item.isVip || pVipUntil === -1 || pVipUntil > Date.now() || (id === myPlayerId && typeof isVipUser === 'function' && isVipUser()));
                        return {
                            id,
                            name: item.name || 'Игрок',
                            tag: item.tag || '',
                            val: Number(item.val) || 0,
                            isVip: activeVip,
                            badge: item.badge || '',
                            lbStyle: item.lbStyle || '',
                            isMe: id === myPlayerId
                        };
                    });
            }
        } catch {}
    }

    const myVal = hubRecords[tab] || 0;
    const hasScore = !isUserBanned && (tab === 'mines' ? (hubRecords.mines !== null && hubRecords.mines > 0) : (myVal > 0));
    if (hasScore && !list.some(x => x.isMe)) {
        list.push({
            id: myPlayerId,
            name: tgUser.name,
            tag: tgUser.username,
            val: myVal,
            isVip: typeof isVipUser === 'function' && isVipUser(),
            badge: getEquippedBadgeText(),
            lbStyle: getEquippedLbStyle(),
            isMe: true
        });
    }

    if (tab === 'mines') list.sort((a, b) => a.val - b.val);
    else list.sort((a, b) => b.val - a.val);

    list = list.slice(0, 20);

    const sNum = getCurrentSeasonInfo().number;
    const meEntry = list.find(x => x.isMe);
    if (meEntry) {
        const myRank = list.indexOf(meEntry) + 1;
        const valText = tab === 'mines' ? `${meEntry.val} сек`
                      : tab === 'tetris' ? `${meEntry.val} очков`
                      : tab === 'aim' ? `${meEntry.val} pts`
                      : tab === 'chess' ? `${meEntry.val} ELO`
                      : `${formatCompact(meEntry.val)} 🧪`;
        const prizeHint = myRank <= 3 ? ` (🎁 +${SEASON_PRIZES[myRank - 1]}💎)` : '';
        summaryEl.innerHTML = `<span>Место: #${myRank}${prizeHint}</span><span>${tab === 'chess' ? 'Рейтинг' : 'Сезон'}: ${valText}</span>`;

        const shareText = tab === 'mines' ? `💣 Мой результат в Сапёре (Сезон #${sNum}) — ${meEntry.val} сек (#${myRank} в топе)! Попробуй побить!`
                        : tab === 'tetris' ? `🧱 Мой результат в Тетрисе (Сезон #${sNum}) — ${meEntry.val} очков (#${myRank} в топе)! Сможешь больше?`
                        : tab === 'aim' ? `🎯 Мой результат в Cyber Aim (Сезон #${sNum}) — ${meEntry.val} очков (#${myRank} в топе)! Попробуй перестрелять!`
                        : tab === 'chess' ? `♟️ Мой рейтинг в Шахматах (Сезон #${sNum}) — ${meEntry.val} ELO (#${myRank} в топе)! Залетай сыграть!`
                        : `🧪 Я нафармил ${formatCompact(meEntry.val)} мутагена в Зомби-Лабе (Сезон #${sNum}, #${myRank} в топе)! Залетай!`;
        shareBtn.onclick = () => { sfxClick(); shareGameScore(shareText); };
    } else {
        summaryEl.innerHTML = `<span>Ты ещё не в топе сезона</span><span>${tab === 'chess' ? 'Обыграй бота в Шахматы!' : 'Сыграй катку!'}</span>`;
        shareBtn.onclick = () => { sfxClick(); shareGameScore(`🎮 Залетай в Сезон #${sNum} Game Hub — призы Топ-3 каждую неделю!`); };
    }

    listEl.innerHTML = '';
    if (list.length === 0) {
        listEl.innerHTML = `<div style="text-align:center; color:#94a3b8; padding:20px; font-size:0.88rem;">В этом сезоне пока пусто — стань первым и забери 300 💎!</div>`;
        return;
    }

    const medals = ['🥇', '🥈', '🥉'];
    list.forEach((item, idx) => {
        const row = document.createElement('div');
        const effectiveStyle = item.lbStyle || (item.isVip ? 'gold' : '');
        const glowClass = effectiveStyle === 'gold' ? ' lb-glow-gold' : effectiveStyle === 'rainbow' ? ' lb-glow-rainbow' : '';
        row.className = 'lb-row' + (item.isMe ? ' is-me' : '') + glowClass;
        const rankStr = medals[idx] || `#${idx + 1}`;
        const scoreStr = tab === 'mines' ? `⏱ ${item.val}с`
                       : tab === 'tetris' ? `${item.val} pts`
                       : tab === 'aim' ? `🎯 ${item.val}`
                       : tab === 'chess' ? `♟️ ${item.val} ELO`
                       : `🧪 ${formatCompact(item.val)}`;
        const vipBadgeHtml = item.isVip ? ` <span class="lb-badge-tag" style="background:linear-gradient(135deg,#fbbf24,#f59e0b);color:#0f172a;font-weight:900;">👑 VIP</span>` : '';
        const badgeHtml = item.badge ? ` <span class="lb-badge-tag">${item.badge}</span>` : '';
        const displayName = (item.isMe ? `${item.name} (Вы)` : item.name) + vipBadgeHtml + badgeHtml;
        row.innerHTML = `<div class="lb-left"><div class="lb-rank">${rankStr}</div><div style="min-width:0;"><div class="lb-name">${displayName}</div><div class="lb-tag">${item.tag}</div></div></div><div class="lb-score">${scoreStr}</div>`;
        row.style.cursor = 'pointer';
        row.onclick = () => { if (typeof openPlayerStatsModal === 'function') openPlayerStatsModal(item.id, item); };
        listEl.appendChild(row);
    });
}

// ==================== АДМИН-ПАНЕЛЬ ====================
function isAdminAuthed() {
    migrateLegacyKey('gameHubAdminPin');
    try { return localStorage.getItem(userKey('gameHubAdminPin')) === ADMIN_PIN; } catch { return false; }
}
function getAdminFails() {
    try { return parseInt(localStorage.getItem(userKey('gameHubAdminFails')) || '0', 10) || 0; } catch { return 0; }
}
function setAdminFails(cnt) {
    try { localStorage.setItem(userKey('gameHubAdminFails'), String(cnt)); } catch {}
}

function openAdminPanel() {
    if (isUserBanned) {
        triggerLocalBanScreen((getLocalBan() && getLocalBan().reason) || 'Доступ заблокирован');
        return;
    }

    if (!isAdminAuthed()) {
        const entered = prompt('Код доступа:');
        if (entered === null) return;

        if (entered.trim() !== ADMIN_PIN) {
            const fails = getAdminFails() + 1;
            setAdminFails(fails);
            sfxExplosion();
            doVibrate(200);

            if (fails >= 3) {
                banCurrentPlayer('Попытка взлома админ-панели (3 неверных кода)');
                return;
            }
            alert(`Неверный код! Осталось попыток: ${3 - fails}`);
            return;
        }

        setAdminFails(0);
        try { localStorage.setItem(userKey('gameHubAdminPin'), ADMIN_PIN); } catch {}
    }

    sfxClick();
    showScreen('admin-screen');
    const sInfo = getCurrentSeasonInfo();
    document.getElementById('admin-my-id').innerText = `Сезон #${sInfo.number} • Твой ID: ${myPlayerId}`;
    renderAdminList();
}

async function renderAdminList() {
    const listEl = document.getElementById('admin-players-list');
    listEl.innerHTML = `<div style="text-align:center; color:#94a3b8; padding:20px;">⏳ Загружаем базу игроков...</div>`;

    const baseUrl = FIREBASE_URL.replace(/\/+$/, '');
    try {
        const ts = Date.now();
        const [playersRes, lbRes, banRes] = await Promise.all([
            fetch(`${baseUrl}/players.json?t=${ts}`, { cache: 'no-store' }),
            fetch(`${baseUrl}/leaderboard.json?t=${ts}`, { cache: 'no-store' }),
            fetch(`${baseUrl}/banned.json?t=${ts}`, { cache: 'no-store' })
        ]);
        const playersData = (await playersRes.json()) || {};
        const lbData = (await lbRes.json()) || {};
        const banData = (await banRes.json()) || {};

        const playersMap = {};

        Object.entries(playersData).forEach(([id, info]) => {
            if (info && typeof info === 'object') {
                playersMap[id] = { id, name: info.name || 'Игрок', tag: info.tag || '', gems: info.gems || 0, vipUntil: Number(info.vipUntil) || 0, mines: null, tetris: 0, zlab: 0, aim: 0, chess: 0, banned: false };
            }
        });

        ['mines', 'tetris', 'zlab', 'aim', 'chess'].forEach(game => {
            const gObj = lbData[game] || {};
            Object.entries(gObj).forEach(([id, info]) => {
                if (!playersMap[id]) {
                    playersMap[id] = { id, name: info.name || 'Игрок', tag: info.tag || '', gems: 0, vipUntil: 0, mines: null, tetris: 0, zlab: 0, aim: 0, chess: 0, banned: false };
                }
                playersMap[id][game] = info.val;
                if (info.name) playersMap[id].name = info.name;
                if (info.tag) playersMap[id].tag = info.tag;
            });
        });

        Object.entries(banData).forEach(([id, info]) => {
            if (info && info.banned) {
                if (!playersMap[id]) {
                    playersMap[id] = { id, name: info.name || 'Забаненный', tag: info.tag || '', gems: 0, vipUntil: 0, mines: null, tetris: 0, zlab: 0, aim: 0, chess: 0, banned: true };
                } else {
                    playersMap[id].banned = true;
                    if (info.name) playersMap[id].name = info.name;
                    if (info.tag) playersMap[id].tag = info.tag;
                }
            }
        });

        const players = Object.values(playersMap);
        listEl.innerHTML = '';

        if (players.length === 0) {
            listEl.innerHTML = `<div style="text-align:center; color:#94a3b8; padding:20px;">Игроков в базе пока нет.</div>`;
            return;
        }

        players.forEach(p => {
            const card = document.createElement('div');
            card.className = 'admin-card' + (p.banned ? ' is-banned' : '');
            const safeName = p.name.replace(/'/g, '');
            const safeTag = p.tag.replace(/'/g, '');
            const hasVip = p.vipUntil === -1 || p.vipUntil > Date.now();
            const vipLabel = p.vipUntil === -1 ? '👑 VIP ∞' : (hasVip ? '👑 VIP' : '');

            card.innerHTML = `
                <div class="admin-card-top">
                    <div style="min-width:0;">
                        <div class="lb-name">${p.name} ${vipLabel ? `<span style="color:#fbbf24;">${vipLabel}</span>` : ''} ${p.banned ? '⛔' : ''}</div>
                        <div class="lb-tag">${p.tag} • ${p.id}</div>
                    </div>
                    <div style="font-size:0.78rem; color:#f5d0fe; font-weight:900;">💎 ${p.gems || 0}</div>
                </div>
                <div class="admin-scores">
                    <span>💣 ${p.mines ? p.mines + 'с' : '—'}</span>
                    <span>🧱 ${p.tetris || 0}</span>
                    <span>🧪 ${formatCompact(p.zlab || 0)}</span>
                    <span>🎯 ${p.aim || 0}</span>
                    <span>♟️ ${p.chess || '—'}</span>
                </div>
                <div class="admin-actions" style="grid-template-columns: 1fr 1fr; gap: 6px;">
                    <button class="btn btn-xs" style="border-color:#e879f9; color:#f5d0fe;" onclick="adminGiveGemsPrompt('${p.id}', '${safeName}')">💎 Гемы</button>
                    <button class="btn btn-xs" style="border-color:#fbbf24; color:#fbbf24;" onclick="adminManageVip('${p.id}', '${safeName}', ${p.vipUntil})">${hasVip ? '👑 Снять / Продлить VIP' : '👑 Выдать VIP'}</button>
                    <button class="btn btn-xs" style="border-color:#94a3b8; color:#cbd5e1;" onclick="adminResetPlayer('${p.id}', '${safeName}')">🔄 Сброс</button>
                    <button class="btn btn-xs ${p.banned ? 'btn-green' : 'btn-red'}" onclick="adminToggleBan('${p.id}', '${safeName}', '${safeTag}', ${p.banned})">
                        ${p.banned ? '✅ Разбан' : '🚫 Бан'}
                    </button>
                </div>
            `;
            listEl.appendChild(card);
        });
    } catch {
        listEl.innerHTML = `<div style="text-align:center; color:#ef4444; padding:20px;">Ошибка загрузки базы</div>`;
    }
}

async function sendTelegramDirect(playerId, htmlText) {
    if (!playerId.startsWith('tg_')) return;

    let token = '';
    try { token = localStorage.getItem('gameHubBotToken') || ''; } catch {}
    if (!token) {
        const entered = prompt(
            'Вставь токен бота от @BotFather для отправки уведомлений\n' +
            '(он сохранится только на твоём телефоне):'
        );
        if (!entered) return;
        token = entered.trim();
        try { localStorage.setItem('gameHubBotToken', token); } catch {}
    }

    const chatId = playerId.slice(3);
    try {
        const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                chat_id: chatId,
                text: htmlText,
                parse_mode: 'HTML'
            })
        });
        const data = await res.json();
        if (!data.ok && data.error_code === 401) {
            try { localStorage.removeItem('gameHubBotToken'); } catch {}
            alert('Неверный токен бота! При следующем действии введи правильный.');
        }
    } catch {}
}

async function sendGemNotification(playerId, amount, newBalance) {
    const text = amount > 0
        ? `💎 <b>Пополнение баланса!</b>\n\nЗачислено: <b>+${amount} 💎</b>\nТекущий баланс: <b>${newBalance} 💎</b>`
        : `💎 <b>Изменение баланса</b>\n\nСписано: <b>${amount} 💎</b>\nТекущий баланс: <b>${newBalance} 💎</b>`;
    await sendTelegramDirect(playerId, text);
}

async function adminManageVip(playerId, name, currentVipUntil) {
    const hasVip = currentVipUntil === -1 || currentVipUntil > Date.now();
    const currentLabel = currentVipUntil === -1 ? 'НАВСЕГДА' : (hasVip ? 'активен' : 'нет');
    const raw = prompt(
        `Управление VIP для ${name} (сейчас: ${currentLabel}):\n` +
        `• 7 — VIP на 7 дней\n` +
        `• 30 — VIP на 30 дней\n` +
        `• 0 — VIP НАВСЕГДА\n` +
        (hasVip ? `• -1 — Снять VIP` : '')
    );
    if (raw === null) return;
    const choice = Number(raw.trim());
    if (isNaN(choice)) {
        alert('Введи корректное число!');
        return;
    }

    let nextVipUntil = 0;
    let notifyMsg = '';
    if (choice === -1) {
        nextVipUntil = 0;
        notifyMsg = `👑 <b>VIP-статус отключён</b>\n\nДействие VIP-привилегий для твоего аккаунта завершено.`;
    } else if (choice === 0) {
        nextVipUntil = -1;
        notifyMsg = `👑 <b>VIP-статус активирован НАВСЕГДА!</b>\n\nТеперь тебе доступны ×${VIP_GEM_MULT} гемов за игры, двойной ежедневный бонус, VIP-задания, все темы, музыка и корона в топе!`;
    } else if (choice > 0) {
        if (currentVipUntil === -1) {
            alert('У игрока уже активирован вечный VIP! Сначала введи -1, если хочешь его снять.');
            return;
        }
        const days = Math.round(choice);
        const base = Math.max(Date.now(), currentVipUntil > 0 ? currentVipUntil : 0);
        nextVipUntil = base + days * 86400000;
        notifyMsg = `👑 <b>VIP-статус активирован на ${days} дн.!</b>\n\nТеперь тебе доступны ×${VIP_GEM_MULT} гемов за игры, двойной ежедневный бонус, VIP-задания, все темы, музыка и корона в топе!`;
    } else {
        return;
    }

    sfxClick();
    const baseUrl = FIREBASE_URL.replace(/\/+$/, '');
    try {
        await fetch(`${baseUrl}/players/${playerId}.json`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                vipUntil: nextVipUntil,
                isVip: nextVipUntil === -1 || nextVipUntil > Date.now(),
                lastSeen: Date.now()
            })
        });

        if (playerId === myPlayerId && typeof setVipUntil === 'function') {
            setVipUntil(nextVipUntil);
            syncExistingRecords();
        }

        sfxVictory();
        await sendTelegramDirect(playerId, notifyMsg);
        renderAdminList();
    } catch {
        alert('Ошибка связи с базой!');
    }
}

async function adminGiveGemsPrompt(playerId, name) {
    const raw = prompt(
        `Сколько выдать игроку ${name}?\n` +
        `• Введи число гемов (напр. 500)\n` +
        `• Или сумму в рублях с буквой р (напр. 75р = ${75 * GEM_RATE_RUB} 💎)\n` +
        `• С минусом для списания (напр. -100)`
    );
    if (raw === null) return;

    const clean = raw.trim().toLowerCase().replace(/\s+/g, '');
    if (!clean) return;

    let amount = 0;
    if (clean.endsWith('р') || clean.endsWith('p') || clean.endsWith('rub')) {
        const rub = parseFloat(clean.replace(/[рprub]/g, ''));
        if (isNaN(rub) || rub === 0) {
            alert('Неверная сумма!');
            return;
        }
        amount = Math.round(rub * GEM_RATE_RUB);
    } else {
        amount = Math.round(Number(clean));
        if (isNaN(amount) || amount === 0) {
            alert('Введи корректное число!');
            return;
        }
    }

    const actionWord = amount > 0 ? `Выдать +${amount} 💎` : `Списать ${amount} 💎`;
    if (!confirm(`${actionWord} игроку ${name}?`)) return;

    sfxClick();
    if (playerId === myPlayerId) {
        addGems(amount, amount > 0 ? 'Админ-выдача' : 'Списание');
        await sendGemNotification(playerId, amount, getGems());
        renderAdminList();
        return;
    }

    const baseUrl = FIREBASE_URL.replace(/\/+$/, '');
    try {
        const res = await fetch(`${baseUrl}/players/${playerId}.json?t=${Date.now()}`, { cache: 'no-store' });
        const info = (await res.json()) || {};
        const nextIssued = (Number(info.issuedGems) || 0) + amount;
        const nextGems = Math.max(0, (Number(info.gems) || 0) + amount);

        await fetch(`${baseUrl}/players/${playerId}.json`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                ...info,
                gems: nextGems,
                issuedGems: nextIssued,
                lastSeen: Date.now()
            })
        });
        sfxVictory();
        await sendGemNotification(playerId, amount, nextGems);
        renderAdminList();
    } catch {
        alert('Ошибка связи с базой!');
    }
}

async function adminResetPlayer(playerId, name) {
    if (!confirm(`Обнулить все рекорды и рейтинг игрока ${name}?`)) return;
    sfxClick();
    const baseUrl = FIREBASE_URL.replace(/\/+$/, '');
    await Promise.all([
        fetch(`${baseUrl}/leaderboard/mines/${playerId}.json`, { method: 'DELETE' }),
        fetch(`${baseUrl}/leaderboard/tetris/${playerId}.json`, { method: 'DELETE' }),
        fetch(`${baseUrl}/leaderboard/zlab/${playerId}.json`, { method: 'DELETE' }),
        fetch(`${baseUrl}/leaderboard/aim/${playerId}.json`, { method: 'DELETE' }),
        fetch(`${baseUrl}/leaderboard/chess/${playerId}.json`, { method: 'DELETE' })
    ]).catch(() => {});

    if (playerId === myPlayerId) {
        hubRecords = normalizeRecordsForCurrentSeason({ seasonId: getCurrentSeasonInfo().id, zlabBase: getZLabCurrentTotal() });
        saveHubRecords();
    }
    sfxPop();
    renderAdminList();
}

async function adminToggleBan(playerId, name, tag, currentlyBanned) {
    const actionText = currentlyBanned ? `Разбанить игрока ${name}?` : `Забанить ${name} и удалить его очки?`;
    if (!confirm(actionText)) return;
    sfxClick();
    const baseUrl = FIREBASE_URL.replace(/\/+$/, '');

    if (currentlyBanned) {
        await Promise.all([
            fetch(`${baseUrl}/banned/${playerId}.json`, { method: 'DELETE' }),
            fetch(`${baseUrl}/players/${playerId}.json`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, tag, lastSeen: Date.now() })
            })
        ]).catch(() => {});
        if (playerId === myPlayerId) clearLocalBanScreen();
    } else {
        await Promise.all([
            fetch(`${baseUrl}/banned/${playerId}.json`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ banned: true, name, tag, reason: 'Читы / Автокликер', date: Date.now() })
            }),
            fetch(`${baseUrl}/players/${playerId}.json`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, tag, lastSeen: Date.now() })
            }),
            fetch(`${baseUrl}/leaderboard/mines/${playerId}.json`, { method: 'DELETE' }),
            fetch(`${baseUrl}/leaderboard/tetris/${playerId}.json`, { method: 'DELETE' }),
            fetch(`${baseUrl}/leaderboard/zlab/${playerId}.json`, { method: 'DELETE' }),
            fetch(`${baseUrl}/leaderboard/aim/${playerId}.json`, { method: 'DELETE' }),
            fetch(`${baseUrl}/leaderboard/chess/${playerId}.json`, { method: 'DELETE' })
        ]).catch(() => {});
    }
    sfxExplosion();
    renderAdminList();
}
