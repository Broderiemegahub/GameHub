// ==================== ЕЖЕДНЕВНЫЕ ЗАДАНИЯ (3 ОБЫЧНЫХ + 1 VIP) ====================
function injectQuestsStyles() {
    if (document.getElementById('quests-auto-styles')) return;
    const style = document.createElement('style');
    style.id = 'quests-auto-styles';
    style.textContent = `
        .quest-card {
            background: rgba(15, 23, 42, 0.88);
            border: 1px solid rgba(56, 189, 248, 0.35);
            border-radius: 12px;
            padding: 10px 12px;
            margin-bottom: 8px;
            display: flex;
            flex-direction: column;
            gap: 7px;
            text-align: left;
        }
        .quest-card.is-done {
            border-color: #4ade80;
            box-shadow: 0 0 14px rgba(74, 222, 128, 0.22);
        }
        .quest-card.is-claimed {
            opacity: 0.62;
            border-color: rgba(148, 163, 184, 0.25);
        }
        .quest-card.is-vip {
            border-color: #fbbf24;
            background: linear-gradient(135deg, rgba(251, 191, 36, 0.14), rgba(15, 23, 42, 0.92));
        }
        .quest-top {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 8px;
        }
        .quest-title {
            font-size: 0.86rem;
            font-weight: 800;
            color: #f8fafc;
        }
        .quest-sub {
            font-size: 0.72rem;
            color: #94a3b8;
            margin-top: 2px;
        }
        .quest-bar-wrap {
            width: 100%;
            height: 7px;
            background: rgba(30, 41, 59, 0.95);
            border-radius: 999px;
            overflow: hidden;
        }
        .quest-bar-fill {
            height: 100%;
            background: linear-gradient(90deg, #38bdf8, #4ade80);
            border-radius: 999px;
            transition: width 0.25s ease;
        }
        .quest-card.is-vip .quest-bar-fill {
            background: linear-gradient(90deg, #fbbf24, #f59e0b);
        }
    `;
    document.head.appendChild(style);
}
injectQuestsStyles();

const STANDARD_QUEST_POOL = [
    { id: 'q_chess_1',   type: 'chess_win',    icon: '♟️', title: 'Шахматная партия',     desc: 'Победи бота в Шахматы 1 раз',        target: 1,    reward: 25 },
    { id: 'q_mines_1',   type: 'mines_win',    icon: '💣', title: 'Чистое поле',          desc: 'Выиграй в Сапёра 1 раз',              target: 1,    reward: 25 },
    { id: 'q_tetris_800',type: 'tetris_score', icon: '🧱', title: 'Мастер блоков',        desc: 'Набери 800 очков в Тетрисе',          target: 800,  reward: 30 },
    { id: 'q_aim_1000',  type: 'aim_score',    icon: '🎯', title: 'Снайпер',              desc: 'Набери 1000 очков в Cyber Aim',       target: 1000, reward: 30 },
    { id: 'q_mj_1',      type: 'mj_win',       icon: '🀄', title: 'Мастер плиток',        desc: 'Пройди 1 уровень в Маджонге',         target: 1,    reward: 25 },
    { id: 'q_zlab_150',  type: 'zlab_taps',    icon: '🧪', title: 'Безумный учёный',      desc: 'Сделай 150 тапов в Зомби-Лабе',       target: 150,  reward: 20 },
    { id: 'q_any_3',     type: 'play_any',     icon: '🎮', title: 'Активный игрок',       desc: 'Заверши 3 раунда в любых играх',      target: 3,    reward: 35 }
];

const VIP_QUEST_POOL = [
    { id: 'vq_chess_2',    type: 'chess_win',    icon: '👑', title: 'VIP: Гроссмейстер',    desc: 'Обыграй бота в Шахматы 2 раза',       target: 2,    reward: 50 },
    { id: 'vq_tetris_2k',  type: 'tetris_score', icon: '👑', title: 'VIP: Легенда Тетриса', desc: 'Набери 2000 очков в Тетрисе',         target: 2000, reward: 60 },
    { id: 'vq_aim_2k',     type: 'aim_score',    icon: '👑', title: 'VIP: Кибер-реакция',   desc: 'Набери 2000 очков в Cyber Aim',       target: 2000, reward: 60 },
    { id: 'vq_any_5',      type: 'play_any',     icon: '👑', title: 'VIP: Марафон хаба',    desc: 'Заверши 5 раундов в любых играх',     target: 5,    reward: 55 }
];

let questsState = loadQuestsState();
let questResetTimer = null;

function getQuestDayKey() {
    if (typeof getTodayKey === 'function') return getTodayKey();
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function hashDayString(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
        h ^= str.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    return h >>> 0;
}

function generateDailyQuestsForDay(dayStr) {
    let seed = hashDayString(dayStr);
    const pool = STANDARD_QUEST_POOL.slice();
    const picked = [];

    for (let i = 0; i < 3 && pool.length > 0; i++) {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        const idx = seed % pool.length;
        const q = pool.splice(idx, 1)[0];
        picked.push({ ...q, isVipQuest: false, progress: 0, claimed: false });
    }

    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const vipQ = VIP_QUEST_POOL[seed % VIP_QUEST_POOL.length];
    picked.push({ ...vipQ, isVipQuest: true, progress: 0, claimed: false });

    return { day: dayStr, list: picked };
}

function loadQuestsState() {
    const today = getQuestDayKey();
    try {
        const raw = localStorage.getItem(userKey('gameHubDailyQuests'));
        if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed && parsed.day === today && Array.isArray(parsed.list) && parsed.list.length === 4) {
                return parsed;
            }
        }
    } catch {}
    return generateDailyQuestsForDay(today);
}

function ensureTodayQuests() {
    const today = getQuestDayKey();
    if (!questsState || questsState.day !== today || !Array.isArray(questsState.list) || questsState.list.length !== 4) {
        questsState = generateDailyQuestsForDay(today);
        saveQuestsState(false);
    }
}

function applyRemoteQuests(remoteQuests) {
    const today = getQuestDayKey();
    if (remoteQuests && remoteQuests.day === today && Array.isArray(remoteQuests.list) && remoteQuests.list.length === 4) {
        questsState = remoteQuests;
        try { localStorage.setItem(userKey('gameHubDailyQuests'), JSON.stringify(questsState)); } catch {}
        updateQuestsBadge();
        const scr = document.getElementById('quests-screen');
        if (scr && scr.style.display === 'flex') renderQuestsScreen();
    }
}

function saveQuestsState(syncCloud = true) {
    try { localStorage.setItem(userKey('gameHubDailyQuests'), JSON.stringify(questsState)); } catch {}
    updateQuestsBadge();
    if (syncCloud && typeof scheduleCloudSave === 'function') scheduleCloudSave();
}

function updateQuestsBadge() {
    ensureTodayQuests();
    const badge = document.getElementById('quests-ready-badge');
    if (!badge) return;

    const vip = typeof isVipUser === 'function' && isVipUser();
    const readyCount = questsState.list.filter(q => {
        if (q.claimed) return false;
        if (q.isVipQuest && !vip) return false;
        return q.progress >= q.target;
    }).length;

    if (readyCount > 0) {
        badge.innerText = readyCount;
        badge.style.display = 'inline-block';
    } else {
        badge.style.display = 'none';
    }
}

function trackQuestEvent(type, amount = 1) {
    if (typeof isUserBanned !== 'undefined' && isUserBanned) return;
    ensureTodayQuests();

    const inc = Math.max(0, Math.floor(Number(amount) || 0));
    if (inc === 0) return;

    const vip = typeof isVipUser === 'function' && isVipUser();
    let changed = false;
    let justCompletedTitle = '';

    questsState.list.forEach(q => {
        if (q.type !== type || q.claimed || q.progress >= q.target) return;
        if (q.isVipQuest && !vip) return;

        q.progress = Math.min(q.target, q.progress + inc);
        changed = true;
        if (q.progress >= q.target) {
            justCompletedTitle = q.title;
        }
    });

    if (changed) {
        saveQuestsState(true);
        if (justCompletedTitle && typeof spawnFloatText === 'function') {
            spawnFloatText(window.innerWidth / 2, 115, `📋 Задание выполнено: ${justCompletedTitle}!`, '#4ade80');
        }
    }
}

function claimQuestReward(idx) {
    ensureTodayQuests();
    const q = questsState.list[idx];
    if (!q || q.claimed) return;

    const vip = typeof isVipUser === 'function' && isVipUser();
    if (q.isVipQuest && !vip) {
        if (typeof showVipRequiredModal === 'function') showVipRequiredModal('VIP-задания');
        return;
    }

    if (q.progress < q.target) {
        sfxClick();
        return;
    }

    q.claimed = true;
    saveQuestsState(true);

    if (typeof addGems === 'function') {
        addGems(q.reward, 'Задание');
    }

    sfxVictory();
    doVibrate([40, 30, 80]);
    if (typeof spawnConfettiCannon === 'function') {
        spawnConfettiCannon(true);
        spawnConfettiCannon(false);
    }
    renderQuestsScreen();
}

function openQuests() {
    if (typeof isUserBanned !== 'undefined' && isUserBanned) return;
    injectQuestsStyles();
    ensureTodayQuests();
    showScreen('quests-screen');
    if (typeof updateGemsUI === 'function') updateGemsUI();
    renderQuestsScreen();

    if (questResetTimer) clearInterval(questResetTimer);
    questResetTimer = setInterval(updateQuestCountdown, 1000);
    updateQuestCountdown();
}

function stopQuests() {
    if (questResetTimer) {
        clearInterval(questResetTimer);
        questResetTimer = null;
    }
}

function updateQuestCountdown() {
    const el = document.getElementById('quests-reset-timer');
    if (!el) return;
    const now = new Date();
    const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    const diff = Math.max(0, tomorrow - now);
    const hh = String(Math.floor(diff / 3600000)).padStart(2, '0');
    const mm = String(Math.floor((diff % 3600000) / 60000)).padStart(2, '0');
    const ss = String(Math.floor((diff % 60000) / 1000)).padStart(2, '0');
    el.innerText = `⏳ Обновление через: ${hh}:${mm}:${ss}`;
}

function renderQuestsScreen() {
    const listEl = document.getElementById('quests-list');
    if (!listEl) return;
    ensureTodayQuests();

    const vip = typeof isVipUser === 'function' && isVipUser();
    const mult = vip && typeof VIP_GEM_MULT !== 'undefined' ? VIP_GEM_MULT : 1;
    listEl.innerHTML = '';

    questsState.list.forEach((q, idx) => {
        const isLockedVip = q.isVipQuest && !vip;
        const isDone = !isLockedVip && q.progress >= q.target;
        const pct = isLockedVip ? 0 : Math.min(100, Math.round((q.progress / q.target) * 100));
        const shownReward = q.reward * mult;

        const card = document.createElement('div');
        card.className = 'quest-card' +
            (q.isVipQuest ? ' is-vip' : '') +
            (q.claimed ? ' is-claimed' : isDone ? ' is-done' : '');

        let btnHtml = '';
        if (isLockedVip) {
            btnHtml = `<button class="btn btn-xs" style="background:linear-gradient(135deg,#fbbf24,#f59e0b);color:#0f172a;border:none;font-weight:900;" onclick="sfxClick(); showVipRequiredModal('VIP-задания');">👑 Открыть VIP</button>`;
        } else if (q.claimed) {
            btnHtml = `<span style="font-size:0.78rem; font-weight:800; color:#94a3b8;">✅ Получено</span>`;
        } else if (isDone) {
            btnHtml = `<button class="btn btn-xs btn-green" onclick="claimQuestReward(${idx})">🎁 Забрать +${shownReward} 💎</button>`;
        } else {
            btnHtml = `<span style="font-size:0.78rem; font-weight:800; color:#e879f9;">+${shownReward} 💎</span>`;
        }

        const progLabel = isLockedVip
            ? 'Доступно только с VIP-статусом'
            : `Прогресс: ${Math.min(q.progress, q.target)} / ${q.target}`;

        card.innerHTML = `
            <div class="quest-top">
                <div style="display:flex; align-items:center; gap:9px; min-width:0;">
                    <div style="font-size:1.55rem; line-height:1;">${q.icon}</div>
                    <div style="min-width:0;">
                        <div class="quest-title" style="${q.isVipQuest ? 'color:#fbbf24;' : ''}">${q.title}</div>
                        <div class="quest-sub">${q.desc}</div>
                    </div>
                </div>
                <div style="flex-shrink:0;">${btnHtml}</div>
            </div>
            <div class="quest-bar-wrap">
                <div class="quest-bar-fill" style="width:${pct}%;"></div>
            </div>
            <div style="display:flex; justify-content:space-between; font-size:0.7rem; color:#94a3b8; font-weight:700;">
                <span>${progLabel}</span>
                <span>${isLockedVip ? '🔒 VIP' : pct + '%'}</span>
            </div>
        `;
        listEl.appendChild(card);
    });
}

// Автоматическое отслеживание прогресса по всем играм
function setupQuestAutoHooks() {
    // 1. Сапёр
    const minesOverlay = document.getElementById('mines-result-overlay');
    if (minesOverlay) {
        new MutationObserver(() => {
            if (minesOverlay.classList.contains('active')) {
                trackQuestEvent('play_any', 1);
                const titleEl = document.getElementById('mines-res-title');
                if (titleEl && titleEl.innerText.includes('ПОБЕДА')) {
                    trackQuestEvent('mines_win', 1);
                }
            }
        }).observe(minesOverlay, { attributes: true, attributeFilter: ['class'] });
    }

    // 2. Тетрис
    const tetrisOverlay = document.getElementById('tetris-result-overlay');
    if (tetrisOverlay) {
        new MutationObserver(() => {
            if (tetrisOverlay.classList.contains('active')) {
                trackQuestEvent('play_any', 1);
                const subText = document.getElementById('tetris-res-sub')?.innerText || '';
                const pts = parseInt(subText.replace(/\D/g, ''), 10) || 0;
                if (pts > 0) trackQuestEvent('tetris_score', pts);
            }
        }).observe(tetrisOverlay, { attributes: true, attributeFilter: ['class'] });
    }

    // 3. Cyber Aim
    const aimOverlay = document.getElementById('aim-result-overlay');
    if (aimOverlay) {
        new MutationObserver(() => {
            if (aimOverlay.classList.contains('active')) {
                trackQuestEvent('play_any', 1);
                const subText = document.getElementById('aim-res-sub')?.innerText || '';
                const pts = parseInt(subText.replace(/\D/g, ''), 10) || 0;
                if (pts > 0) trackQuestEvent('aim_score', pts);
            }
        }).observe(aimOverlay, { attributes: true, attributeFilter: ['class'] });
    }

    // 4. Маджонг
    const mjOverlay = document.getElementById('mj-victory-overlay');
    if (mjOverlay) {
        new MutationObserver(() => {
            if (mjOverlay.classList.contains('active')) {
                trackQuestEvent('play_any', 1);
                trackQuestEvent('mj_win', 1);
            }
        }).observe(mjOverlay, { attributes: true, attributeFilter: ['class'] });
    }

    // 5. Зомби-Лаба (клики по реактору)
    if (typeof window.tapReactor === 'function') {
        const origTapReactor = window.tapReactor;
        window.tapReactor = function (e) {
            origTapReactor.apply(this, arguments);
            trackQuestEvent('zlab_taps', 1);
        };
    }
}

setTimeout(() => {
    setupQuestAutoHooks();
    updateQuestsBadge();
}, 400);
