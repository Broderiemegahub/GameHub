// ==================== АВТОМАТИЧЕСКАЯ ЛОКАЛИЗАЦИЯ (RU / EN) ====================
let currentAppLang = detectInitialLanguage();
let i18nObserver = null;

function detectInitialLanguage() {
    try {
        const saved = localStorage.getItem('gameHubLang');
        if (saved === 'ru' || saved === 'en') return saved;
    } catch {}

    const tgLang = (window.Telegram && window.Telegram.WebApp && window.Telegram.WebApp.initDataUnsafe && window.Telegram.WebApp.initDataUnsafe.user)
        ? String(window.Telegram.WebApp.initDataUnsafe.user.language_code || '').toLowerCase()
        : '';
    const navLang = String(navigator.language || '').toLowerCase();
    const code = tgLang || navLang;

    if (!code) return 'ru';
    return code.startsWith('ru') ? 'ru' : 'en';
}

function getAppLang() {
    return currentAppLang;
}

function t(ruText, enText) {
    return currentAppLang === 'en' ? enText : ruText;
}

function setAppLanguage(lang) {
    if (lang !== 'ru' && lang !== 'en') return;
    currentAppLang = lang;
    try { localStorage.setItem('gameHubLang', lang); } catch {}
    if (typeof sfxClick === 'function') sfxClick();
    updateLangSwitchUI();

    if (lang === 'ru') {
        location.reload();
        return;
    }
    applyTranslationsToTree(document.body);
}

// Словарь точных фраз интерфейса
const EXACT_RU_TO_EN = {
    'Игрок': 'Player',
    'САПЁР': 'MINESWEEPER',
    'САПЕР': 'MINESWEEPER',
    'На время': 'Time Attack',
    'ТЕТРИС': 'TETRIS',
    'Классика': 'Classic',
    'МАДЖОНГ': 'MAHJONG',
    '15 уровней': '15 Levels',
    'ЗОМБИ-ЛАБА': 'ZOMBIE LAB',
    'Кликер': 'Clicker',
    'Реакция 30с': '30s Reflex',
    'ШАХМАТЫ': 'CHESS',
    'Бот и ELO': 'Bot & ELO',
    'Игры': 'Games',
    'Задания': 'Quests',
    'Дуэли': 'Duels',
    'Магазин': 'Shop',
    'Лидеры': 'Leaders',
    '⬅ Игры': '⬅ Games',
    '⬅ Меню': '⬅ Menu',
    '⬅ Уровни': '⬅ Levels',
    '📋 ЗАДАНИЯ': '📋 QUESTS',
    '⚔️ ДУЭЛИ': '⚔️ DUELS',
    '📥 Вызовы': '📥 Challenges',
    '🎯 Вызвать': '🎯 Challenge',
    '📜 История': '📜 History',
    '🛒 МАГАЗИН': '🛒 SHOP',
    '💣 Сапёр': '💣 Mines',
    '🧱 Тетрис': '🧱 Tetris',
    '🀄 Фишки': '🀄 Tiles',
    '♟️ Шахматы': '♟️ Chess',
    '👑 Топ': '👑 Rank',
    '🧪 Бусты': '🧪 Boosts',
    '🔒 Курс': '🔒 Rates',
    '💎 Курс': '💎 Rates',
    '🏆 ЛИДЕРЫ': '🏆 LEADERS',
    '🎁 Призы': '🎁 Prizes',
    '🧪 Лаба': '🧪 Lab',
    '🎯 Аим': '🎯 Aim',
    '📤 ПОДЕЛИТЬСЯ В ЧАТЕ': '📤 SHARE IN CHAT',
    '⚙️ НАСТРОЙКИ': '⚙️ SETTINGS',
    '🎨 Стиль': '🎨 Style',
    '🎵 Музыка': '🎵 Music',
    '🎮 Игры': '🎮 Games',
    'Стиль интерфейса': 'Interface Style',
    '🔥 Неон СДВГ': '🔥 Neon ADHD',
    '🤍 Минимализм': '🤍 Minimalism',
    'Быстрые темы': 'Quick Themes',
    'Свои цвета': 'Custom Colors',
    'Цвет фона:': 'Background color:',
    'Цвет неона (акцент):': 'Neon accent color:',
    'Живой фон лобби': 'Live Lobby Background',
    'Неоновые шары (СДВГ-вайб)': 'Neon Orbs (ADHD Vibe)',
    'Гиперпространство (Звезды)': 'Hyperspace (Stars)',
    'Ретро-сетка': 'Retro Grid',
    'Выключен': 'Off',
    'Уровень СДВГ-эффектов': 'ADHD Effects Level',
    '🔥 МАКСИМУМ (частицы + тряска)': '🔥 MAXIMUM (particles + shake)',
    '✨ Средний (только частицы)': '✨ Medium (particles only)',
    '😴 Спокойный (выкл)': '😴 Calm (off)',
    'Громкость': 'Volume',
    '🔊 Эффекты (SFX)': '🔊 Sound FX (SFX)',
    'Новичок (8x8, 10 мин)': 'Beginner (8x8, 10 mines)',
    'Любитель (10x10, 16 мин)': 'Amateur (10x10, 16 mines)',
    'Профи (12x12, 25 мин)': 'Pro (12x12, 25 mines)',
    'Медленно': 'Slow',
    'Нормально': 'Normal',
    'Быстро': 'Fast',
    'Вибрация': 'Vibration',
    'ГОТОВО': 'DONE',
    '🧪 ЗОМБИ-ЛАБА': '🧪 ZOMBIE LAB',
    'ТАПАЙ!': 'TAP!',
    'Удерживай клетку, чтобы поставить метку': 'Hold a cell to place a flag',
    'ДАЛЕЕ': 'NEXT',
    '🀄 МАДЖОНГ': '🀄 MAHJONG',
    'ПРОГРЕСС': 'PROGRESS',
    '💡 Подсказка': '💡 Hint',
    '🔀 Перемешать': '🔀 Shuffle',
    '↩ Отменить': '↩ Undo',
    '🏳️ Сдаться': '🏳️ Resign',
    '⚪ Ход белых': "⚪ White's turn",
    '🔴 Ход чёрных': "🔴 Black's turn",
    '🤖 Ход бота': "🤖 Bot's turn",
    '🤖 Бот обдумывает ход...': '🤖 Bot is thinking...',
    '🏁 Партия окончена': '🏁 Game Over',
    '⚔️ Онлайн': '⚔️ Online',
    'ПРЕВРАЩЕНИЕ ПЕШКИ': 'PAWN PROMOTION',
    'ПОБЕДА!': 'VICTORY!',
    'ПОРАЖЕНИЕ': 'DEFEAT',
    'ИГРА ОКОНЧЕНА!': 'GAME OVER!',
    'УРОВЕНЬ ПРОЙДЕН!': 'LEVEL CLEARED!',
    'РАУНД ЗАВЕРШЁН!': 'ROUND COMPLETE!',
    'ДУЭЛЬ ЗАВЕРШЕНА': 'DUEL FINISHED',
    'Все мины обезврежены!': 'All mines cleared!',
    '🔄 ИГРАТЬ СНОВА': '🔄 PLAY AGAIN',
    '🔄 СЫГРАТЬ ЕЩЁ': '🔄 PLAY AGAIN',
    '🔄 ДАЛЕЕ': '🔄 NEXT',
    '🏠 В ГЛАВНОЕ МЕНЮ': '🏠 MAIN MENU',
    '⚔️ К СПИСКУ ДУЭЛЕЙ': '⚔️ BACK TO DUELS',
    '⚡ СЛЕДУЮЩИЙ УРОВЕНЬ': '⚡ NEXT LEVEL',
    '📋 К СПИСКУ УРОВНЕЙ': '📋 LEVEL LIST',
    '🔥 КРУТО!': '🔥 AWESOME!',
    'ЗАКРЫТЬ': 'CLOSE',
    'ПОНЯТНО': 'GOT IT',
    'ВЫ ЗАБАНЕНЫ': 'YOU ARE BANNED',
    'Доступ к таблице лидеров и играм закрыт администратором.': 'Access to leaderboards and games is restricted by an administrator.',
    '🎯 Обычная • ⚡ Быстрая • ⏱ +1.5с • 💣 Не трогай!': '🎯 Normal • ⚡ Fast • ⏱ +1.5s • 💣 Avoid bombs!',
    '🤖 Новичок (+15💎 / +15 ELO)': '🤖 Beginner (+15💎 / +15 ELO)',
    '🤖 Любитель (+30💎 / +30 ELO)': '🤖 Amateur (+30💎 / +30 ELO)',
    '🤖 Мастер (+50💎 / +50 ELO)': '🤖 Master (+50💎 / +50 ELO)',
    '👥 На двоих': '👥 2 Players',

    // Ежедневные задания
    'Шахматная партия': 'Chess Match',
    'Победи бота в Шахматы 1 раз': 'Beat the Chess bot 1 time',
    'Чистое поле': 'Clear Field',
    'Выиграй в Сапёра 1 раз': 'Win Minesweeper 1 time',
    'Мастер блоков': 'Block Master',
    'Набери 800 очков в Тетрисе': 'Score 800 points in Tetris',
    'Снайпер': 'Sharpshooter',
    'Набери 1000 очков в Cyber Aim': 'Score 1000 points in Cyber Aim',
    'Мастер плиток': 'Tile Master',
    'Пройди 1 уровень в Маджонге': 'Complete 1 Mahjong level',
    'Безумный учёный': 'Mad Scientist',
    'Сделай 150 тапов в Зомби-Лабе': 'Tap 150 times in Zombie Lab',
    'Активный игрок': 'Active Player',
    'Заверши 3 раунда в любых играх': 'Finish 3 rounds in any game',
    'VIP: Гроссмейстер': 'VIP: Grandmaster',
    'Обыграй бота в Шахматы 2 раза': 'Beat the Chess bot 2 times',
    'VIP: Легенда Тетриса': 'VIP: Tetris Legend',
    'Набери 2000 очков в Тетрисе': 'Score 2000 points in Tetris',
    'VIP: Кибер-реакция': 'VIP: Cyber Reflex',
    'Набери 2000 очков в Cyber Aim': 'Score 2000 points in Cyber Aim',
    'VIP: Марафон хаба': 'VIP: Hub Marathon',
    'Заверши 5 раундов в любых играх': 'Finish 5 rounds in any game',
    '✅ Получено': '✅ Claimed',
    '👑 Открыть VIP': '👑 Unlock VIP',
    'Доступно только с VIP-статусом': 'Available for VIP members only',

    // Профиль, статистика и сезоны
    '⏳ Загружаем карточку игрока...': '⏳ Loading player card...',
    '⏳ Загружаем статистику...': '⏳ Loading stats...',
    '⏳ Загружаем топ сезона...': '⏳ Loading season leaderboard...',
    '⏳ Загружаем топ игроков...': '⏳ Loading leaderboard...',
    'Личные рекорды': 'Personal Records',
    '⚔️ Побед': '⚔️ Wins',
    '📈 Винрейт': '📈 Winrate',
    '💣 Сапёр (лучшее время)': '💣 Minesweeper (best time)',
    '🧱 Тетрис': '🧱 Tetris',
    '🧪 Зомби-Лаба': '🧪 Zombie Lab',
    '🎯 Cyber Aim': '🎯 Cyber Aim',
    '⚔️ Дуэлей сыграно': '⚔️ Duels played',
    '📤 ПОДЕЛИТЬСЯ СТАТИСТИКОЙ': '📤 SHARE STATS',
    '⚔️ ВЫЗВАТЬ НА ДУЭЛЬ': '⚔️ CHALLENGE TO DUEL',
    'Новичок (старт 1000)': 'Unranked (starts at 1000)',
    '🥉 Новичок': '🥉 Novice',
    '🥈 Разрядник': '🥈 Contender',
    '🥇 Кандидат в мастера': '🥇 Candidate Master',
    '💎 Мастер': '💎 Master',
    '👑 Гроссмейстер': '👑 Grandmaster',
    'Ты ещё не в топе сезона': 'Not ranked yet this season',
    'Ты ещё не в топе': 'Not ranked yet',
    'Сыграй катку!': 'Play a match!',
    'Обыграй бота в Шахматы!': 'Beat the Chess bot!',
    'В этом сезоне пока пусто — стань первым и забери 300 💎!': 'No scores this season yet — be #1 and win 300 💎!',
    'Пока пусто — стань первым в этом режиме!': 'No scores yet — be the first in this mode!',
    'ИТОГИ СЕЗОНА!': 'SEASON RESULTS!',
    'Поздравляем! Ты вошёл в Топ-3 недели:': 'Congrats! You reached Weekly Top-3:',
    '🎁 ЗАБРАТЬ НАГРАДУ': '🎁 CLAIM REWARD',
    'Призы в каждом из 5 режимов:': 'Prizes in each of the 5 modes:',
    '🥇 1 место': '🥇 1st Place',
    '🥈 2 место': '🥈 2nd Place',
    '🥉 3 место': '🥉 3rd Place',
    '* Если занять призовые места сразу в нескольких играх, награды суммируются!': '* Placing Top-3 in multiple games stacks your rewards!',
    'Итоги подводятся каждый понедельник в 00:00 (МСК). Таблица обновляется, а призёры получают кристаллы!': 'Seasons reset every Monday at 00:00 (MSK). Leaderboards clear and Top-3 winners earn gems!',
    'VIP-ДОСТУП': 'VIP ACCESS',
    'Преимущества VIP-статуса в Game Hub:': 'VIP Status Perks in Game Hub:',
    '👑 VIP НАВСЕГДА': '👑 VIP FOREVER',
    '✅ Бонус получен': '✅ Claimed'
};

// Шаблоны для динамических строк с числами
const REGEX_RU_TO_EN = [
    [/^ОБНОВЛЕНИЕ v(.+)$/, 'UPDATE v$1'],
    [/^⏳ Обновление через:\s*(.+)$/, '⏳ Resets in: $1'],
    [/^🎁 Забрать \+(\d+)\s*💎$/, '🎁 Claim +$1 💎'],
    [/^Прогресс:\s*(\d+)\s*\/\s*(\d+)$/, 'Progress: $1 / $2'],
    [/^🏆 СЕЗОН #(\d+)$/, '🏆 SEASON #$1'],
    [/^ЕЖЕНЕДЕЛЬНЫЙ СЕЗОН #(\d+)$/, 'WEEKLY SEASON #$1'],
    [/^🏆 ИТОГИ СЕЗОНА #(\d+)$/, '🏆 SEASON #$1 RESULTS'],
    [/^⏳ До конца:\s*(\d+)д\s*(\d+)ч\s*(\d+)м$/, '⏳ Ends in: $1d $2h $3m'],
    [/^🎁 ЗАБРАТЬ \+(\d+)\s*💎$/, '🎁 CLAIM +$1 💎'],
    [/^(.+)\s+\(Вы\)$/, '$1 (You)'],
    [/^Место:\s*#(\d+)(.*)$/, 'Rank: #$1$2'],
    [/^Твоё место:\s*#(\d+)$/, 'Your rank: #$1'],
    [/^Сезон:\s*(.+)$/, 'Season: $1'],
    [/^Рекорд:\s*(.+)$/, 'Record: $1'],
    [/^Рейтинг:\s*(.+)$/, 'Rating: $1'],
    [/^Счёт:\s*(.+)$/, 'Score: $1'],
    [/^🏆 Лучший рекорд:\s*(.+)$/, '🏆 Best score: $1'],
    [/^⏱ Время:\s*(.+)$/, '⏱ Time: $1'],
    [/^Уровень (\d+):\s*(.+)$/, 'Level $1: $2'],
    [/^Уровень (\d+)$/, 'Level $1'],
    [/^Фишек:\s*(\d+)$/, 'Tiles: $1'],
    [/^СЧЕТ:\s*(\d+)$/, 'SCORE: $1'],
    [/^СЧЁТ:\s*(\d+)$/, 'SCORE: $1'],
    [/^ТОЧНОСТЬ:\s*(.+)$/, 'ACCURACY: $1'],
    [/^РЕКОРД:\s*(\d+)$/, 'BEST: $1'],
    [/^Стадия (\d+):\s*(.+)$/, 'Stage $1: $2'],
    [/^👑 VIP до (\d+\.\d+)$/, '👑 VIP until $1'],
    [/^✅ Активен:\s*(.+)$/, '✅ Active: $1'],
    [/^👑 ШАХ И МАТ! ПОБЕДА$/, '👑 CHECKMATE! VICTORY'],
    [/^💀 ТЕБЕ ПОСТАВИЛИ МАТ$/, '💀 CHECKMATED'],
    [/^🤝 НИЧЬЯ \(ПАТ\)$/, '🤝 DRAW (STALEMATE)'],
    [/^⚠️ ШАХ!\s*(.+)$/, '⚠️ CHECK! $1'],
    [/^🟢 Твой ход \((.+)\)$/, '🟢 Your turn ($1)'],
    [/^⏳ Ход соперника\.\.\.$/, "⏳ Opponent's turn..."],
    [/^⚪ Белые$/, '⚪ White'],
    [/^🔴 Чёрные$/, '🔴 Black'],
    [/^Раздел «(.+)» открыт только для VIP$/, '«$1» is available for VIP members only']
];

function translateTextValue(raw) {
    if (currentAppLang !== 'en' || !raw) return raw;
    const trimmed = raw.trim();
    if (!trimmed) return raw;

    let translated = EXACT_RU_TO_EN[trimmed];
    if (!translated) {
        for (let i = 0; i < REGEX_RU_TO_EN.length; i++) {
            const [rx, rep] = REGEX_RU_TO_EN[i];
            if (rx.test(trimmed)) {
                translated = trimmed.replace(rx, rep);
                break;
            }
        }
    }

    if (!translated || translated === trimmed) return raw;
    return raw.replace(trimmed, translated);
}

function applyTranslationsToTree(root) {
    if (currentAppLang !== 'en' || !root) return;

    if (i18nObserver) i18nObserver.disconnect();

    try {
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
            acceptNode(node) {
                const parent = node.parentElement;
                if (!parent) return NodeFilter.FILTER_REJECT;
                const tag = parent.tagName;
                if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'CODE') {
                    return NodeFilter.FILTER_REJECT;
                }
                return /[А-Яа-яЁё]/.test(node.nodeValue)
                    ? NodeFilter.FILTER_ACCEPT
                    : NodeFilter.FILTER_SKIP;
            }
        });

        const nodes = [];
        let cur;
        while ((cur = walker.nextNode())) nodes.push(cur);

        nodes.forEach(textNode => {
            const next = translateTextValue(textNode.nodeValue);
            if (next !== textNode.nodeValue) {
                textNode.nodeValue = next;
            }
        });

        if (root.querySelectorAll) {
            root.querySelectorAll('[title]').forEach(el => {
                const oldTitle = el.getAttribute('title');
                const newTitle = translateTextValue(oldTitle);
                if (newTitle !== oldTitle) el.setAttribute('title', newTitle);
            });
        }
    } finally {
        startI18nObserver();
    }
}

function startI18nObserver() {
    if (!document.body) return;
    if (!i18nObserver) {
        i18nObserver = new MutationObserver(mutations => {
            if (currentAppLang !== 'en') return;
            for (const m of mutations) {
                if (m.type === 'characterData' && m.target.nodeType === Node.TEXT_NODE) {
                    const parent = m.target.parentElement;
                    if (parent && parent.tagName !== 'SCRIPT' && parent.tagName !== 'STYLE' && parent.tagName !== 'CODE') {
                        const next = translateTextValue(m.target.nodeValue);
                        if (next !== m.target.nodeValue) {
                            i18nObserver.disconnect();
                            m.target.nodeValue = next;
                            startI18nObserver();
                        }
                    }
                } else if (m.type === 'childList') {
                    m.addedNodes.forEach(node => {
                        if (node.nodeType === Node.ELEMENT_NODE) {
                            applyTranslationsToTree(node);
                        } else if (node.nodeType === Node.TEXT_NODE) {
                            const next = translateTextValue(node.nodeValue);
                            if (next !== node.nodeValue) {
                                i18nObserver.disconnect();
                                node.nodeValue = next;
                                startI18nObserver();
                            }
                        }
                    });
                }
            }
        });
    }
    i18nObserver.observe(document.body, {
        childList: true,
        subtree: true,
        characterData: true
    });
}

// Встраиваем переключатель языка (RU / EN) в Настройки -> Стиль
function injectLanguageSwitcherBlock() {
    const paneStyle = document.getElementById('pane-style');
    if (!paneStyle || document.getElementById('lang-switch-block')) return;

    const block = document.createElement('div');
    block.id = 'lang-switch-block';
    block.className = 'setting-block';
    block.innerHTML = `
        <h3>Язык / Language</h3>
        <div class="style-toggle">
            <div id="lang-opt-ru" class="style-opt" onclick="setAppLanguage('ru')">🇷🇺 Русский</div>
            <div id="lang-opt-en" class="style-opt" onclick="setAppLanguage('en')">🇬🇧 English</div>
        </div>
    `;
    paneStyle.insertBefore(block, paneStyle.firstChild);
    updateLangSwitchUI();
}

function updateLangSwitchUI() {
    const ruBtn = document.getElementById('lang-opt-ru');
    const enBtn = document.getElementById('lang-opt-en');
    if (ruBtn) ruBtn.classList.toggle('active', currentAppLang === 'ru');
    if (enBtn) enBtn.classList.toggle('active', currentAppLang === 'en');
}

function initLocalizationSystem() {
    injectLanguageSwitcherBlock();
    document.documentElement.lang = currentAppLang;
    if (currentAppLang === 'en') {
        applyTranslationsToTree(document.body);
    }
    startI18nObserver();
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initLocalizationSystem);
} else {
    initLocalizationSystem();
}
setTimeout(initLocalizationSystem, 350);

