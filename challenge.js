// ==================== ЕЖЕДНЕВНЫЙ ЧЕЛЛЕНДЖ (ОБЩИЙ SEED + МИНИ-ТОП ДНЯ) ====================
const DAILY_CHALLENGE_PRIZES = [50, 30, 15]; // Сбалансированные призы за Топ-3 дня
const DAILY_PARTICIPATION_GEMS = 10;         // Разовая награда за участие в челлендже
const DAILY_MAX_ATTEMPTS = 2;                // Максимум попыток в день

const NATIVE_MATH_RANDOM = Math.random;
let activeDailyChallenge = null;

function injectDailyChallengeStyles() {
    if (document.getElementById('daily-challenge-styles')) return;
    const style = document.createElement('style');
    style.id = 'daily-challenge-styles';
    style.textContent = `
        .daily-challenge-banner {
            width: min(92vw, 400px);
            margin: 0 auto;
            padding: 9px 12px;
            border-radius: 14px;
            background: linear-gradient(135deg, rgba(249, 115, 22, 0.18), rgba(234, 179, 8, 0.14));
            border: 1.5px solid rgba(251, 146, 60, 0.6);
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 8px;
            cursor: pointer;
            box-sizing: border-box;
            box-shadow: 0 0 16px rgba(249, 115, 22, 0.22);
            transition: transform 0.12s ease;
        }
        .daily-challenge-banner:active {
            transform: scale(0.98);
        }
        .dc-pill-btn {
            background: linear-gradient(135deg, #f97316, #eab308);
            color: #0f172a;
            font-size: 0.72rem;
            font-weight: 900;
            padding: 5px 10px;
            border-radius: 99px;
            white-space: nowrap;
            flex-shrink: 0;
        }
        .dc-pill-btn.is-done {
            background: rgba(74, 222, 128, 0.2);
            color: #4ade80;
            border: 1px solid rgba(74, 222, 128, 0.45);
        }
        #challenge-live-banner {
            position: fixed;
            top: 6px;
            left: 50%;
            transform: translateX(-50%);
            background: rgba(15, 23, 42, 0.92);
            border: 1.5px solid #fb923c;
            color: #fed7aa;
            font-size: 0.72rem;
            font-weight: 900;
            padding: 4px 12px;
            border-radius: 99px;
            z-index: 950;
            box-shadow: 0 0 14px rgba(249, 115, 22, 0.45);
            pointer-events: none;
            white-space: nowrap;
        }
    `;
    document.head.appendChild(style);
}
injectDailyChallengeStyles();

function dcText(ru, en) {
    return typeof t === 'function' ? t(ru, en) : ru;
}

// ==================== ДАТЫ (МСК) И КОНФИГ ДНЯ ====================
function getMskDateKey(offsetDays = 0) {
    const mskOffset = 3 * 3600000;
    const d = new Date(Date.now() + mskOffset + offsetDays * 86400000);
    const y = d.getUTCFullYear();
    const m = String(d.getUTCMonth() + 1).padStart(2, '0');
    const day = String(d.getUTCDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
}

function hashChallengeStr(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
        h ^= str.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    return h >>> 0;
}

function getDailyChallengeConfig(dateKey = getMskDateKey(0)) {
    const dayNumber = Math.floor(Date.parse(dateKey + 'T00:00:00Z') / 86400000);
    const mod = ((dayNumber % 3) + 3) % 3;

    if (mod === 0) {
        return {
            dateKey,
            game: 'mines',
            icon: '💣',
            titleRu: 'Сапёр дня (10×10)',
            titleEn: 'Daily Minesweeper (10×10)',
            ruleRu: 'Одинаковое поле 10×10 (16 мин) для всех. Решает лучшее время!',
            ruleEn: 'Same 10×10 board (16 mines) for everyone. Fastest clear wins!',
            seed: hashChallengeStr(dateKey + '_mines_v1')
        };
    }
    if (mod === 1) {
        return {
            dateKey,
            game: 'tetris',
            icon: '🧱',
            titleRu: 'Тетрис дня',
            titleEn: 'Daily Tetris',
            ruleRu: 'Одинаковая последовательность фигур на нормальной скорости.',
            ruleEn: 'Identical piece sequence at normal speed for all players.',
            seed: hashChallengeStr(dateKey + '_tetris_v1')
        };
    }
    return {
        dateKey,
        game: 'aim',
        icon: '🎯',
        titleRu: 'Cyber Aim дня',
        titleEn: 'Daily Cyber Aim',
        ruleRu: 'Одинаковый спавн мишеней за 30 секунд. Набери максимум очков!',
        ruleEn: 'Identical 30-second target spawns. Score as high as possible!',
        seed: hashChallengeStr(dateKey + '_aim_v1')
    };
}

// ==================== ДЕТЕРМИНИРОВАННЫЙ SEED ДЛЯ MATH.RANDOM ====================
function activateSeededRandom(seed) {
    let a = seed >>> 0;
    Math.random = function () {
        a |= 0;
        a = (a + 0x6D2B79F5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

function restoreNativeRandom() {
    Math.random = NATIVE_MATH_RANDOM;
}

// ==================== ЛОКАЛЬНОЕ СОСТОЯНИЕ ПОПЫТОК ====================
function getDailyChallengeLocalState() {
    const today = getMskDateKey(0);
    const def = { dateKey: today, attempts: 0, bestScore: null, participationClaimed: false };
    try {
        const raw = localStorage.getItem(userKey('gameHubDailyChallenge'));
        if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed && parsed.dateKey === today) {
                return { ...def, ...parsed };
            }
        }
    } catch {}
    return def;
}

function saveDailyChallengeLocalState(st) {
    try { localStorage.setItem(userKey('gameHubDailyChallenge'), JSON.stringify(st)); } catch {}
    updateDailyChallengeBanner();
}

function updateDailyChallengeBanner() {
    const banner = document.getElementById('daily-challenge-banner');
    if (!banner) return;

    const cfg = getDailyChallengeConfig();
    const st = getDailyChallengeLocalState();
    const title = dcText(cfg.titleRu, cfg.titleEn);
    const left = Math.max(0, DAILY_MAX_ATTEMPTS - st.attempts);

    const titleEl = document.getElementById('dc-banner-title');
    const subEl = document.getElementById('dc-banner-sub');
    const pillEl = document.getElementById('dc-banner-pill');

    if (titleEl) titleEl.innerText = `🔥 ${dcText('Челлендж дня', 'Daily Challenge')}: ${cfg.icon} ${title}`;
    if (subEl) {
        if (st.bestScore !== null) {
            const scoreStr = cfg.game === 'mines' ? `${st.bestScore}с` : `${st.bestScore} pts`;
            subEl.innerText = `${dcText('Твой лучший', 'Your best')}: ${scoreStr} • ${dcText('Попыток', 'Attempts')}: ${left}/${DAILY_MAX_ATTEMPTS}`;
        } else {
            subEl.innerText = `${dcText('Общий Seed • Попыток', 'Shared Seed • Attempts')}: ${left}/${DAILY_MAX_ATTEMPTS}`;
        }
    }
    if (pillEl) {
        if (!st.participationClaimed) {
            pillEl.className = 'dc-pill-btn';
            pillEl.innerText = `▶ +${DAILY_PARTICIPATION_GEMS} 💎`;
        } else if (left > 0) {
            pillEl.className = 'dc-pill-btn';
            pillEl.innerText = `▶ ${left}/${DAILY_MAX_ATTEMPTS}`;
        } else {
            pillEl.className = 'dc-pill-btn is-done';
            pillEl.innerText = `🏆 ${dcText('Топ дня', 'Daily Top')}`;
        }
    }
}

// ==================== ОТКРЫТИЕ ОКНА ЧЕЛЛЕНДЖА И ЛИДЕРБОРДА ДНЯ ====================
async function openDailyChallengeModal() {
    if (typeof isUserBanned !== 'undefined' && isUserBanned) return;
    injectDailyChallengeStyles();
    sfxClick();

    let modal = document.getElementById('daily-challenge-modal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'daily-challenge-modal';
        modal.className = 'modal-overlay';
        modal.innerHTML = `
            <div class="victory-card" style="border-color:#fb923c; max-width:365px; padding:16px;">
                <div id="dc-modal-icon" style="font-size:2.2rem; line-height:1;">🔥</div>
                <div id="dc-modal-title" class="victory-title" style="color:#fb923c; font-size:1.22rem;">ЧЕЛЛЕНДЖ ДНЯ</div>
                <div id="dc-modal-rule" class="victory-sub" style="color:#cbd5e1; font-size:0.78rem; margin-bottom:6px;"></div>

                <div style="background:rgba(15,23,42,0.9); border:1px solid rgba(251,146,60,0.35); border-radius:11px; padding:8px 10px; width:100%; font-size:0.74rem; margin-bottom:8px; box-sizing:border-box;">
                    <div style="display:flex; justify-content:space-between; color:#fed7aa; font-weight:800; margin-bottom:4px;">
                        <span>🎁 ${dcText('Награды дня (мини-банк)', 'Daily Rewards')}</span>
                        <span id="dc-attempts-label"></span>
                    </div>
                    <div style="display:flex; justify-content:space-between; color:#94a3b8;">
                        <span>${dcText('Участие', 'Play')}: <b style="color:#4ade80;">+${DAILY_PARTICIPATION_GEMS}💎</b></span>
                        <span>🥇 <b style="color:#fbbf24;">+${DAILY_CHALLENGE_PRIZES[0]}💎</b> • 🥈 <b style="color:#38bdf8;">+${DAILY_CHALLENGE_PRIZES[1]}💎</b> • 🥉 <b style="color:#e879f9;">+${DAILY_CHALLENGE_PRIZES[2]}💎</b></span>
                    </div>
                </div>

                <div id="dc-lb-box" style="width:100%; max-height:175px; overflow-y:auto; background:rgba(15,23,42,0.75); border:1px solid rgba(148,163,184,0.2); border-radius:11px; padding:7px; margin-bottom:10px; box-sizing:border-box;">
                    <div style="color:#94a3b8; font-size:0.8rem; padding:12px;">⏳ ${dcText('Загружаем результаты дня...', 'Loading today results...')}</div>
                </div>

                <div style="display:flex; flex-direction:column; gap:6px; width:100%;">
                    <button id="dc-start-btn" class="btn btn-green" style="width:100%;"></button>
                    <button class="btn btn-sm" style="width:100%;" onclick="sfxClick(); document.getElementById('daily-challenge-modal').classList.remove('active');">${dcText('ЗАКРЫТЬ', 'CLOSE')}</button>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
    }

    const cfg = getDailyChallengeConfig();
    const st = getDailyChallengeLocalState();
    const left = Math.max(0, DAILY_MAX_ATTEMPTS - st.attempts);

    document.getElementById('dc-modal-icon').innerText = cfg.icon;
    document.getElementById('dc-modal-title').innerText = dcText(cfg.titleRu, cfg.titleEn).toUpperCase();
    document.getElementById('dc-modal-rule').innerText = dcText(cfg.ruleRu, cfg.ruleEn);
    document.getElementById('dc-attempts-label').innerText = `${dcText('Попыток', 'Attempts')}: ${left}/${DAILY_MAX_ATTEMPTS}`;

    const startBtn = document.getElementById('dc-start-btn');
    if (left > 0) {
        startBtn.disabled = false;
        startBtn.style.opacity = '1';
        const bonusNote = !st.participationClaimed ? ` (+${DAILY_PARTICIPATION_GEMS} 💎)` : '';
        startBtn.innerText = `▶ ${dcText('ИГРАТЬ ЧЕЛЛЕНДЖ', 'PLAY CHALLENGE')}${bonusNote}`;
        startBtn.onclick = () => startDailyChallengeAttempt();
    } else {
        startBtn.disabled = true;
        startBtn.style.opacity = '0.55';
        startBtn.innerText = `✅ ${dcText('ПОПЫТКИ НА СЕГОДНЯ ИСЧЕРПАНЫ', 'NO ATTEMPTS LEFT TODAY')}`;
        startBtn.onclick = null;
    }

    modal.classList.add('active');
    await renderDailyChallengeLeaderboard(cfg);
}

async function renderDailyChallengeLeaderboard(cfg) {
    const box = document.getElementById('dc-lb-box');
    if (!box) return;

    const baseUrl = FIREBASE_URL.replace(/\/+$/, '');
    let list = [];

    if (baseUrl.startsWith('http')) {
        try {
            const res = await fetch(`${baseUrl}/daily_challenges/${cfg.dateKey}/scores.json?t=${Date.now()}`, { cache: 'no-store' });
            const raw = (await res.json()) || {};
            list = Object.entries(raw)
                .filter(([, item]) => item && Number(item.val) > 0)
                .map(([id, item]) => ({
                    id,
                    name: item.name || 'Игрок',
                    val: Number(item.val) || 0,
                    isMe: id === myPlayerId
                }));
        } catch {}
    }

    const st = getDailyChallengeLocalState();
    if (st.bestScore !== null && st.bestScore > 0 && !list.some(x => x.isMe)) {
        list.push({ id: myPlayerId, name: tgUser.name, val: st.bestScore, isMe: true });
    }

    if (cfg.game === 'mines') list.sort((a, b) => a.val - b.val);
    else list.sort((a, b) => b.val - a.val);

    list = list.slice(0, 10);

    if (list.length === 0) {
        box.innerHTML = `<div style="color:#94a3b8; font-size:0.78rem; padding:12px;">${dcText('Сегодня ещё никто не прошёл — стань первым!', 'No scores yet today — be the first!')}</div>`;
        return;
    }

    const medals = ['🥇', '🥈', '🥉'];
    box.innerHTML = list.map((item, idx) => {
        const rank = medals[idx] || `#${idx + 1}`;
        const scoreStr = cfg.game === 'mines' ? `⏱ ${item.val}с` : `${item.val} pts`;
        const meStyle = item.isMe ? 'color:#4ade80; font-weight:900;' : 'color:#e2e8f0;';
        return `
            <div style="display:flex; justify-content:space-between; align-items:center; padding:4px 6px; border-bottom:1px solid rgba(148,163,184,0.1); font-size:0.78rem; ${meStyle}">
                <span>${rank} ${item.name}${item.isMe ? ' (Вы)' : ''}</span>
                <b>${scoreStr}</b>
            </div>
        `;
    }).join('');
}

// ==================== ЗАПУСК И ЗАВЕРШЕНИЕ ПОПЫТКИ ====================
function startDailyChallengeAttempt() {
    if (typeof isUserBanned !== 'undefined' && isUserBanned) return;
    const cfg = getDailyChallengeConfig();
    const st = getDailyChallengeLocalState();

    if (st.attempts >= DAILY_MAX_ATTEMPTS) return;

    st.attempts += 1;
    saveDailyChallengeLocalState(st);

    const modal = document.getElementById('daily-challenge-modal');
    if (modal) modal.classList.remove('active');

    if (typeof activeDuel !== 'undefined' && activeDuel) {
        activeDuel = null;
        if (typeof updateDuelLiveBanner === 'function') updateDuelLiveBanner();
    }

    sfxClick();

    // Включаем общий Seed перед стартом игры
    activateSeededRandom(cfg.seed);

    if (cfg.game === 'mines') {
        showScreen('mines-screen');
        activeDailyChallenge = { dateKey: cfg.dateKey, game: 'mines', attempt: st.attempts };
        showChallengeLiveBanner(cfg, st.attempts);

        const diffSel = document.getElementById('mines-difficulty');
        const prevDiff = diffSel ? diffSel.value : '8-10';
        if (diffSel) diffSel.value = '10-16';
        initMines();
        if (diffSel) diffSel.value = prevDiff;
    } else if (cfg.game === 'tetris') {
        showScreen('tetris-screen');
        activeDailyChallenge = { dateKey: cfg.dateKey, game: 'tetris', attempt: st.attempts };
        showChallengeLiveBanner(cfg, st.attempts);

        const speedSel = document.getElementById('tetris-speed');
        const prevSpeed = speedSel ? speedSel.value : '500';
        if (speedSel) speedSel.value = '500';
        initTetris();
        if (speedSel) speedSel.value = prevSpeed;
    } else if (cfg.game === 'aim') {
        showScreen('aim-screen');
        activeDailyChallenge = { dateKey: cfg.dateKey, game: 'aim', attempt: st.attempts };
        showChallengeLiveBanner(cfg, st.attempts);
        initAim();
    }
}

function showChallengeLiveBanner(cfg, attemptNum) {
    let el = document.getElementById('challenge-live-banner');
    if (!el) {
        el = document.createElement('div');
        el.id = 'challenge-live-banner';
        document.body.appendChild(el);
    }
    el.innerText = `🔥 ${dcText('ЧЕЛЛЕНДЖ ДНЯ', 'DAILY CHALLENGE')} • ${dcText('Попытка', 'Try')} ${attemptNum}/${DAILY_MAX_ATTEMPTS}`;
    el.style.display = 'block';
}

function stopDailyChallenge() {
    restoreNativeRandom();
    activeDailyChallenge = null;
    const el = document.getElementById('challenge-live-banner');
    if (el) el.style.display = 'none';
}

async function finalizeDailyChallengeAttempt(rawScore) {
    if (!activeDailyChallenge) return;
    const dc = { ...activeDailyChallenge };
    stopDailyChallenge();

    const st = getDailyChallengeLocalState();
    let gotParticipationBonus = false;

    // Небольшая разовая награда +10 💎 за участие (без множителя VIP, чтобы не было дисбаланса)
    if (!st.participationClaimed) {
        st.participationClaimed = true;
        gotParticipationBonus = true;
        if (typeof ecoState !== 'undefined' && typeof saveEcoState === 'function') {
            ecoState.gems = getGems() + DAILY_PARTICIPATION_GEMS;
            saveEcoState();
            if (typeof syncGemsToCloud === 'function') syncGemsToCloud();
        }
    }

    const numericScore = Number(rawScore) || 0;
    let isNewDailyBest = false;

    if (numericScore > 0) {
        if (dc.game === 'mines') {
            if (st.bestScore === null || numericScore < st.bestScore) {
                st.bestScore = numericScore;
                isNewDailyBest = true;
            }
        } else {
            if (st.bestScore === null || numericScore > st.bestScore) {
                st.bestScore = numericScore;
                isNewDailyBest = true;
            }
        }
    }

    saveDailyChallengeLocalState(st);

    if (gotParticipationBonus && typeof spawnFloatText === 'function') {
        spawnFloatText(window.innerWidth / 2, 120, `🔥 +${DAILY_PARTICIPATION_GEMS} 💎 (${dcText('Челлендж дня', 'Daily Challenge')})`, '#fb923c');
    }

    if (isNewDailyBest) {
        const baseUrl = FIREBASE_URL.replace(/\/+$/, '');
        if (baseUrl.startsWith('http')) {
            try {
                await fetch(`${baseUrl}/daily_challenges/${dc.dateKey}/scores/${myPlayerId}.json`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        name: tgUser.name,
                        val: st.bestScore,
                        updatedAt: Date.now()
                    })
                });
            } catch {}
        }
    }
}

// ==================== АВТО-ПРОВЕРКА ПРИЗОВ ЗА ВЧЕРАШНИЙ ЧЕЛЛЕНДЖ ====================
async function checkYesterdayDailyChallengePrize() {
    if (typeof isUserBanned !== 'undefined' && isUserBanned) return;
    const yesterdayKey = getMskDateKey(-1);
    const localClaimKey = userKey(`dc_claimed_${yesterdayKey}`);
    try {
        if (localStorage.getItem(localClaimKey) === '1') return;
    } catch {}

    const baseUrl = FIREBASE_URL.replace(/\/+$/, '');
    if (!baseUrl.startsWith('http')) return;

    try {
        const ts = Date.now();
        const [scoresRes, claimedRes] = await Promise.all([
            fetch(`${baseUrl}/daily_challenges/${yesterdayKey}/scores.json?t=${ts}`, { cache: 'no-store' }),
            fetch(`${baseUrl}/daily_challenges/${yesterdayKey}/claimed/${myPlayerId}.json?t=${ts}`, { cache: 'no-store' })
        ]);
        const alreadyClaimed = await claimedRes.json();
        if (alreadyClaimed) {
            try { localStorage.setItem(localClaimKey, '1'); } catch {}
            return;
        }

        const raw = await scoresRes.json();
        if (!raw || typeof raw !== 'object') return;

        const cfg = getDailyChallengeConfig(yesterdayKey);
        let list = Object.entries(raw)
            .filter(([, item]) => item && Number(item.val) > 0)
            .map(([id, item]) => ({ id, val: Number(item.val) || 0 }));

        if (cfg.game === 'mines') list.sort((a, b) => a.val - b.val);
        else list.sort((a, b) => b.val - a.val);

        const rankIdx = list.slice(0, 3).findIndex(x => x.id === myPlayerId);
        if (rankIdx === -1) return;

        const prize = DAILY_CHALLENGE_PRIZES[rankIdx] || 0;
        if (prize <= 0) return;

        try { localStorage.setItem(localClaimKey, '1'); } catch {}
        await fetch(`${baseUrl}/daily_challenges/${yesterdayKey}/claimed/${myPlayerId}.json`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(true)
        });

        if (typeof ecoState !== 'undefined' && typeof saveEcoState === 'function') {
            ecoState.gems = getGems() + prize;
            saveEcoState();
            if (typeof syncGemsToCloud === 'function') syncGemsToCloud();
        }

        sfxVictory();
        doVibrate([40, 30, 80]);
        spawnFloatText(window.innerWidth / 2, 135, `🔥 Топ-${rankIdx + 1} вчерашнего челленджа: +${prize} 💎!`, '#fbbf24');
    } catch {}
}

// ==================== ПЕРЕХВАТ ЗАВЕРШЕНИЯ ИГРЫ В РЕЖИМЕ ЧЕЛЛЕНДЖА ====================
function setupDailyChallengeObservers() {
    // 1. Сапёр
    const minesOverlay = document.getElementById('mines-result-overlay');
    if (minesOverlay) {
        new MutationObserver(() => {
            if (minesOverlay.classList.contains('active') && activeDailyChallenge && activeDailyChallenge.game === 'mines') {
                const titleEl = document.getElementById('mines-res-title');
                const badgeEl = document.getElementById('mines-res-badge');
                const won = titleEl && (titleEl.innerText.includes('ПОБЕДА') || titleEl.innerText.includes('VICTORY'));
                const sec = won ? (parseInt((badgeEl?.innerText || '').replace(/\D/g, ''), 10) || 0) : 0;
                finalizeDailyChallengeAttempt(sec);
            }
        }).observe(minesOverlay, { attributes: true, attributeFilter: ['class'] });
    }

    // 2. Тетрис
    const tetrisOverlay = document.getElementById('tetris-result-overlay');
    if (tetrisOverlay) {
        new MutationObserver(() => {
            if (tetrisOverlay.classList.contains('active') && activeDailyChallenge && activeDailyChallenge.game === 'tetris') {
                const subText = document.getElementById('tetris-res-sub')?.innerText || '';
                const pts = parseInt(subText.replace(/\D/g, ''), 10) || 0;
                finalizeDailyChallengeAttempt(pts);
            }
        }).observe(tetrisOverlay, { attributes: true, attributeFilter: ['class'] });
    }

    // 3. Cyber Aim
    const aimOverlay = document.getElementById('aim-result-overlay');
    if (aimOverlay) {
        new MutationObserver(() => {
            if (aimOverlay.classList.contains('active') && activeDailyChallenge && activeDailyChallenge.game === 'aim') {
                const subText = document.getElementById('aim-res-sub')?.innerText || '';
                const pts = parseInt(subText.replace(/\D/g, ''), 10) || 0;
                finalizeDailyChallengeAttempt(pts);
            }
        }).observe(aimOverlay, { attributes: true, attributeFilter: ['class'] });
    }
}

updateDailyChallengeBanner();
setupDailyChallengeObservers();
setTimeout(checkYesterdayDailyChallengePrize, 3200);
