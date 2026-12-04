// ==================== КАРТОЧКА СТАТИСТИКИ ИГРОКА ====================
function injectProfileModalStyles() {
    if (document.getElementById('profile-card-styles')) return;
    const style = document.createElement('style');
    style.id = 'profile-card-styles';
    style.textContent = `
        #tg-profile-bar {
            cursor: pointer;
            transition: transform 0.14s ease, border-color 0.2s ease;
        }
        #tg-profile-bar:active {
            transform: scale(0.985);
        }
        .pcard-header {
            display: flex;
            align-items: center;
            gap: 12px;
            width: 100%;
            text-align: left;
            margin-bottom: 10px;
        }
        .pcard-avatar {
            width: 54px;
            height: 54px;
            border-radius: 50%;
            background: linear-gradient(135deg, #38bdf8, #818cf8);
            color: #0f172a;
            font-size: 1.45rem;
            font-weight: 900;
            display: flex;
            align-items: center;
            justify-content: center;
            flex-shrink: 0;
            overflow: hidden;
            border: 2px solid rgba(56, 189, 248, 0.7);
        }
        .pcard-avatar img {
            width: 100%;
            height: 100%;
            object-fit: cover;
        }
        .pcard-kpi-grid {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 6px;
            width: 100%;
            margin-bottom: 10px;
        }
        .pcard-kpi {
            background: rgba(15, 23, 42, 0.9);
            border: 1px solid rgba(148, 163, 184, 0.25);
            border-radius: 10px;
            padding: 8px 4px;
            text-align: center;
        }
        .pcard-kpi-val {
            font-size: 0.96rem;
            font-weight: 900;
            color: #f8fafc;
        }
        .pcard-kpi-lbl {
            font-size: 0.64rem;
            color: #94a3b8;
            font-weight: 700;
            margin-top: 2px;
        }
        .pcard-recs {
            width: 100%;
            background: rgba(15, 23, 42, 0.85);
            border: 1px solid rgba(56, 189, 248, 0.25);
            border-radius: 12px;
            padding: 9px 11px;
            display: flex;
            flex-direction: column;
            gap: 6px;
            margin-bottom: 10px;
            font-size: 0.8rem;
        }
        .pcard-rec-row {
            display: flex;
            align-items: center;
            justify-content: space-between;
            color: #cbd5e1;
        }
        .pcard-rec-row b {
            color: #ffffff;
        }
    `;
    document.head.appendChild(style);
}
injectProfileModalStyles();

function getChessRankTitle(elo) {
    const val = Number(elo) || 0;
    if (val <= 0) return 'Новичок (старт 1000)';
    if (val < 1100) return '🥉 Новичок';
    if (val < 1300) return '🥈 Разрядник';
    if (val < 1500) return '🥇 Кандидат в мастера';
    if (val < 1800) return '💎 Мастер';
    return '👑 Гроссмейстер';
}

async function openPlayerStatsModal(targetId = myPlayerId, preset = null) {
    if (typeof isUserBanned !== 'undefined' && isUserBanned) return;
    injectProfileModalStyles();
    sfxClick();

    let modal = document.getElementById('player-stats-modal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'player-stats-modal';
        modal.className = 'modal-overlay';
        modal.innerHTML = `
            <div class="victory-card" style="border-color:#38bdf8; max-width:360px; padding:16px;">
                <div id="pcard-body" style="width:100%;">⏳ Загружаем карточку игрока...</div>
                <button class="btn btn-sm" style="width:100%; margin-top:6px;" onclick="sfxClick(); document.getElementById('player-stats-modal').classList.remove('active');">ЗАКРЫТЬ</button>
            </div>
        `;
        document.body.appendChild(modal);
    }

    const bodyEl = document.getElementById('pcard-body');
    bodyEl.innerHTML = `<div style="padding:24px; color:#94a3b8; font-size:0.9rem;">⏳ Загружаем статистику...</div>`;
    modal.classList.add('active');

    const isMe = targetId === myPlayerId;
    const baseUrl = FIREBASE_URL.replace(/\/+$/, '');

    let pInfo = {};
    let minesVal = null;
    let tetrisVal = 0;
    let zlabVal = 0;
    let aimVal = 0;
    let chessVal = 0;
    let duelsMap = {};

    if (isMe && typeof hubRecords !== 'undefined') {
        minesVal = hubRecords.mines;
        tetrisVal = hubRecords.tetris || 0;
        zlabVal = hubRecords.zlab || 0;
        aimVal = hubRecords.aim || 0;
        chessVal = hubRecords.chess || 0;
    }

    try {
        const ts = Date.now();
        const [pRes, mRes, tRes, zRes, aRes, cRes, dRes] = await Promise.all([
            fetch(`${baseUrl}/players/${targetId}.json?t=${ts}`, { cache: 'no-store' }),
            fetch(`${baseUrl}/leaderboard/mines/${targetId}.json?t=${ts}`, { cache: 'no-store' }),
            fetch(`${baseUrl}/leaderboard/tetris/${targetId}.json?t=${ts}`, { cache: 'no-store' }),
            fetch(`${baseUrl}/leaderboard/zlab/${targetId}.json?t=${ts}`, { cache: 'no-store' }),
            fetch(`${baseUrl}/leaderboard/aim/${targetId}.json?t=${ts}`, { cache: 'no-store' }),
            fetch(`${baseUrl}/leaderboard/chess/${targetId}.json?t=${ts}`, { cache: 'no-store' }),
            fetch(`${baseUrl}/duels.json?t=${ts}`, { cache: 'no-store' })
        ]);

        pInfo = (await pRes.json()) || {};
        const mObj = await mRes.json();
        const tObj = await tRes.json();
        const zObj = await zRes.json();
        const aObj = await aRes.json();
        const cObj = await cRes.json();
        duelsMap = (await dRes.json()) || {};

        if (mObj && mObj.val) minesVal = Number(mObj.val);
        if (tObj && tObj.val) tetrisVal = Math.max(tetrisVal, Number(tObj.val) || 0);
        if (zObj && zObj.val) zlabVal = Math.max(zlabVal, Number(zObj.val) || 0);
        if (aObj && aObj.val) aimVal = Math.max(aimVal, Number(aObj.val) || 0);
        if (cObj && cObj.val) chessVal = Math.max(chessVal, Number(cObj.val) || 0);
    } catch {}

    // Подсчёт статистики дуэлей игрока
    let duelWins = 0;
    let duelLosses = 0;
    let duelDraws = 0;

    Object.values(duelsMap).forEach(d => {
        if (!d || d.status !== 'finished') return;
        if (d.fromId !== targetId && d.toId !== targetId) return;
        if (d.winnerId === targetId) duelWins++;
        else if (d.winnerId === 'draw') duelDraws++;
        else if (d.winnerId) duelLosses++;
    });

    const totalDuels = duelWins + duelLosses + duelDraws;
    const winrateStr = totalDuels > 0 ? Math.round((duelWins / totalDuels) * 100) + '%' : '—';

    const name = isMe ? tgUser.name : (pInfo.name || preset?.name || 'Игрок');
    const tag = isMe ? tgUser.username : (pInfo.tag || preset?.tag || '');
    const vipUntil = Number(pInfo.vipUntil) || 0;
    const activeVip = (isMe && typeof isVipUser === 'function' && isVipUser()) || vipUntil === -1 || vipUntil > Date.now() || Boolean(preset?.isVip);
    const badge = isMe ? (typeof getEquippedBadgeText === 'function' ? getEquippedBadgeText() : '') : (preset?.badge || '');

    const vipHtml = activeVip ? ` <span class="lb-badge-tag" style="background:linear-gradient(135deg,#fbbf24,#f59e0b);color:#0f172a;font-weight:900;">👑 VIP</span>` : '';
    const badgeHtml = badge ? ` <span class="lb-badge-tag">${badge}</span>` : '';
    const initial = (name.trim()[0] || '👤').toUpperCase();
    const avatarInner = (isMe && tgUser.photo) ? `<img src="${tgUser.photo}" onerror="this.remove()">` : initial;

    const actionBtnHtml = isMe
        ? `<button class="btn btn-share" style="width:100%; margin-bottom:2px;" onclick="sfxClick(); shareGameScore('📊 Моя статистика в Game Hub:\\n♟️ Шахматы: ${chessVal || 1000} ELO\\n⚔️ Побед в дуэлях: ${duelWins} (винрейт ${winrateStr})\\n🧱 Тетрис: ${tetrisVal} • 🎯 Cyber Aim: ${aimVal}');">📤 ПОДЕЛИТЬСЯ СТАТИСТИКОЙ</button>`
        : `<button class="btn btn-duel" style="width:100%; margin-bottom:2px;" onclick="sfxClick(); document.getElementById('player-stats-modal').classList.remove('active'); openDuels('create');">⚔️ ВЫЗВАТЬ НА ДУЭЛЬ</button>`;

    bodyEl.innerHTML = `
        <div class="pcard-header">
            <div class="pcard-avatar" style="${activeVip ? 'border-color:#fbbf24; box-shadow:0 0 14px rgba(251,191,36,0.6);' : ''}">${avatarInner}</div>
            <div style="min-width:0; flex:1;">
                <div style="font-size:1rem; font-weight:900; color:#fff; word-break:break-word;">${name}${vipHtml}${badgeHtml}</div>
                <div style="font-size:0.74rem; color:#94a3b8;">${tag || targetId}</div>
                <div style="font-size:0.72rem; color:#fbbf24; font-weight:800; margin-top:2px;">${getChessRankTitle(chessVal)}</div>
            </div>
        </div>

        <div class="pcard-kpi-grid">
            <div class="pcard-kpi">
                <div class="pcard-kpi-val" style="color:#4ade80;">${duelWins}</div>
                <div class="pcard-kpi-lbl">⚔️ Побед</div>
            </div>
            <div class="pcard-kpi">
                <div class="pcard-kpi-val" style="color:#38bdf8;">${winrateStr}</div>
                <div class="pcard-kpi-lbl">📈 Винрейт</div>
            </div>
            <div class="pcard-kpi">
                <div class="pcard-kpi-val" style="color:#fbbf24;">${chessVal || 1000}</div>
                <div class="pcard-kpi-lbl">♟️ ELO</div>
            </div>
        </div>

        <div class="pcard-recs">
            <div style="font-size:0.72rem; color:#94a3b8; font-weight:800; text-transform:uppercase; letter-spacing:0.5px;">Личные рекорды</div>
            <div class="pcard-rec-row"><span>💣 Сапёр (лучшее время)</span><b>${minesVal ? minesVal + ' сек' : '—'}</b></div>
            <div class="pcard-rec-row"><span>🧱 Тетрис</span><b>${tetrisVal ? tetrisVal + ' pts' : '—'}</b></div>
            <div class="pcard-rec-row"><span>🧪 Зомби-Лаба</span><b>${zlabVal ? formatCompact(zlabVal) + ' 🧪' : '—'}</b></div>
            <div class="pcard-rec-row"><span>🎯 Cyber Aim</span><b>${aimVal ? aimVal + ' pts' : '—'}</b></div>
            <div class="pcard-rec-row"><span>⚔️ Дуэлей сыграно</span><b>${totalDuels} (${duelWins}В / ${duelLosses}П)</b></div>
        </div>

        ${actionBtnHtml}
    `;
}

// Открытие своей карточки по нажатию на шапку профиля в главном меню
setTimeout(() => {
    const bar = document.getElementById('tg-profile-bar');
    if (bar && !bar.dataset.statsBound) {
        bar.dataset.statsBound = '1';
        bar.addEventListener('click', (e) => {
            if (e.target.closest('.tg-gems-pill, #daily-bonus-btn, .header-gear-btn')) return;
            openPlayerStatsModal(myPlayerId);
        });
    }
}, 300);
