// ==================== ЭКОНОМИКА, ЯРЛЫК НА ЭКРАН, КЕЙСЫ И МАГАЗИН ====================
function injectCasesAndSkinsStyles() {
    if (document.getElementById('cases-and-skins-styles')) return;
    const style = document.createElement('style');
    style.id = 'cases-and-skins-styles';
    style.textContent = `
        /* Кнопка ярлыка на главный экран */
        .home-shortcut-banner {
            width: min(92vw, 400px);
            margin: 0 auto;
            padding: 8px 12px;
            border-radius: 13px;
            background: linear-gradient(135deg, rgba(56, 189, 248, 0.18), rgba(168, 85, 247, 0.18));
            border: 1.5px solid rgba(56, 189, 248, 0.55);
            color: #f8fafc;
            font-size: 0.78rem;
            font-weight: 800;
            display: none;
            align-items: center;
            justify-content: space-between;
            gap: 8px;
            cursor: pointer;
            box-sizing: border-box;
            box-shadow: 0 0 14px rgba(56, 189, 248, 0.2);
            transition: transform 0.12s ease;
        }
        .home-shortcut-banner:active {
            transform: scale(0.98);
        }

        /* Новые эксклюзивные темы Сапёра */
        body.mines-theme-void #grid {
            border-color: #818cf8 !important;
            box-shadow: 0 0 24px rgba(129, 140, 248, 0.35) !important;
            background: #070a1c !important;
        }
        body.mines-theme-void .cell {
            background: linear-gradient(145deg, #161b40, #0c1029) !important;
            border-color: rgba(129, 140, 248, 0.45) !important;
        }
        body.mines-theme-void .cell.revealed {
            background: #090d22 !important;
            border-color: rgba(99, 102, 241, 0.2) !important;
        }

        /* Новые эксклюзивные темы Маджонга */
        body.mj-theme-sakura .mj-tile {
            background: linear-gradient(145deg, #3b142d, #1f0a18) !important;
            border-color: #f472b6 !important;
            color: #fbcfe8 !important;
            box-shadow: 0 4px 0 #831843, 0 0 10px rgba(244, 114, 182, 0.3) !important;
        }
        body.mj-theme-celestial .mj-tile {
            background: linear-gradient(145deg, #0e2942, #081626) !important;
            border-color: #22d3ee !important;
            color: #cffafe !important;
            box-shadow: 0 4px 0 #155e75, 0 0 10px rgba(34, 211, 238, 0.3) !important;
        }

        /* Новые эксклюзивные скины Шахмат */
        .chess-board.cboard_obsidian {
            border-color: #fb7185 !important;
            box-shadow: 0 0 24px rgba(251, 113, 133, 0.35) !important;
        }
        .chess-board.cboard_obsidian .chess-cell.light { background: #4c1120 !important; }
        .chess-board.cboard_obsidian .chess-cell.dark  { background: #17060b !important; }

        .chess-board.cboard_sakura {
            border-color: #f472b6 !important;
            box-shadow: 0 0 24px rgba(244, 114, 182, 0.35) !important;
        }
        .chess-board.cboard_sakura .chess-cell.light { background: #591c42 !important; }
        .chess-board.cboard_sakura .chess-cell.dark  { background: #210a19 !important; }

        .cacc_halo::before {
            content: '';
            position: absolute;
            inset: -4px;
            border-radius: 50%;
            border: 1.5px solid rgba(251, 191, 36, 0.85);
            box-shadow: 0 0 8px rgba(56, 189, 248, 0.85);
            pointer-events: none;
        }

        /* Карточки кейсов и рулетка */
        .case-card {
            background: rgba(15, 23, 42, 0.9);
            border: 1.5px solid var(--case-color, #38bdf8);
            border-radius: 14px;
            padding: 12px;
            margin-bottom: 10px;
            display: flex;
            flex-direction: column;
            gap: 8px;
            text-align: left;
            box-shadow: 0 0 18px color-mix(in srgb, var(--case-color, #38bdf8) 20%, transparent);
        }
        .case-drops-preview {
            display: flex;
            flex-wrap: wrap;
            gap: 5px;
        }
        .case-drop-chip {
            font-size: 0.68rem;
            font-weight: 800;
            padding: 3px 7px;
            border-radius: 8px;
            background: rgba(30, 41, 59, 0.95);
            border: 1px solid rgba(148, 163, 184, 0.3);
            color: #e2e8f0;
        }
        .case-drop-chip.rar-rare { border-color: #38bdf8; color: #bae6fd; }
        .case-drop-chip.rar-epic { border-color: #c084fc; color: #f3e8ff; }
        .case-drop-chip.rar-legendary { border-color: #fbbf24; color: #fef08a; }

        .roulette-viewport {
            position: relative;
            width: 100%;
            height: 96px;
            background: #070b19;
            border: 2px solid #38bdf8;
            border-radius: 12px;
            overflow: hidden;
            margin: 10px 0;
            box-shadow: inset 0 0 18px rgba(0, 0, 0, 0.9);
        }
        .roulette-pointer {
            position: absolute;
            top: 0;
            bottom: 0;
            left: 50%;
            width: 3px;
            background: #fbbf24;
            transform: translateX(-50%);
            box-shadow: 0 0 10px #fbbf24;
            z-index: 5;
        }
        .roulette-pointer::before {
            content: '▼';
            position: absolute;
            top: -2px;
            left: 50%;
            transform: translateX(-50%);
            color: #fbbf24;
            font-size: 0.85rem;
        }
        .roulette-track {
            display: flex;
            align-items: center;
            height: 100%;
            gap: 8px;
            padding-left: 8px;
            will-change: transform;
        }
        .roulette-slot {
            width: 76px;
            height: 78px;
            flex-shrink: 0;
            border-radius: 10px;
            background: #111827;
            border: 1.5px solid #475569;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 4px;
            padding: 4px;
            box-sizing: border-box;
        }
        .roulette-slot.rar-rare { border-color: #38bdf8; background: rgba(56, 189, 248, 0.12); }
        .roulette-slot.rar-epic { border-color: #c084fc; background: rgba(192, 132, 252, 0.14); }
        .roulette-slot.rar-legendary { border-color: #fbbf24; background: rgba(251, 191, 36, 0.18); }
    `;
    document.head.appendChild(style);
}
injectCasesAndSkinsStyles();

const SHOP_CATALOG = [
    // Сапёр: темы поля и метки флагов
    { id: 'mskin_default', cat: 'mines', icon: '💣', name: 'Классический кибер',     desc: 'Стандартные тёмные клетки поля', price: 0, type: 'mines_theme' },
    { id: 'mskin_matrix',  cat: 'mines', icon: '🟩', name: 'Хакерский терминал',     desc: 'Изумрудные клетки в стиле Матрицы', price: 500, type: 'mines_theme' },
    { id: 'mskin_gold',    cat: 'mines', icon: '🟨', name: 'Золотой бункер',         desc: 'Роскошные золотые плитки с бликом', price: 900, type: 'mines_theme' },
    { id: 'mskin_magma',   cat: 'mines', icon: '🌋', name: 'Вулканический обсидиан', desc: 'Тёмный камень с огненной обводкой', price: 1400, type: 'mines_theme' },
    { id: 'mskin_void',    cat: 'mines', icon: '🌌', name: 'Бездна Космоса',         desc: 'Эксклюзив: глубокие звёздные клетки', price: 0, type: 'mines_theme', caseOnly: true, rarity: 'epic' },

    { id: 'mflag_default', cat: 'mines', icon: '🚩', name: 'Красный флаг',           desc: 'Классический флажок 🚩 для мин', price: 0, type: 'mines_flag', flagIcon: '🚩' },
    { id: 'mflag_skull',   cat: 'mines', icon: '☠️', name: 'Метка Череп',            desc: 'Ставит ☠️ вместо обычного флага', price: 400, type: 'mines_flag', flagIcon: '☠️' },
    { id: 'mflag_radio',   cat: 'mines', icon: '☢️', name: 'Знак Радиации',          desc: 'Метка биоугрозы ☢️ на опасных клетках', price: 750, type: 'mines_flag', flagIcon: '☢️' },
    { id: 'mflag_crown',   cat: 'mines', icon: '👑', name: 'Королевская метка',      desc: 'Отмечает мины золотой короной 👑', price: 1200, type: 'mines_flag', flagIcon: '👑' },
    { id: 'mflag_bolt',    cat: 'mines', icon: '⚡', name: 'Метка Молния',           desc: 'Эксклюзив: ставит разряд ⚡ на мины', price: 0, type: 'mines_flag', flagIcon: '⚡', caseOnly: true, rarity: 'rare' },

    // Тетрис скины
    { id: 'tskin_default', cat: 'tetris', icon: '🟦', name: 'Классический неон', desc: 'Стандартная палитра блоков', price: 0, type: 'tetris_skin' },
    { id: 'tskin_gold',    cat: 'tetris', icon: '🟨', name: 'Золотые слитки',    desc: 'Роскошные золотые блоки с бликом', price: 450, type: 'tetris_skin' },
    { id: 'tskin_matrix',  cat: 'tetris', icon: '🟩', name: 'Код Матрицы',       desc: 'Кислотно-зелёный хакерский стиль', price: 700, type: 'tetris_skin' },
    { id: 'tskin_cyber',   cat: 'tetris', icon: '🟪', name: 'Киберпанк 2077',    desc: 'Неоново-розовые и бирюзовые блоки', price: 1000, type: 'tetris_skin' },
    { id: 'tskin_ice',     cat: 'tetris', icon: '❄️', name: 'Крио-лёд',          desc: 'Ледяные кристаллы с морозным оттенком', price: 1500, type: 'tetris_skin' },
    { id: 'tskin_plasma',  cat: 'tetris', icon: '🔮', name: 'Плазменный шторм',  desc: 'Эксклюзив: ультрафиолет и бирюза', price: 0, type: 'tetris_skin', caseOnly: true, rarity: 'epic' },
    { id: 'tskin_dragon',  cat: 'tetris', icon: '🐉', name: 'Драконье пламя',    desc: 'Эксклюзив: багрово-золотые блоки', price: 0, type: 'tetris_skin', caseOnly: true, rarity: 'legendary' },

    // Темы Маджонга
    { id: 'mj_default',   cat: 'mahjong', icon: '🀄', name: 'Классика',             desc: 'Светлые традиционные кости', price: 0, type: 'mj_theme' },
    { id: 'mj_carbon',    cat: 'mahjong', icon: '⬛', name: 'Тёмный карбон',        desc: 'Строгие графитовые фишки с неоном', price: 500, type: 'mj_theme' },
    { id: 'mj_jade',      cat: 'mahjong', icon: '🟢', name: 'Императорский нефрит', desc: 'Изумрудные фишки с золотым кантом', price: 850, type: 'mj_theme' },
    { id: 'mj_royal',     cat: 'mahjong', icon: '🟥', name: 'Королевский рубин',    desc: 'Бордово-золотой премиум стиль', price: 1300, type: 'mj_theme' },
    { id: 'mj_sakura',    cat: 'mahjong', icon: '🌸', name: 'Неоновая Сакура',      desc: 'Эксклюзив: розово-малиновые кости', price: 0, type: 'mj_theme', caseOnly: true, rarity: 'rare' },
    { id: 'mj_celestial', cat: 'mahjong', icon: '💠', name: 'Небесный Кристалл',    desc: 'Эксклюзив: ледяные фишки с сиянием', price: 0, type: 'mj_theme', caseOnly: true, rarity: 'epic' },

    // Шахматы: скины досок, анимации взятия и аксессуары фигур
    { id: 'cboard_default',  cat: 'chess', icon: '♟️', name: 'Доска: Кибер-ночь',        desc: 'Классическая тёмно-синяя доска', price: 0, type: 'chess_board' },
    { id: 'cboard_emerald',  cat: 'chess', icon: '🟩', name: 'Доска: Изумруд',           desc: 'Турнирная зелёно-кремовая клетка', price: 500, type: 'chess_board' },
    { id: 'cboard_marble',   cat: 'chess', icon: '🏛️', name: 'Доска: Мрамор',            desc: 'Античный светло-графитовый камень', price: 900, type: 'chess_board' },
    { id: 'cboard_gold',     cat: 'chess', icon: '🟨', name: 'Доска: Золотой дворец',    desc: 'Роскошные золотые и обсидиановые клетки', price: 1400, type: 'chess_board' },
    { id: 'cboard_cyber',    cat: 'chess', icon: '🟪', name: 'Доска: Киберпанк',         desc: 'Неоновая фиолетово-бирюзовая арена', price: 1800, type: 'chess_board' },
    { id: 'cboard_obsidian', cat: 'chess', icon: '🩸', name: 'Доска: Кровавый обсидиан', desc: 'Эксклюзив: чёрно-рубиновая арена', price: 0, type: 'chess_board', caseOnly: true, rarity: 'epic' },
    { id: 'cboard_sakura',   cat: 'chess', icon: '🌸', name: 'Доска: Сакура',            desc: 'Эксклюзив: нежно-малиновая доска', price: 0, type: 'chess_board', caseOnly: true, rarity: 'rare' },

    { id: 'cfx_default',    cat: 'chess', icon: '💥', name: 'Взятие: Классика',       desc: 'Стандартные искры при съедении фигуры', price: 0, type: 'chess_fx' },
    { id: 'cfx_lightning',  cat: 'chess', icon: '⚡', name: 'Взятие: Удар молнии',    desc: 'Электрический разряд ⚡ при взятии фигуры', price: 450, type: 'chess_fx' },
    { id: 'cfx_fire',       cat: 'chess', icon: '🔥', name: 'Взятие: Огненный вихрь', desc: 'Вспышка пламени 🔥 на клетке противника', price: 800, type: 'chess_fx' },
    { id: 'cfx_ice',        cat: 'chess', icon: '❄️', name: 'Взятие: Ледяной раскол', desc: 'Крио-осколки ❄️ и морозная вспышка', price: 1100, type: 'chess_fx' },
    { id: 'cfx_explosion',  cat: 'chess', icon: '☢️', name: 'Взятие: Плазма-взрыв',   desc: 'Мощный взрыв с тряской экрана ☢️', price: 1600, type: 'chess_fx' },

    { id: 'cacc_none',      cat: 'chess', icon: '▫️', name: 'Фигуры: Без аксессуаров',desc: 'Стандартный вид шахматных фигур', price: 0, type: 'chess_acc' },
    { id: 'cacc_aura',      cat: 'chess', icon: '✨', name: 'Аксессуар: Неон-аура',   desc: 'Яркое двойное свечение вокруг всех фигур', price: 600, type: 'chess_acc' },
    { id: 'cacc_runes',     cat: 'chess', icon: '🔮', name: 'Аксессуар: Боевые руны', desc: 'Магическое кольцо рун под каждой фигурой', price: 1200, type: 'chess_acc' },
    { id: 'cacc_crown',     cat: 'chess', icon: '👑', name: 'Аксессуар: Короны',      desc: 'Золотая корона 👑 и венец над фигурами', price: 2000, type: 'chess_acc' },
    { id: 'cacc_halo',      cat: 'chess', icon: '💫', name: 'Аксессуар: Звёздный нимб',desc: 'Эксклюзив: световое кольцо вокруг фигур', price: 0, type: 'chess_acc', caseOnly: true, rarity: 'legendary' },

    // Значки и подсветка в топе
    { id: 'badge_none',    cat: 'profile', icon: '👤', name: 'Без значка',      desc: 'Обычное отображение имени', price: 0, type: 'badge', badgeText: '' },
    { id: 'badge_fire',    cat: 'profile', icon: '🔥', name: 'Значок Огонёк',   desc: 'Добавляет 🔥 рядом с ником в топе', price: 250, type: 'badge', badgeText: '🔥' },
    { id: 'badge_crown',   cat: 'profile', icon: '👑', name: 'Значок Корона',   desc: 'Королевский статус 👑 в рейтинге', price: 800, type: 'badge', badgeText: '👑' },
    { id: 'glow_gold',     cat: 'profile', icon: '🌟', name: 'Золотая аура',    desc: 'Твоя строчка в топе светится золотом', price: 1200, type: 'lb_glow' },
    { id: 'badge_vip',     cat: 'profile', icon: '💎', name: 'Тег [PRO]',       desc: 'Эксклюзивный тег [PRO] у твоего имени', price: 2500, type: 'badge', badgeText: 'PRO' },
    { id: 'glow_rainbow',  cat: 'profile', icon: '🌈', name: 'Неоновый градиент',desc: 'Яркая переливающаяся рамка в топе', price: 3500, type: 'lb_glow' },
    { id: 'badge_dragon',  cat: 'profile', icon: '🐉', name: 'Значок Легенда',  desc: 'Редкий значок 🐉 для топ-игроков', price: 5000, type: 'badge', badgeText: '🐉' },
    { id: 'badge_phoenix', cat: 'profile', icon: '🦅', name: 'Значок Феникс',   desc: 'Эксклюзив: мифический значок 🦅 в топе', price: 0, type: 'badge', badgeText: '🦅', caseOnly: true, rarity: 'rare' },
    { id: 'badge_galaxy',  cat: 'profile', icon: '🪐', name: 'Значок Космос',   desc: 'Эксклюзив: планета 🪐 у ника в топе', price: 0, type: 'badge', badgeText: '🪐', caseOnly: true, rarity: 'legendary' },
    { id: 'glow_default',  cat: 'profile', icon: '▫️', name: 'Обычная рамка',   desc: 'Стандартная карточка в топе', price: 0, type: 'lb_glow' },

    // Бусты Зомби-лабы
    { id: 'boost_zx2',     cat: 'boosts', icon: '⚡', name: 'Мутаген ×2 (15 мин)', desc: 'Удваивает клик и автодоход в Лабе', price: 120, type: 'consumable' },
    { id: 'z_autoflask',   cat: 'boosts', icon: '🤖', name: 'Дрон-сборщик колб',   desc: 'Навсегда: сам ловит Золотые колбы', price: 1800, type: 'permanent' },
    { id: 'z_gem_drill',   cat: 'boosts', icon: '⛏️', name: 'Кристальный бур',     desc: 'Навсегда: +5 💎 вместо +2 💎 за колбу', price: 2500, type: 'permanent' }
];

// ==================== КОНФИГУРАЦИЯ КЕЙСОВ ====================
const SHOP_CASES = [
    {
        id: 'case_cyber',
        icon: '📦',
        name: 'Кибер-Кейс',
        color: '#38bdf8',
        price: 150,
        desc: 'Базовый кейс: шанс выбить 4 эксклюзивных скина или кристаллы.',
        drops: [
            { kind: 'gems', amount: 80,  rarity: 'common', weight: 32 },
            { kind: 'gems', amount: 160, rarity: 'rare',   weight: 22 },
            { kind: 'skin', itemId: 'mflag_bolt',    rarity: 'rare', weight: 14 },
            { kind: 'skin', itemId: 'mj_sakura',     rarity: 'rare', weight: 12 },
            { kind: 'skin', itemId: 'cboard_sakura', rarity: 'rare', weight: 11 },
            { kind: 'skin', itemId: 'badge_phoenix', rarity: 'rare', weight: 9 }
        ]
    },
    {
        id: 'case_neon',
        icon: '🔮',
        name: 'Неоновый Кейс',
        color: '#c084fc',
        price: 350,
        desc: 'Повышенный шанс на эпические скины для Тетриса, Сапёра, Шахмат и Маджонга.',
        drops: [
            { kind: 'gems', amount: 200, rarity: 'common', weight: 24 },
            { kind: 'gems', amount: 450, rarity: 'rare',   weight: 16 },
            { kind: 'skin', itemId: 'mskin_void',      rarity: 'epic', weight: 16 },
            { kind: 'skin', itemId: 'tskin_plasma',    rarity: 'epic', weight: 16 },
            { kind: 'skin', itemId: 'mj_celestial',    rarity: 'epic', weight: 14 },
            { kind: 'skin', itemId: 'cboard_obsidian', rarity: 'epic', weight: 14 }
        ]
    },
    {
        id: 'case_legendary',
        icon: '👑',
        name: 'Легендарный Сейф',
        color: '#fbbf24',
        price: 750,
        desc: '100% выпадение эксклюзивного скина! Приоритет отдаётся ещё не открытым скинам.',
        guaranteedNewSkin: true,
        drops: [
            { kind: 'skin', itemId: 'tskin_dragon',    rarity: 'legendary', weight: 20 },
            { kind: 'skin', itemId: 'cacc_halo',       rarity: 'legendary', weight: 20 },
            { kind: 'skin', itemId: 'badge_galaxy',    rarity: 'legendary', weight: 20 },
            { kind: 'skin', itemId: 'mskin_void',      rarity: 'epic',      weight: 10 },
            { kind: 'skin', itemId: 'tskin_plasma',    rarity: 'epic',      weight: 10 },
            { kind: 'skin', itemId: 'cboard_obsidian', rarity: 'epic',      weight: 10 },
            { kind: 'skin', itemId: 'mj_celestial',    rarity: 'epic',      weight: 10 }
        ]
    }
];

let ecoState = loadEcoState();
let currentShopTab = 'cases';
let isManualGemSyncing = false;
let isCaseSpinning = false;

function getDefaultEcoState() {
    return {
        gems: 0,
        claimedIssuedGems: 0,
        owned: [
            'mskin_default', 'mflag_default', 'tskin_default', 'mj_default',
            'cboard_default', 'cfx_default', 'cacc_none',
            'badge_none', 'glow_default'
        ],
        equipped: {
            mines_theme: 'mskin_default',
            mines_flag: 'mflag_default',
            tetris_skin: 'tskin_default',
            mj_theme: 'mj_default',
            chess_board: 'cboard_default',
            chess_fx: 'cfx_default',
            chess_acc: 'cacc_none',
            badge: 'badge_none',
            lb_glow: 'glow_default'
        },
        dailyLastDay: '',
        dailyStreak: 0,
        zBoostUntil: 0,
        homeScreenClaimed: false
    };
}

function loadEcoState() {
    migrateLegacyKey('gameHubEconomy');
    const def = getDefaultEcoState();
    try {
        const raw = localStorage.getItem(userKey('gameHubEconomy'));
        if (raw) {
            const parsed = JSON.parse(raw);
            return {
                ...def,
                ...parsed,
                owned: Array.isArray(parsed.owned) ? Array.from(new Set([...def.owned, ...parsed.owned])) : def.owned,
                equipped: { ...def.equipped, ...(parsed.equipped || {}) }
            };
        }
    } catch {}
    return def;
}

function applyRemoteEcoState(remoteEco) {
    const def = getDefaultEcoState();
    ecoState = {
        ...def,
        ...remoteEco,
        owned: Array.isArray(remoteEco.owned) ? Array.from(new Set([...def.owned, ...remoteEco.owned])) : def.owned,
        equipped: { ...def.equipped, ...(remoteEco.equipped || {}) },
        homeScreenClaimed: Boolean(ecoState.homeScreenClaimed || remoteEco.homeScreenClaimed)
    };
    try { localStorage.setItem(userKey('gameHubEconomy'), JSON.stringify(ecoState)); } catch {}
    initTgProfile();
    updateGemsUI();
    initHomeScreenShortcut();
    applyMahjongTheme();
    applyMinesTheme();
    if (typeof renderChessBoard === 'function') renderChessBoard();
}

function saveEcoState() {
    try { localStorage.setItem(userKey('gameHubEconomy'), JSON.stringify(ecoState)); } catch {}
    updateGemsUI();
    applyMahjongTheme();
    applyMinesTheme();
    if (typeof renderChessBoard === 'function') renderChessBoard();
    scheduleCloudSave();
}

function getGems() {
    return Math.floor(Math.max(0, ecoState.gems || 0));
}

function addGems(amount, reason = '') {
    let add = Math.floor(amount);
    if (add === 0) return;

    const vip = typeof isVipUser === 'function' && isVipUser();
    const lowerReason = String(reason || '').toLowerCase();
    const isExcluded = lowerReason.includes('админ') || lowerReason.includes('списан') || lowerReason.includes('дуэл') || lowerReason.includes('возврат') || lowerReason.includes('кейс');

    if (add > 0 && vip && !isExcluded) {
        add = Math.round(add * (typeof VIP_GEM_MULT !== 'undefined' ? VIP_GEM_MULT : 2));
    }

    ecoState.gems = Math.max(0, getGems() + add);
    saveEcoState();
    syncGemsToCloud();
    if (reason) {
        const sign = add > 0 ? `+${add}` : `${add}`;
        const vipTag = (add > 0 && vip && !isExcluded) ? ' 👑×2' : '';
        spawnFloatText(window.innerWidth / 2, window.innerHeight / 2 - 40, `${sign} 💎${vipTag} (${reason})`, add > 0 ? '#e879f9' : '#ef4444');
    }
}

// ==================== ЯРЛЫК НА ГЛАВНЫЙ ЭКРАН ТЕЛЕФОНА ====================
function initHomeScreenShortcut() {
    const btn = document.getElementById('home-shortcut-btn');
    if (!btn) return;

    if (ecoState.homeScreenClaimed) {
        btn.style.display = 'none';
        return;
    }

    if (!tgWebApp || typeof tgWebApp.addToHomeScreen !== 'function') {
        btn.style.display = 'none';
        return;
    }

    if (typeof tgWebApp.checkHomeScreenStatus === 'function') {
        try {
            tgWebApp.checkHomeScreenStatus((status) => {
                if (ecoState.homeScreenClaimed) {
                    btn.style.display = 'none';
                    return;
                }
                if (status === 'unsupported') {
                    btn.style.display = 'none';
                } else if (status === 'added') {
                    btn.style.display = 'flex';
                    btn.dataset.readyToClaim = '1';
                    btn.innerHTML = `<span>🎁 Ярлык добавлен! Нажми, чтобы забрать</span><span style="color:#4ade80; font-weight:900;">+50 💎</span>`;
                } else {
                    btn.style.display = 'flex';
                }
            });
        } catch {
            btn.style.display = 'flex';
        }
    } else {
        btn.style.display = 'flex';
    }

    if (!window._homeScreenBound && typeof tgWebApp.onEvent === 'function') {
        window._homeScreenBound = true;
        tgWebApp.onEvent('homeScreenAdded', () => {
            claimHomeScreenReward();
        });
    }
}

function handleHomeScreenShortcutClick() {
    if (ecoState.homeScreenClaimed) return;
    sfxClick();

    const btn = document.getElementById('home-shortcut-btn');
    if (btn && btn.dataset.readyToClaim === '1') {
        claimHomeScreenReward();
        return;
    }

    if (!tgWebApp || typeof tgWebApp.addToHomeScreen !== 'function') {
        spawnFloatText(window.innerWidth / 2, 120, '⚠️ Доступно только в мобильном Telegram', '#94a3b8');
        return;
    }

    try {
        tgWebApp.addToHomeScreen();
        if (typeof tgWebApp.checkHomeScreenStatus === 'function') {
            setTimeout(() => {
                if (ecoState.homeScreenClaimed) return;
                tgWebApp.checkHomeScreenStatus((status) => {
                    if (status === 'added') claimHomeScreenReward();
                });
            }, 2500);
        }
    } catch {
        spawnFloatText(window.innerWidth / 2, 120, '⚠️ Не удалось вызвать ярлык', '#ef4444');
    }
}

function claimHomeScreenReward() {
    if (ecoState.homeScreenClaimed) return;
    ecoState.homeScreenClaimed = true;
    saveEcoState();

    const btn = document.getElementById('home-shortcut-btn');
    if (btn) btn.style.display = 'none';

    sfxVictory();
    doVibrate([50, 30, 90]);
    spawnConfettiCannon(true);
    spawnConfettiCannon(false);
    addGems(50, 'Ярлык на экран');
}

function hasShopItem(id) {
    return ecoState.owned.includes(id);
}

function getZLabBoostRemaining() {
    return Math.max(0, (ecoState.zBoostUntil || 0) - Date.now());
}

function getEquippedChessBoard() {
    return ecoState.equipped.chess_board || 'cboard_default';
}

function getEquippedChessFx() {
    return ecoState.equipped.chess_fx || 'cfx_default';
}

function getEquippedChessAcc() {
    return ecoState.equipped.chess_acc || 'cacc_none';
}

function getMinesFlagIcon() {
    const id = ecoState.equipped.mines_flag || 'mflag_default';
    const item = SHOP_CATALOG.find(x => x.id === id);
    return item ? (item.flagIcon || '🚩') : '🚩';
}

function applyMinesTheme() {
    const theme = ecoState.equipped.mines_theme || 'mskin_default';
    document.body.classList.remove('mines-theme-matrix', 'mines-theme-gold', 'mines-theme-magma', 'mines-theme-void');
    if (theme === 'mskin_matrix') document.body.classList.add('mines-theme-matrix');
    else if (theme === 'mskin_gold') document.body.classList.add('mines-theme-gold');
    else if (theme === 'mskin_magma') document.body.classList.add('mines-theme-magma');
    else if (theme === 'mskin_void') document.body.classList.add('mines-theme-void');

    const flagHeader = document.getElementById('m-flag-icon');
    if (flagHeader) flagHeader.innerText = getMinesFlagIcon();
}

function getTetrisColors() {
    const skin = ecoState.equipped.tetris_skin || 'tskin_default';
    if (skin === 'tskin_gold')   return [null, '#fde047', '#facc15', '#eab308', '#fbbf24', '#f59e0b', '#fef08a', '#d97706'];
    if (skin === 'tskin_matrix') return [null, '#4ade80', '#22c55e', '#16a34a', '#86efac', '#15803d', '#bbf7d0', '#10b981'];
    if (skin === 'tskin_cyber')  return [null, '#f472b6', '#e879f9', '#38bdf8', '#c084fc', '#fb7185', '#22d3ee', '#a855f7'];
    if (skin === 'tskin_ice')    return [null, '#e0f2fe', '#bae6fd', '#7dd3fc', '#38bdf8', '#a5f3fc', '#cffafe', '#0284c7'];
    if (skin === 'tskin_plasma') return [null, '#00f5d4', '#9b5de5', '#f15bb5', '#fee440', '#00bbf9', '#ff006e', '#8338ec'];
    if (skin === 'tskin_dragon') return [null, '#ff4d4d', '#ff9e00', '#ffd166', '#ef233c', '#f77f00', '#fcbf49', '#d90429'];
    return [null, '#38bdf8', '#fbbf24', '#a855f7', '#4ade80', '#ef4444', '#3b82f6', '#f97316'];
}

function getEquippedBadgeText() {
    const id = ecoState.equipped.badge || 'badge_none';
    const item = SHOP_CATALOG.find(x => x.id === id);
    return item ? (item.badgeText || '') : '';
}

function getEquippedLbStyle() {
    const id = ecoState.equipped.lb_glow || 'glow_default';
    if (id === 'glow_gold') return 'gold';
    if (id === 'glow_rainbow') return 'rainbow';
    return '';
}

function applyMahjongTheme() {
    const theme = ecoState.equipped.mj_theme || 'mj_default';
    document.body.classList.remove('mj-theme-carbon', 'mj-theme-jade', 'mj-theme-royal', 'mj-theme-sakura', 'mj-theme-celestial');
    if (theme === 'mj_carbon') document.body.classList.add('mj-theme-carbon');
    else if (theme === 'mj_jade') document.body.classList.add('mj-theme-jade');
    else if (theme === 'mj_royal') document.body.classList.add('mj-theme-royal');
    else if (theme === 'mj_sakura') document.body.classList.add('mj-theme-sakura');
    else if (theme === 'mj_celestial') document.body.classList.add('mj-theme-celestial');
}

function getTodayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function getDailyRewardAmount() {
    const streak = (ecoState.dailyStreak || 0) + 1;
    const base = Math.min(100, 25 + (streak - 1) * 15);
    return (typeof isVipUser === 'function' && isVipUser()) ? base * 2 : base;
}

function updateDailyBonusUI() {
    const btn = document.getElementById('daily-bonus-btn');
    if (!btn) return;
    const today = getTodayKey();
    const vip = typeof isVipUser === 'function' && isVipUser();
    if (ecoState.dailyLastDay === today) {
        btn.innerText = '✅ Бонус взят';
        btn.classList.add('claimed');
    } else {
        btn.innerText = `${vip ? '👑' : ''}🎁 +${getDailyRewardAmount()} 💎`;
        btn.classList.remove('claimed');
    }
}

function claimDailyBonus() {
    const today = getTodayKey();
    if (ecoState.dailyLastDay === today) {
        sfxClick();
        spawnFloatText(window.innerWidth / 2, 110, '⏳ Возвращайся завтра за новым бонусом!', '#94a3b8');
        return;
    }

    const yesterday = new Date(Date.now() - 86400000);
    const yKey = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, '0')}-${String(yesterday.getDate()).padStart(2, '0')}`;
    ecoState.dailyStreak = (ecoState.dailyLastDay === yKey) ? (ecoState.dailyStreak || 0) + 1 : 1;
    ecoState.dailyLastDay = today;

    const vip = typeof isVipUser === 'function' && isVipUser();
    const baseReward = Math.min(100, 25 + (ecoState.dailyStreak - 1) * 15);
    const reward = vip ? baseReward * 2 : baseReward;

    ecoState.gems = getGems() + reward;
    saveEcoState();
    syncGemsToCloud();
    updateDailyBonusUI();

    sfxVictory();
    doVibrate([50, 30, 90]);
    spawnConfettiCannon(true);
    spawnConfettiCannon(false);
    spawnFloatText(window.innerWidth / 2, 130, `🎁 ДЕНЬ ${ecoState.dailyStreak}: +${reward} 💎${vip ? ' (👑 VIP ×2)' : ''}!`, '#fbbf24');
}

function updateGemsUI() {
    const val = getGems();
    const mEl = document.getElementById('menu-gems-val');
    const sEl = document.getElementById('shop-gems-val');
    const qEl = document.getElementById('quests-gems-val');
    if (mEl) mEl.innerText = val;
    if (sEl) sEl.innerText = val;
    if (qEl) qEl.innerText = val;
    updateDailyBonusUI();
}

function openShop(tab = 'cases') {
    if (isUserBanned) return;
    if (typeof activeDuel !== 'undefined' && activeDuel && activeDuel.game !== 'chess') {
        if (!abortActiveDuel()) return;
    }
    if (tab === 'topup' && !TOPUP_ENABLED) tab = 'cases';
    showScreen('shop-screen');
    updateGemsUI();
    const topupTab = document.getElementById('shoptab-topup');
    if (topupTab) {
        topupTab.innerText = TOPUP_ENABLED ? '💎 Курс' : '🔒 Курс';
        topupTab.style.opacity = TOPUP_ENABLED ? '1' : '0.45';
    }
    switchShopTab(tab, true);
}

function switchShopTab(tab, silent = false) {
    if (tab === 'topup' && !TOPUP_ENABLED) {
        if (!silent) {
            sfxClick();
            doVibrate(30);
            spawnFloatText(window.innerWidth / 2, 130, '🔒 Пополнение скоро откроется!', '#94a3b8');
        }
        return;
    }
    if (!silent) sfxClick();
    currentShopTab = tab;
    ['cases', 'mines', 'tetris', 'mahjong', 'chess', 'profile', 'boosts', 'topup'].forEach(t => {
        const el = document.getElementById('shoptab-' + t);
        if (el) el.classList.toggle('active', t === tab);
    });
    renderShopItems();
}

function updateRateCalc() {
    const inp = document.getElementById('rate-rub-input');
    const out = document.getElementById('rate-gems-output');
    if (!inp || !out) return;
    const rub = Math.max(0, Math.floor(Number(inp.value) || 0));
    out.innerText = `= ${rub * GEM_RATE_RUB} 💎`;
}

function setRatePreset(rub) {
    sfxClick();
    const inp = document.getElementById('rate-rub-input');
    if (inp) {
        inp.value = rub;
        updateRateCalc();
    }
}

function startCustomGemRubOrder() {
    const inp = document.getElementById('rate-rub-input');
    const rub = Math.max(10, Math.floor(Number(inp ? inp.value : 100) || 0));
    const gems = rub * GEM_RATE_RUB;
    sfxClick();
    openRubPaymentModal({
        type: 'gems',
        title: `💎 ${gems} кристаллов`,
        rub: rub,
        gems: gems
    });
}

function renderCasesSection(listEl) {
    const caseSkins = SHOP_CATALOG.filter(x => x.caseOnly);
    const unlockedCount = caseSkins.filter(x => ecoState.owned.includes(x.id)).length;
    const gems = getGems();

    const headerBanner = document.createElement('div');
    headerBanner.style.cssText = 'background:rgba(15,23,42,0.88); border:1px solid rgba(56,189,248,0.35); border-radius:12px; padding:8px 12px; margin-bottom:10px; display:flex; justify-content:space-between; align-items:center; font-size:0.78rem;';
    headerBanner.innerHTML = `
        <span style="color:#cbd5e1; font-weight:700;">🎁 Эксклюзивная коллекция</span>
        <span style="color:#fbbf24; font-weight:900;">Открыто: ${unlockedCount} / ${caseSkins.length}</span>
    `;
    listEl.appendChild(headerBanner);

    SHOP_CASES.forEach(c => {
        const card = document.createElement('div');
        card.className = 'case-card';
        card.style.setProperty('--case-color', c.color);

        const chipsHtml = c.drops.map(d => {
            if (d.kind === 'gems') {
                return `<span class="case-drop-chip rar-${d.rarity}">💎 ${d.amount}</span>`;
            }
            const item = SHOP_CATALOG.find(x => x.id === d.itemId);
            if (!item) return '';
            const ownedMark = ecoState.owned.includes(item.id) ? ' ✅' : '';
            return `<span class="case-drop-chip rar-${d.rarity}">${item.icon} ${item.name}${ownedMark}</span>`;
        }).join('');

        const canAfford = gems >= c.price;
        card.innerHTML = `
            <div style="display:flex; align-items:center; justify-content:space-between; gap:8px;">
                <div style="display:flex; align-items:center; gap:10px;">
                    <div style="font-size:2rem; line-height:1;">${c.icon}</div>
                    <div>
                        <div style="font-size:0.95rem; font-weight:900; color:${c.color};">${c.name}</div>
                        <div style="font-size:0.72rem; color:#94a3b8;">${c.desc}</div>
                    </div>
                </div>
                <button class="shop-buy-btn ${canAfford ? '' : 'cant-afford'}" style="flex-shrink:0;" onclick="openShopCase('${c.id}')">💎 ${c.price}</button>
            </div>
            <div class="case-drops-preview">${chipsHtml}</div>
        `;
        listEl.appendChild(card);
    });
}

function rollWeightedDrop(drops) {
    const total = drops.reduce((sum, d) => sum + (d.weight || 1), 0);
    let r = Math.random() * total;
    for (const d of drops) {
        r -= (d.weight || 1);
        if (r <= 0) return d;
    }
    return drops[drops.length - 1];
}

function resolveDropDisplay(drop) {
    if (drop.kind === 'gems') {
        return {
            icon: '💎',
            label: `+${drop.amount} 💎`,
            rarity: drop.rarity || 'common'
        };
    }
    const item = SHOP_CATALOG.find(x => x.id === drop.itemId);
    return {
        icon: item ? item.icon : '🎁',
        label: item ? item.name : 'Скин',
        rarity: drop.rarity || (item && item.rarity) || 'rare'
    };
}

function openShopCase(caseId) {
    if (isCaseSpinning) return;
    const caseObj = SHOP_CASES.find(c => c.id === caseId);
    if (!caseObj) return;

    if (getGems() < caseObj.price) {
        sfxAlarm();
        doVibrate(120);
        spawnFloatText(window.innerWidth / 2, window.innerHeight / 2, '💎 Не хватает кристаллов!', '#ef4444');
        return;
    }

    isCaseSpinning = true;
    sfxClick();

    // Списываем стоимость кейса сразу
    ecoState.gems = getGems() - caseObj.price;
    saveEcoState();
    syncGemsToCloud();

    // Определяем выигрыш
    let chosenDrop = null;
    if (caseObj.guaranteedNewSkin) {
        const unownedDrops = caseObj.drops.filter(d => d.kind === 'skin' && !ecoState.owned.includes(d.itemId));
        if (unownedDrops.length > 0) {
            chosenDrop = rollWeightedDrop(unownedDrops);
        } else {
            chosenDrop = { kind: 'gems', amount: 1200, rarity: 'legendary' };
        }
    } else {
        chosenDrop = rollWeightedDrop(caseObj.drops);
    }

    // Применяем награду заранее, чтобы не потерялась при закрытии окна
    let winTitle = '';
    let winSub = '';
    let winSkinId = null;

    if (chosenDrop.kind === 'gems') {
        ecoState.gems = getGems() + chosenDrop.amount;
        saveEcoState();
        syncGemsToCloud();
        winTitle = `💎 +${chosenDrop.amount} КРИСТАЛЛОВ!`;
        winSub = 'Кристаллы уже зачислены на твой баланс.';
    } else {
        const item = SHOP_CATALOG.find(x => x.id === chosenDrop.itemId);
        const alreadyOwned = ecoState.owned.includes(chosenDrop.itemId);
        if (alreadyOwned) {
            const comp = chosenDrop.rarity === 'legendary' ? 400 : chosenDrop.rarity === 'epic' ? 220 : 100;
            ecoState.gems = getGems() + comp;
            saveEcoState();
            syncGemsToCloud();
            winTitle = `♻️ ДУБЛИКАТ: ${item ? item.name : 'Скин'}`;
            winSub = `Этот скин уже есть — начислена компенсация +${comp} 💎!`;
        } else {
            ecoState.owned.push(chosenDrop.itemId);
            saveEcoState();
            winSkinId = chosenDrop.itemId;
            winTitle = `${item ? item.icon : '🎁'} ${item ? item.name : 'Новый скин'}!`;
            winSub = item ? item.desc : 'Эксклюзивный скин добавлен в коллекцию!';
        }
    }

    // Создаём модальное окно рулетки
    let modal = document.getElementById('case-open-modal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'case-open-modal';
        modal.className = 'modal-overlay';
        modal.innerHTML = `
            <div class="victory-card" style="border-color:#fbbf24; max-width:360px; padding:16px;">
                <div id="case-modal-header" class="victory-title" style="color:#fbbf24; font-size:1.15rem;">ОТКРЫТИЕ КЕЙСА...</div>
                <div class="roulette-viewport">
                    <div class="roulette-pointer"></div>
                    <div id="case-roulette-track" class="roulette-track"></div>
                </div>
                <div id="case-win-box" style="display:none; width:100%; margin-top:4px;">
                    <div id="case-win-title" style="font-size:1.05rem; font-weight:900; color:#4ade80; margin-bottom:4px;"></div>
                    <div id="case-win-sub" style="font-size:0.78rem; color:#cbd5e1; margin-bottom:10px;"></div>
                    <div style="display:flex; flex-direction:column; gap:6px; width:100%;">
                        <button id="case-equip-now-btn" class="btn btn-green" style="display:none; width:100%;">✨ НАДЕТЬ СРАЗУ</button>
                        <button class="btn btn-sm" style="width:100%;" onclick="closeCaseOpenModal()">ОТЛИЧНО</button>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
    }

    const headerEl = document.getElementById('case-modal-header');
    const trackEl = document.getElementById('case-roulette-track');
    const winBox = document.getElementById('case-win-box');
    const equipBtn = document.getElementById('case-equip-now-btn');

    headerEl.innerText = `${caseObj.icon} ${caseObj.name.toUpperCase()}`;
    winBox.style.display = 'none';
    equipBtn.style.display = 'none';

    // Генерируем 34 слота, выигрыш ставим на индекс 28
    const totalSlots = 34;
    const winIdx = 28;
    const slotsHtml = [];
    for (let i = 0; i < totalSlots; i++) {
        const dropObj = i === winIdx ? chosenDrop : rollWeightedDrop(caseObj.drops);
        const disp = resolveDropDisplay(dropObj);
        slotsHtml.push(`
            <div class="roulette-slot rar-${disp.rarity}">
                <div style="font-size:1.6rem; line-height:1;">${disp.icon}</div>
                <div style="font-size:0.62rem; font-weight:800; color:#f8fafc; text-align:center; line-height:1.1; overflow:hidden; max-height:22px;">${disp.label}</div>
            </div>
        `);
    }

    trackEl.style.transition = 'none';
    trackEl.style.transform = 'translateX(0px)';
    trackEl.innerHTML = slotsHtml.join('');
    modal.classList.add('active');

    // Тики во время прокрутки
    [120, 260, 420, 600, 820, 1080, 1380, 1720, 2100, 2550].forEach(ms => {
        setTimeout(() => { if (isCaseSpinning) sfxClick(); }, ms);
    });

    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            const viewportWidth = trackEl.parentElement.clientWidth || 320;
            const slotStep = 84; // 76px + 8px gap
            const jitter = Math.floor(Math.random() * 24) - 12;
            const targetOffset = (winIdx * slotStep + 38 + 8) - (viewportWidth / 2) + jitter;
            trackEl.style.transition = 'transform 3.1s cubic-bezier(0.12, 0.86, 0.22, 1)';
            trackEl.style.transform = `translateX(-${Math.max(0, targetOffset)}px)`;
        });
    });

    setTimeout(() => {
        isCaseSpinning = false;
        sfxVictory();
        doVibrate([50, 30, 90]);
        spawnConfettiCannon(true);
        spawnConfettiCannon(false);

        document.getElementById('case-win-title').innerText = winTitle;
        document.getElementById('case-win-sub').innerText = winSub;
        winBox.style.display = 'block';

        if (winSkinId) {
            equipBtn.style.display = 'block';
            equipBtn.onclick = () => {
                buyOrEquipShopItem(winSkinId);
                closeCaseOpenModal();
            };
        }
        renderShopItems();
    }, 3250);
}

function closeCaseOpenModal() {
    if (isCaseSpinning) return;
    sfxClick();
    const modal = document.getElementById('case-open-modal');
    if (modal) modal.classList.remove('active');
}

function renderShopItems() {
    const listEl = document.getElementById('shop-list');
    if (!listEl) return;
    listEl.innerHTML = '';

    if (currentShopTab === 'cases') {
        renderCasesSection(listEl);
        return;
    }

    const vip = typeof isVipUser === 'function' && isVipUser();

    if (currentShopTab === 'topup' && TOPUP_ENABLED) {
        const vipPlansHtml = VIP_PLANS.map(p => `
            <div style="display:flex; align-items:center; justify-content:space-between; background:rgba(251,191,36,0.12); border:1px solid rgba(251,191,36,0.45); border-radius:10px; padding:8px 10px; margin-bottom:6px;">
                <div style="text-align:left;">
                    <div style="font-size:0.84rem; font-weight:800; color:#fff;">${p.icon} ${p.title}</div>
                    <div style="font-size:0.7rem; color:#fde68a;">${p.badge} • ×2 гемы, темы, музыка, корона</div>
                </div>
                <button class="shop-buy-btn" style="background:linear-gradient(135deg,#fbbf24,#f59e0b); color:#0f172a;" onclick="sfxClick(); openRubPaymentModal({ type: 'vip', title: '${p.title}', rub: ${p.priceRub}, days: ${p.days} });">
                    ${p.priceRub} ₽
                </button>
            </div>
        `).join('');

        listEl.innerHTML = `
            <div class="rate-card" style="border-color:#fbbf24; margin-bottom:10px;">
                <div class="rate-banner" style="color:#fbbf24;">👑 VIP-СТАТУС ${vip ? `(${getVipStatusText()})` : ''}</div>
                ${vipPlansHtml}
            </div>
            <div class="rate-card">
                <div class="rate-banner">💱 ПОКУПКА ГЕМОВ: 1 ₽ = ${GEM_RATE_RUB} 💎</div>
                <div style="font-size:0.78rem; color:#cbd5e1; text-align:center;">Введи сумму в рублях (мин. 10 ₽):</div>
                <div class="rate-calc-row">
                    <input type="number" id="rate-rub-input" class="rate-input" value="100" min="10" oninput="updateRateCalc()">
                    <span style="font-weight:900; color:#94a3b8;">₽</span>
                    <div id="rate-gems-output" class="rate-result">= ${100 * GEM_RATE_RUB} 💎</div>
                </div>
                <div class="rate-presets">
                    <button class="rate-preset-btn" onclick="setRatePreset(50)">50 ₽</button>
                    <button class="rate-preset-btn" onclick="setRatePreset(100)">100 ₽</button>
                    <button class="rate-preset-btn" onclick="setRatePreset(250)">250 ₽</button>
                    <button class="rate-preset-btn" onclick="setRatePreset(500)">500 ₽</button>
                </div>
                <button class="btn btn-green" style="width:100%;" onclick="startCustomGemRubOrder()">💳 КУПИТЬ ГЕМЫ НА КАРТУ</button>
            </div>
        `;
        return;
    }

    const minVipPrice = (typeof VIP_PLANS !== 'undefined' && VIP_PLANS.length) ? VIP_PLANS[0].priceRub : 69;
    const vipBanner = document.createElement('div');
    vipBanner.className = 'shop-card' + (vip ? ' equipped' : '');
    vipBanner.style.borderColor = '#fbbf24';
    vipBanner.style.background = 'linear-gradient(135deg, rgba(251,191,36,0.16), rgba(15,23,42,0.92))';
    vipBanner.innerHTML = `
        <div class="shop-item-left">
            <div class="shop-item-icon">👑</div>
            <div style="min-width:0;">
                <div class="shop-item-title" style="color:#fbbf24;">${vip ? getVipStatusText() : 'VIP-СТАТУС GAME HUB'}</div>
                <div class="shop-item-desc">${vip ? '×2 гемы, все темы, своя музыка и статус в топе активны!' : '7 дней (69₽) • 30 дней (249₽) • Навсегда (499₽)'}</div>
            </div>
        </div>
        <button class="shop-buy-btn ${vip ? 'is-equipped' : ''}" onclick="sfxClick(); showVipRequiredModal('VIP-статус');">${vip ? '✅ Активен' : `от ${minVipPrice} ₽`}</button>
    `;
    listEl.appendChild(vipBanner);

    const items = SHOP_CATALOG.filter(x => x.cat === currentShopTab);
    const gems = getGems();

    items.forEach(item => {
        const isOwned = ecoState.owned.includes(item.id);
        const isEquippable = [
            'mines_theme', 'mines_flag', 'tetris_skin', 'mj_theme',
            'chess_board', 'chess_fx', 'chess_acc',
            'badge', 'lb_glow'
        ].includes(item.type);
        const isEquipped = isEquippable && ecoState.equipped[item.type] === item.id;

        const card = document.createElement('div');
        card.className = 'shop-card' + (isEquipped ? ' equipped' : isOwned ? ' owned' : '');
        if (item.caseOnly && !isOwned) {
            card.style.borderColor = 'rgba(251, 191, 36, 0.45)';
        }

        let btnText = `💎 ${item.price}`;
        let btnClass = 'shop-buy-btn';

        if (item.type === 'consumable') {
            if (gems < item.price) btnClass += ' cant-afford';
            if (item.id === 'boost_zx2' && getZLabBoostRemaining() > 0) {
                const minsLeft = Math.ceil(getZLabBoostRemaining() / 60000);
                btnText = `⚡ +15м (${minsLeft}м)`;
            }
        } else if (isEquipped) {
            btnText = '✅ Надето';
            btnClass += ' is-equipped';
        } else if (isOwned) {
            btnText = item.type === 'permanent' ? '✅ Куплено' : 'Надеть';
            btnClass += ' can-equip';
        } else if (item.caseOnly) {
            btnText = '🎁 В кейс';
            btnClass += ' can-equip';
        } else if (gems < item.price) {
            btnClass += ' cant-afford';
        }

        const actionAttr = (!isOwned && item.caseOnly)
            ? `switchShopTab('cases')`
            : `buyOrEquipShopItem('${item.id}')`;

        card.innerHTML = `
            <div class="shop-item-left">
                <div class="shop-item-icon">${item.icon}</div>
                <div style="min-width:0;">
                    <div class="shop-item-title">${item.name}</div>
                    <div class="shop-item-desc">${item.desc}</div>
                </div>
            </div>
            <button class="${btnClass}" onclick="${actionAttr}">${btnText}</button>
        `;
        listEl.appendChild(card);
    });
}

function buyOrEquipShopItem(id) {
    const item = SHOP_CATALOG.find(x => x.id === id);
    if (!item) return;

    const isOwned = ecoState.owned.includes(item.id);
    if (!isOwned && item.caseOnly) {
        switchShopTab('cases');
        return;
    }

    const isEquippable = [
        'mines_theme', 'mines_flag', 'tetris_skin', 'mj_theme',
        'chess_board', 'chess_fx', 'chess_acc',
        'badge', 'lb_glow'
    ].includes(item.type);

    if (isOwned && item.type !== 'consumable') {
        if (isEquippable) {
            ecoState.equipped[item.type] = item.id;
            saveEcoState();
            sfxPop();
            doVibrate(20);
            renderShopItems();
            if ((item.type === 'badge' || item.type === 'lb_glow') && typeof syncExistingRecords === 'function') {
                syncExistingRecords();
            }
        }
        return;
    }

    if (getGems() < item.price) {
        sfxAlarm();
        doVibrate(120);
        spawnFloatText(window.innerWidth / 2, window.innerHeight / 2, '💎 Не хватает кристаллов!', '#ef4444');
        return;
    }

    ecoState.gems = getGems() - item.price;

    if (item.type === 'consumable') {
        if (item.id === 'boost_zx2') {
            const base = Math.max(Date.now(), ecoState.zBoostUntil || 0);
            ecoState.zBoostUntil = base + 15 * 60 * 1000;
        }
    } else {
        ecoState.owned.push(item.id);
        if (isEquippable) {
            ecoState.equipped[item.type] = item.id;
        }
    }

    saveEcoState();
    syncGemsToCloud();
    if ((item.type === 'badge' || item.type === 'lb_glow') && typeof syncExistingRecords === 'function') {
        syncExistingRecords();
    }

    sfxVictory();
    doVibrate([40, 30, 80]);
    spawnBurst(window.innerWidth / 2, window.innerHeight / 2, 30, ['#e879f9', '#fbbf24', '#4ade80']);
    renderShopItems();
}

async function manualSyncGems() {
    if (isUserBanned || isManualGemSyncing) return;
    isManualGemSyncing = true;
    sfxClick();
    doVibrate(20);
    spawnFloatText(window.innerWidth / 2, 105, '⏳ Проверяем баланс и VIP...', '#38bdf8');
    await syncGemsToCloud(true);
    isManualGemSyncing = false;
}

async function syncGemsToCloud(isManual = false) {
    if (!cloudSyncReady && !isManual) return;
    const baseUrl = FIREBASE_URL.replace(/\/+$/, '');
    if (!baseUrl.startsWith('http')) return;
    try {
        const res = await fetchWithTimeout(`${baseUrl}/players/${myPlayerId}.json?t=${Date.now()}`, { cache: 'no-store' }, 8000);
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const existing = (await res.json()) || {};
        const cloudIssued = Number(existing.issuedGems) || 0;
        const cloudGems = Number(existing.gems) || 0;

        if (getGems() === 0 && getLocalSaveTimestamp() === 0 && cloudGems > 0) {
            ecoState.gems = cloudGems;
            ecoState.claimedIssuedGems = cloudIssued;
            saveEcoState();
        }

        if (existing.vipUntil !== undefined && Number(existing.vipUntil) !== vipUntilTs) {
            const wasVip = isVipUser();
            setVipUntil(Number(existing.vipUntil) || 0, false);
            if (!wasVip && isVipUser()) {
                sfxVictory();
                doVibrate([50, 30, 90]);
                spawnFloatText(window.innerWidth / 2, 145, '👑 VIP-СТАТУС АКТИВИРОВАН!', '#fbbf24');
            }
            if (typeof syncExistingRecords === 'function') syncExistingRecords();
        }

        if (cloudIssued !== (ecoState.claimedIssuedGems || 0)) {
            const diff = cloudIssued - (ecoState.claimedIssuedGems || 0);
            ecoState.gems = Math.max(0, getGems() + diff);
            ecoState.claimedIssuedGems = cloudIssued;
            saveEcoState();
            if (diff > 0) {
                sfxVictory();
                doVibrate([40, 30, 80]);
                spawnFloatText(window.innerWidth / 2, 120, `💎 Зачислено +${diff} 💎!`, '#4ade80');
            } else if (isManual) {
                spawnFloatText(window.innerWidth / 2, 120, '✅ Баланс обновлён', '#4ade80');
            }
        } else if (isManual) {
            sfxPop();
            spawnFloatText(window.innerWidth / 2, 120, '✅ Баланс и статус обновлены', '#4ade80');
        }

        cloudSyncReady = true;

        await fetchWithTimeout(`${baseUrl}/players/${myPlayerId}.json`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                name: tgUser.name,
                tag: tgUser.username,
                gems: getGems(),
                issuedGems: cloudIssued,
                vipUntil: vipUntilTs,
                isVip: isVipUser(),
                badge: getEquippedBadgeText(),
                lbStyle: getEquippedLbStyle(),
                lastSeen: Date.now()
            })
        }, 8000);
    } catch {
        if (isManual) {
            sfxAlarm();
            doVibrate(140);
            spawnFloatText(window.innerWidth / 2, 120, '⚠️ Нет связи с базой (включи VPN)', '#ef4444');
        }
    }
}

function setupVictoryObservers() {
    const minesOverlay = document.getElementById('mines-result-overlay');
    if (minesOverlay) {
        new MutationObserver(() => {
            if (minesOverlay.classList.contains('active')) {
                const titleEl = document.getElementById('mines-res-title');
                const badgeEl = document.getElementById('mines-res-badge');
                if (titleEl && titleEl.innerText.includes('ПОБЕДА')) {
                    const diff = document.getElementById('mines-difficulty')?.value || '8-10';
                    const baseReward = diff === '12-25' ? 35 : diff === '10-16' ? 20 : 10;
                    const vip = typeof isVipUser === 'function' && isVipUser();
                    const shownReward = vip ? baseReward * VIP_GEM_MULT : baseReward;
                    addGems(baseReward);
                    if (badgeEl && !badgeEl.innerText.includes('💎')) {
                        badgeEl.innerText += ` • +${shownReward} 💎${vip ? ' 👑' : ''}`;
                    }
                }
            }
        }).observe(minesOverlay, { attributes: true, attributeFilter: ['class'] });
    }

    const mjOverlay = document.getElementById('mj-victory-overlay');
    if (mjOverlay) {
        new MutationObserver(() => {
            if (mjOverlay.classList.contains('active')) {
                const auraEl = document.getElementById('victory-aura');
                const vip = typeof isVipUser === 'function' && isVipUser();
                const shownReward = vip ? 15 * VIP_GEM_MULT : 15;
                addGems(15);
                if (auraEl && !auraEl.innerText.includes('💎')) {
                    auraEl.innerText += ` • +${shownReward} 💎${vip ? ' 👑' : ''}`;
                }
            }
        }).observe(mjOverlay, { attributes: true, attributeFilter: ['class'] });
    }
}

applyMahjongTheme();
applyMinesTheme();
initTgProfile();
initHomeScreenShortcut();
setupVictoryObservers();
