// ==================== НАСТРОЙКИ БАЗЫ, КУРСА, VIP И ДОНАТА ====================
const FIREBASE_URL = 'https://gamehubonline-7b970-default-rtdb.firebaseio.com';
const WORKER_URL = 'https://lucky-rice-b9b0.kgerasimov04.workers.dev';
const ADMIN_PIN = '2010042Ki';
const GEM_RATE_RUB = 10;     // Курс валюты: 1 ₽ = 10 💎
const VIP_GEM_MULT = 2;      // Множитель гемов за игры для VIP (×2)
const TOPUP_ENABLED = false; // Вкладка доната закрыта (выдача VIP/гемов через Админку)

const VIP_PLANS = [
    { id: 'vip_7d',   days: 7,  priceRub: 69,  icon: '⏳', title: 'VIP на 7 дней',  badge: 'Неделя' },
    { id: 'vip_30d',  days: 30, priceRub: 249, icon: '🔥', title: 'VIP на 30 дней', badge: 'Выгодно' },
    { id: 'vip_perm', days: 0,  priceRub: 499, icon: '♾️', title: 'VIP НАВСЕГДА',   badge: 'Навсегда' }
];

async function fetchWithTimeout(url, options = {}, timeoutMs = 8000) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
        return await fetch(url, { ...options, signal: controller.signal });
    } finally {
        clearTimeout(timer);
    }
}

// ==================== СИСТЕМА ОБНОВЛЕНИЙ ====================
const APP_VERSION = '3.6';
const CHANGELOG = [
    '🌐 Автоматический английский язык для зарубежных игроков и переключатель RU / EN в Настройках',
    '🏆 Еженедельные сезоны в Лидерах: сброс каждый понедельник и призы +300 / +150 / +75 💎 для Топ-3',
    '📊 Карточка статистики игрока по клику на профиль или любого участника в топе',
    '📤 Инлайн-режим @BroderieHub_bot для вызовов на дуэль и шахматы в любых чатах'
];

function initUpdateBadge() {
    const badge = document.getElementById('update-badge');
    if (!badge) return;
    let seen = null;
    try { seen = localStorage.getItem('gameHubSeenVersion'); } catch {}
    if (seen !== APP_VERSION) {
        badge.innerText = 'NEW ' + APP_VERSION;
        badge.classList.add('has-new');
    } else {
        badge.innerText = 'v' + APP_VERSION;
        badge.classList.remove('has-new');
    }
}

function openUpdateModal() {
    document.getElementById('update-modal-title').innerText = 'ОБНОВЛЕНИЕ v' + APP_VERSION;
    document.getElementById('changelog-list').innerHTML = CHANGELOG.map(item => `<li>${item}</li>`).join('');
    document.getElementById('update-modal').classList.add('active');
}

function closeUpdateModal() {
    document.getElementById('update-modal').classList.remove('active');
    try { localStorage.setItem('gameHubSeenVersion', APP_VERSION); } catch {}
    initUpdateBadge();
}

initUpdateBadge();

// ==================== TELEGRAM MINI APP И ПРОФИЛЬ ====================
const tgWebApp = (window.Telegram && window.Telegram.WebApp) ? window.Telegram.WebApp : null;
if (tgWebApp) {
    tgWebApp.ready();
    tgWebApp.expand();
    if (tgWebApp.disableVerticalSwipes) tgWebApp.disableVerticalSwipes();
}

const rawTgUser = tgWebApp && tgWebApp.initDataUnsafe ? tgWebApp.initDataUnsafe.user : null;
const tgUser = {
    name: rawTgUser ? [rawTgUser.first_name, rawTgUser.last_name].filter(Boolean).join(' ') : 'Игрок',
    username: (rawTgUser && rawTgUser.username) ? '@' + rawTgUser.username : 'Telegram Player',
    photo: (rawTgUser && rawTgUser.photo_url) ? rawTgUser.photo_url : ''
};

function getPlayerId() {
    if (rawTgUser && rawTgUser.id) return 'tg_' + rawTgUser.id;
    let fallbackId = null;
    try { fallbackId = localStorage.getItem('gameHubGuestId'); } catch {}
    if (!fallbackId) {
        fallbackId = 'guest_' + Math.random().toString(36).slice(2, 10);
        try { localStorage.setItem('gameHubGuestId', fallbackId); } catch {}
    }
    return fallbackId;
}

const myPlayerId = getPlayerId();
let isUserBanned = false;
let isBanSyncing = false;
let currentStyleMode = 'neon';

// ==================== ИЗОЛЯЦИЯ ПАМЯТИ ПО АККАУНТАМ И VIP-СТАТУС ====================
function userKey(base) {
    return `${base}_${myPlayerId}`;
}

function migrateLegacyKey(base) {
    const scopedKey = userKey(base);
    try {
        if (localStorage.getItem(scopedKey) !== null) return;
        const legacyVal = localStorage.getItem(base);
        if (legacyVal === null) return;

        const owner = localStorage.getItem('gameHubLegacyOwner');
        if (!owner || owner === myPlayerId) {
            localStorage.setItem('gameHubLegacyOwner', myPlayerId);
            localStorage.setItem(scopedKey, legacyVal);
        }
    } catch {}
}

let vipUntilTs = 0;
try { vipUntilTs = Number(localStorage.getItem(userKey('gameHubVipUntil'))) || 0; } catch {}

function isVipUser() {
    return vipUntilTs === -1 || vipUntilTs > Date.now();
}

function getVipStatusText() {
    if (vipUntilTs === -1) return '👑 VIP НАВСЕГДА';
    if (vipUntilTs > Date.now()) {
        const d = new Date(vipUntilTs);
        const dd = String(d.getDate()).padStart(2, '0');
        const mm = String(d.getMonth() + 1).padStart(2, '0');
        return `👑 VIP до ${dd}.${mm}`;
    }
    return '';
}

function setVipUntil(ts, skipCloud = false) {
    vipUntilTs = Number(ts) || 0;
    try { localStorage.setItem(userKey('gameHubVipUntil'), String(vipUntilTs)); } catch {}
    initTgProfile();
    if (typeof updateGemsUI === 'function') updateGemsUI();
    if (typeof updateQuestsBadge === 'function') updateQuestsBadge();
    if (typeof enforceVipThemeLock === 'function') enforceVipThemeLock();
    if (typeof renderTrackList === 'function') renderTrackList();
    if (!skipCloud) scheduleCloudSave();
}

function showVipRequiredModal(featureName = '') {
    let modal = document.getElementById('vip-info-modal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'vip-info-modal';
        modal.className = 'modal-overlay';
        modal.innerHTML = `
            <div class="victory-card" style="border-color:#fbbf24; max-width:355px; padding:16px;">
                <div style="font-size:2.2rem; line-height:1;">👑</div>
                <div class="victory-title" style="color:#fbbf24; font-size:1.3rem;">VIP-ДОСТУП</div>
                <div id="vip-modal-reason" class="victory-sub" style="color:#fde68a; font-weight:700;"></div>
                <ul class="changelog-list" style="text-align:left; font-size:0.78rem; margin:8px 0;">
                    <li>💎 <b>×${VIP_GEM_MULT} кристаллов</b> за победы и задания</li>
                    <li>📋 <b>Дополнительное VIP-задание</b> каждый день</li>
                    <li>🎁 <b>×2 ежедневный бонус</b> (до 200 💎 в день)</li>
                    <li>🎨 <b>Все темы, палитры и эффекты</b> интерфейса</li>
                    <li>🎵 <b>Вся музыка и загрузка своего MP3</b></li>
                    <li>👑 <b>Золотой статус [VIP]</b> в таблице лидеров</li>
                </ul>
                <div id="vip-modal-footer" style="font-size:0.75rem; color:#cbd5e1; margin-bottom:10px;"></div>
                <button class="btn btn-sm" style="width:100%;" onclick="sfxClick(); document.getElementById('vip-info-modal').classList.remove('active');">ЗАКРЫТЬ</button>
            </div>
        `;
        document.body.appendChild(modal);
    }

    const reasonEl = document.getElementById('vip-modal-reason');
    const footerEl = document.getElementById('vip-modal-footer');

    if (reasonEl) {
        reasonEl.innerText = featureName ? `Раздел «${featureName}» открыт только для VIP` : 'Преимущества VIP-статуса в Game Hub:';
    }

    if (footerEl) {
        footerEl.innerHTML = isVipUser()
            ? `<b style="color:#4ade80;">✅ Активен: ${getVipStatusText()}</b>`
            : `Для получения VIP обратись к администратору • Твой ID: <code>${myPlayerId}</code>`;
    }
    modal.classList.add('active');
}

// ==================== ОБЛАЧНЫЙ СЕЙВ ====================
let cloudSyncReady = false;
let cloudSaveTimer = null;

function getLocalSaveTimestamp() {
    try { return Number(localStorage.getItem(userKey('gameHubSaveTs'))) || 0; } catch { return 0; }
}

function setLocalSaveTimestamp(ts) {
    try { localStorage.setItem(userKey('gameHubSaveTs'), String(ts)); } catch {}
}

function scheduleCloudSave() {
    const now = Date.now();
    setLocalSaveTimestamp(now);
    if (!cloudSyncReady || isUserBanned) return;
    clearTimeout(cloudSaveTimer);
    cloudSaveTimer = setTimeout(() => {
        pushCloudSaveNow(now);
    }, 1200);
}

async function pushCloudSaveNow(tsOverride = null) {
    if (!cloudSyncReady || isUserBanned) return;
    const baseUrl = FIREBASE_URL.replace(/\/+$/, '');
    if (!baseUrl.startsWith('http')) return;

    const ts = tsOverride || getLocalSaveTimestamp() || Date.now();
    const payload = {
        updatedAt: ts,
        vipUntil: vipUntilTs,
        eco: typeof ecoState !== 'undefined' ? ecoState : null,
        records: typeof hubRecords !== 'undefined' ? hubRecords : null,
        zlab: typeof zState !== 'undefined' ? zState : null,
        quests: typeof questsState !== 'undefined' ? questsState : null
    };

    try {
        await fetchWithTimeout(`${baseUrl}/saves/${myPlayerId}.json`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        }, 8000);
    } catch {}
}

async function pullCloudSave() {
    const baseUrl = FIREBASE_URL.replace(/\/+$/, '');
    if (!baseUrl.startsWith('http')) {
        cloudSyncReady = true;
        return;
    }

    try {
        const res = await fetchWithTimeout(`${baseUrl}/saves/${myPlayerId}.json?t=${Date.now()}`, { cache: 'no-store' }, 8000);
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const remote = await res.json();
        const localTs = getLocalSaveTimestamp();

        if (remote && typeof remote === 'object') {
            const remoteTs = Number(remote.updatedAt) || 0;
            if (localTs === 0 || remoteTs > localTs) {
                if (remote.vipUntil !== undefined) {
                    setVipUntil(remote.vipUntil, true);
                }
                if (remote.eco && typeof applyRemoteEcoState === 'function') {
                    applyRemoteEcoState(remote.eco);
                }
                if (remote.records && typeof applyRemoteRecords === 'function') {
                    applyRemoteRecords(remote.records);
                }
                if (remote.zlab && typeof applyRemoteZLab === 'function') {
                    applyRemoteZLab(remote.zlab);
                }
                if (remote.quests && typeof applyRemoteQuests === 'function') {
                    applyRemoteQuests(remote.quests);
                }
                setLocalSaveTimestamp(remoteTs || Date.now());
            } else if (localTs > remoteTs) {
                cloudSyncReady = true;
                await pushCloudSaveNow(localTs);
            }
        } else if (localTs > 0) {
            cloudSyncReady = true;
            await pushCloudSaveNow(localTs);
        }

        cloudSyncReady = true;
        if (typeof syncGemsToCloud === 'function') {
            await syncGemsToCloud();
        }
    } catch {}
}

function shareGameScore(text) {
    const appUrl = 'https://broderiemegahub.github.io/GameHub/';
    const shareUrl = `https://t.me/share/url?url=${encodeURIComponent(appUrl)}&text=${encodeURIComponent(text)}`;
    if (tgWebApp && tgWebApp.openTelegramLink) {
        tgWebApp.openTelegramLink(shareUrl);
    } else {
        window.open(shareUrl, '_blank');
    }
}

function initTgProfile() {
    const nameEl = document.getElementById('tg-user-name');
    const tagEl = document.getElementById('tg-user-tag');
    const avatarEl = document.getElementById('tg-avatar');
    if (!nameEl || !avatarEl) return;

    const vip = isVipUser();
    const badge = typeof getEquippedBadgeText === 'function' ? getEquippedBadgeText() : '';
    const vipTagHtml = vip ? ` <span class="lb-badge-tag" style="background:linear-gradient(135deg,#fbbf24,#f59e0b);color:#0f172a;font-weight:900;">👑 VIP</span>` : '';
    const shopBadgeHtml = badge ? ` <span class="lb-badge-tag">${badge}</span>` : '';

    nameEl.innerHTML = `${tgUser.name}${vipTagHtml}${shopBadgeHtml}`;
    tagEl.innerText = vip ? `${getVipStatusText()} • ${tgUser.username}` : tgUser.username;
    tagEl.style.color = vip ? '#fbbf24' : '';

    if (vip) {
        avatarEl.style.border = '2px solid #fbbf24';
        avatarEl.style.boxShadow = '0 0 14px rgba(251, 191, 36, 0.65)';
    } else {
        avatarEl.style.border = '';
        avatarEl.style.boxShadow = '';
    }

    const initial = (tgUser.name.trim()[0] || '👤').toUpperCase();
    if (tgUser.photo) {
        const img = document.createElement('img');
        img.src = tgUser.photo;
        img.onerror = () => { avatarEl.innerHTML = initial; };
        avatarEl.innerHTML = '';
        avatarEl.appendChild(img);
    } else {
        avatarEl.innerText = initial;
    }
    if (typeof updateGemsUI === 'function') updateGemsUI();
}

// ==================== ЕДИНЫЕ НАСТРОЙКИ ====================
function openSettings(tab = 'style') {
    if (isUserBanned) return;
    showScreen('settings-screen');
    if (typeof enforceVipThemeLock === 'function') enforceVipThemeLock();
    if (typeof renderTrackList === 'function') renderTrackList();
    document.getElementById('bgm-vol').value = Math.round(audioPrefs.bgmVol * 100);
    document.getElementById('sfx-vol').value = Math.round(audioPrefs.sfxVol * 100);
    document.getElementById('bgm-vol-val').innerText = Math.round(audioPrefs.bgmVol * 100) + '%';
    document.getElementById('sfx-vol-val').innerText = Math.round(audioPrefs.sfxVol * 100) + '%';
    switchSettingsTab(tab, true);
}

function switchSettingsTab(tab, silent = false) {
    if (!silent) sfxClick();
    ['style', 'music', 'games'].forEach(t => {
        document.getElementById('stab-' + t).classList.toggle('active', t === tab);
        document.getElementById('pane-' + t).classList.toggle('active', t === tab);
    });
}

// ==================== НИЖНЯЯ ПАНЕЛЬ И НАВИГАЦИЯ ====================
function updateBottomNav(screenId) {
    const navBar = document.getElementById('bottom-nav-bar');
    if (!navBar) return;

    const hubScreens = [
        'main-menu', 'quests-screen', 'duels-screen',
        'shop-screen', 'leaderboard-screen', 'settings-screen'
    ];

    if (isUserBanned || !hubScreens.includes(screenId)) {
        navBar.style.display = 'none';
        document.body.classList.remove('has-bottom-nav');
        return;
    }

    navBar.style.display = 'flex';
    document.body.classList.add('has-bottom-nav');

    const map = {
        'main-menu': 'nav-home',
        'quests-screen': 'nav-quests',
        'duels-screen': 'nav-duels',
        'shop-screen': 'nav-shop',
        'leaderboard-screen': 'nav-leaders'
    };

    document.querySelectorAll('.bnav-item').forEach(btn => btn.classList.remove('active'));
    const activeBtnId = map[screenId];
    if (activeBtnId) {
        const activeBtn = document.getElementById(activeBtnId);
        if (activeBtn) activeBtn.classList.add('active');
    }
}

function stopAllGames() {
    if (typeof victoryFxTimer !== 'undefined' && victoryFxTimer) {
        clearInterval(victoryFxTimer);
        victoryFxTimer = null;
    }
    document.getElementById('mj-victory-overlay').classList.remove('active');
    document.getElementById('mines-result-overlay').classList.remove('active');
    document.getElementById('tetris-result-overlay').classList.remove('active');
    const aimOverlay = document.getElementById('aim-result-overlay');
    if (aimOverlay) aimOverlay.classList.remove('active');
    const duelOverlay = document.getElementById('duel-result-overlay');
    if (duelOverlay) duelOverlay.classList.remove('active');
    const chessOverlay = document.getElementById('chess-result-overlay');
    if (chessOverlay) chessOverlay.classList.remove('active');

    if (typeof stopMines === 'function') stopMines();
    if (typeof stopTetris === 'function') stopTetris();
    if (typeof stopZombieLab === 'function') stopZombieLab();
    if (typeof stopAim === 'function') stopAim();
    if (typeof stopChess === 'function') stopChess();
    if (typeof stopQuests === 'function') stopQuests();
}

function showScreen(id) {
    if (isUserBanned) return;
    stopAllGames();
    document.getElementById('main-menu').style.display = 'none';
    document.querySelectorAll('.screen').forEach(s => s.style.display = 'none');
    document.getElementById(id).style.display = 'flex';
    updateBottomNav(id);

    const qGems = document.getElementById('quests-gems-val');
    const mGems = document.getElementById('menu-gems-val');
    if (qGems && mGems) qGems.innerText = mGems.innerText;
}

function backToMenu() {
    if (isUserBanned) return;
    if (typeof activeDuel !== 'undefined' && activeDuel) {
        if (!abortActiveDuel()) return;
    }
    stopAllGames();
    document.querySelectorAll('.screen').forEach(s => s.style.display = 'none');
    document.getElementById('main-menu').style.display = 'flex';
    updateBottomNav('main-menu');
    if (typeof updateGemsUI === 'function') updateGemsUI();
    if (typeof updateQuestsBadge === 'function') updateQuestsBadge();
    if (typeof syncDuelsAndPayouts === 'function') syncDuelsAndPayouts();
}

function doVibrate(ms) {
    if (document.getElementById('vibrate-on').checked && navigator.vibrate) navigator.vibrate(ms);
}

window.oncontextmenu = (e) => { e.preventDefault(); return false; };
