/**
 * Unified Theme Manager & Course Progress Tracker (100% Private, Local-Only)
 * Single drop-in script powering both:
 *  1. Site Theme (Normal / Dark / Reading) via localStorage ('site-theme') — applied immediately to prevent FOUC.
 *  2. Learning Memory & Progress Tracker via localStorage ('course_progress_v1_<courseId>'):
 *     - Zero network requests, zero permissions required, zero external data transmission.
 *     - Index page: Unified square-proportioned, soft-rounded 3-part Control Hub anchored at top-right
 *       (does NOT scroll down over page content):
 *         * Top-Right: Theme switcher (☀️ / 🌙 / 📖)
 *         * Top-Left:  Compact "המשך למידה" (resume from last visited chapter & sub-chapter)
 *         * Bottom:    Animated rising liquid wave (0%-100%) -> opens seamless 7-chapter circular modal
 *     - Chapter pages (1.html - 7.html):
 *         * Soft emerald-green sidebar tint for learned sub-chapters (and soft amber for review-later)
 *         * 3-state status selector (✓ נלמד | 🔖 לחזרה בהמשך | ✕ לא נלמד) between Previous and Next buttons
 *         * Automatic tracking of last visited unit + sub-chapter & deep-link hash support (#tab-...)
 *         * Live cross-tab synchronization via localStorage storage events
 */
(function () {
    'use strict';

    // =========================================================================
    // PART A: THEME MANAGER (Runs immediately on load to prevent FOUC)
    // =========================================================================
    let currentTheme = 'normal';
    try {
        currentTheme = localStorage.getItem('site-theme') || 'normal';
    } catch (e) { }

    function applyTheme() {
        const existing = document.getElementById('dynamic-theme-style');
        if (existing) existing.remove();

        if (currentTheme !== 'normal') {
            const style = document.createElement('style');
            style.id = 'dynamic-theme-style';
            let css = '';

            if (currentTheme === 'dark') {
                // Dark mode via inversion (0.9 makes it dark slate instead of pure black)
                css = `
                    html {
                        filter: invert(0.9) hue-rotate(180deg);
                    }
                    /* Re-invert media and elements that already have balanced dark tones */
                    img, video, iframe, pre, .bg-slate-900, .bg-slate-800, .bg-darker, .bg-dark, .no-invert {
                        filter: invert(1) hue-rotate(180deg);
                    }
                    /* Prevent triple-inversion of nested dark elements/media */
                    :is(aside, pre, .bg-slate-900, .bg-slate-800, .bg-darker, .bg-dark, .no-invert) :is(img, video, iframe, aside, pre, .bg-slate-900, .bg-slate-800, .bg-darker, .bg-dark, .no-invert) {
                        filter: none;
                    }
                `;
            } else if (currentTheme === 'reading') {
                // Reading mode via sepia and slightly reduced brightness
                css = `
                    html {
                        filter: sepia(0.5) brightness(0.95);
                    }
                `;
            }

            style.textContent = css;
            (document.head || document.documentElement).appendChild(style);
        }
        updateThemeIcon();
    }

    function updateThemeIcon() {
        const btn = document.getElementById('theme-toggle-btn');
        if (!btn) return;

        let iconHtml = '';
        if (currentTheme === 'normal') {
            iconHtml = '☀️';
        } else if (currentTheme === 'dark') {
            iconHtml = '🌙';
        } else {
            iconHtml = '📖';
        }
        btn.innerHTML = iconHtml;
    }

    window.toggleTheme = function () {
        if (currentTheme === 'normal') {
            currentTheme = 'dark';
        } else if (currentTheme === 'dark') {
            currentTheme = 'reading';
        } else {
            currentTheme = 'normal';
        }
        try {
            localStorage.setItem('site-theme', currentTheme);
        } catch (e) { }
        applyTheme();
    };

    // Apply immediately on script execution to prevent FOUC
    applyTheme();

    // =========================================================================
    // PART B: COURSE PROGRESS TRACKER & LEARNING MEMORY
    // =========================================================================
    const COURSE_CONFIG = {
    "courseId":  "infi1-20474",
    "courseTitle":  "חשבון אינפיניטסימלי 1 (20474)",
    "units":  [
                  {
                      "id":  "1",
                      "shortLabel":  "פרק 1",
                      "title":  "יחידה 1: המספרים הממשיים — מערכת למידה, הוכחות, תרגילים וסימולציות אינטראקטיביות",
                      "file":  "1.html",
                      "color":  "#10b981",
                      "tabs":  [
                                   {
                                       "id":  "tab-11",
                                       "label":  "🧩 1.1 קבוצות, יחסים, פעולות, לוגיקה ואינדוקציה (1.1–1.17)"
                                   },
                                   {
                                       "id":  "tab-12",
                                       "label":  "📏 1.2 מערכות מספרים, √2 , הישר ושברים עשרוניים (1.18–1.23)"
                                   },
                                   {
                                       "id":  "tab-13",
                                       "label":  "⚖️ 1.3 אקסיומות השדה, אלגברה, Σ והבינום (1.24–1.34)"
                                   },
                                   {
                                       "id":  "tab-14",
                                       "label":  "📐 1.4 אקסיומות הסדר, ברנולי, קטעים וערך מוחלט (1.35–1.51)"
                                   },
                                   {
                                       "id":  "tab-15",
                                       "label":  "🏛️ 1.5 השלמות, שורשים, ממוצעים, ארכימדס, צפיפות ודדקינד (1.52–1.66)"
                                   },
                                   {
                                       "id":  "tab-21",
                                       "label":  "🔍 2.1 הוכחות: קבוצות, אינדוקציה, שוקולד ואי-רציונליות √2"
                                   },
                                   {
                                       "id":  "tab-22",
                                       "label":  "🧮 2.2 הוכחות: אקסיומות השדה, צמצום, שברים ונוסחת הבינום"
                                   },
                                   {
                                       "id":  "tab-23",
                                       "label":  "📊 2.3 הוכחות: אקסיומות הסדר, ברנולי, מקסימום ואי-שוויון המשולש"
                                   },
                                   {
                                       "id":  "tab-24",
                                       "label":  "🌟 2.4 הוכחות: השלמות, קיום ⁿ√c , ממוצעים, ארכימדס וצפיפות"
                                   },
                                   {
                                       "id":  "tab-31",
                                       "label":  "✏️ 3.1 תרגילי קבוצות, יחסים, פעולות, לוגיקה ואינדוקציה (1–13)"
                                   },
                                   {
                                       "id":  "tab-32",
                                       "label":  "📐 3.2 תרגילי מערכות מספרים, אי-רציונליות ושברים עשרוניים (14–18)"
                                   },
                                   {
                                       "id":  "tab-33",
                                       "label":  "⚙️ 3.3 תרגילי אקסיומות השדה, סכימה Σ , חזקות והבינום (19–31)"
                                   },
                                   {
                                       "id":  "tab-34",
                                       "label":  "📏 3.4 תרגילי סדר, ברנולי, קטעים, מקסימום, ערך מוחלט ומרחק (32–49)"
                                   },
                                   {
                                       "id":  "tab-35",
                                       "label":  "🔬 3.5 תרגילי השלמות, שורשים, ממוצעים, ארכימדס וצפיפות (50–60)"
                                   },
                                   {
                                       "id":  "tab-36",
                                       "label":  "🏆 3.6 שאלות סיכום (61–67), חתכי דדקינד ומתודולוגיית פתרון"
                                   },
                                   {
                                       "id":  "tab-40",
                                       "label":  "🗺️ 4.0 מפת העל של יחידה 1, טבלאות השוואה ואינדקס (1.1–1.66)"
                                   }
                               ]
                  },
                  {
                      "id":  "2",
                      "shortLabel":  "פרק 2",
                      "title":  "יחידה 2: סדרות וגבולות",
                      "file":  "2.html",
                      "color":  "#059669",
                      "tabs":  [
                                   {
                                       "id":  "tab-p1-1",
                                       "label":  "🐢 1.1 סדרות, הזזות וכמעט לכל $n$ (2.1–2.6)"
                                   },
                                   {
                                       "id":  "tab-p1-2",
                                       "label":  "🎯 1.2 הגדרת הגבול $\\varepsilon$-$N$, יחידות וחסימות (2.7–2.19)"
                                   },
                                   {
                                       "id":  "tab-p1-3",
                                       "label":  "⚙️ 1.3 אריתמטיקה, אפסות והזזות (2.20–2.31)"
                                   },
                                   {
                                       "id":  "tab-p1-4",
                                       "label":  "🥪 1.4 כללי הסדר, הסנדוויץ\u0027 ושורשים (2.32–2.37)"
                                   },
                                   {
                                       "id":  "tab-p1-5",
                                       "label":  "♾️ 1.5 גבולות $\\pm\\infty$, $o/O$, המנה, ממוצעים ושטולץ"
                                   },
                                   {
                                       "id":  "tab-p2-1",
                                       "label":  "📐 2.1 הוכחות שינוי סופי, כמעט לכל $n$ וגבולות יסוד"
                                   },
                                   {
                                       "id":  "tab-p2-2",
                                       "label":  "📐 2.2 הוכחות יחידות הגבול, $(-1)^n$, חסימות ושינוי סופי"
                                   },
                                   {
                                       "id":  "tab-p2-3",
                                       "label":  "📐 2.3 הוכחות אריתמטיקה, אפסה×חסומה, התרחקות מ-0 והזזות"
                                   },
                                   {
                                       "id":  "tab-p2-4",
                                       "label":  "📐 2.4 הוכחות כללי הסדר, ברנולי, הסנדוויץ\u0027 והשורשים"
                                   },
                                   {
                                       "id":  "tab-p2-5",
                                       "label":  "📐 2.5 הוכחות גבולות $\\pm\\infty$, המנה, סזארו ושטולץ"
                                   },
                                   {
                                       "id":  "tab-p3-1",
                                       "label":  "📖 3.1 כל דוגמאות היחידה (דוגמאות 2.1–2.22)"
                                   },
                                   {
                                       "id":  "tab-p3-2",
                                       "label":  "🧩 3.2 תרגילי סדרות, הגדרת הגבול וחסימות (שאלות 1–20)"
                                   },
                                   {
                                       "id":  "tab-p3-3",
                                       "label":  "🧩 3.3 תרגילי אריתמטיקה, הזזות והסנדוויץ\u0027 (שאלות 21–32)"
                                   },
                                   {
                                       "id":  "tab-p3-4",
                                       "label":  "🧩 3.4 תרגילי $\\pm\\infty$, $o/O$, המנה, סזארו ושטולץ (33–66*)"
                                   },
                                   {
                                       "id":  "tab-p3-5",
                                       "label":  "🏆 3.5 תרגילי הרחבה ומבחנים (67–126) + מסע סינתזה"
                                   },
                                   {
                                       "id":  "tab-summary",
                                       "label":  "📜 אינדקס כל 56 המשפטים וההגדרות (2.1–2.55*)"
                                   }
                               ]
                  },
                  {
                      "id":  "3",
                      "shortLabel":  "פרק 3",
                      "title":  "יחידה 3: קבוצות וסדרות חסומות | אתר למידה אינטראקטיבי מעמיק",
                      "file":  "3.html",
                      "color":  "#0d9488",
                      "tabs":  [
                                   {
                                       "id":  "tab-p1-1",
                                       "label":  "📏 1.1 קבוצות חסומות וחסם עליון ($\\sup A$) [3.1–3.11]"
                                   },
                                   {
                                       "id":  "tab-p1-2",
                                       "label":  "🪞 1.2 חסם תחתון ($\\inf A$), שיקוף $-A$ ושלמות [3.12–3.15]"
                                   },
                                   {
                                       "id":  "tab-p1-3",
                                       "label":  "📈 1.3 סדרות מונוטוניות, יחס הזהב $\\varphi$ והמספר $e$ [3.16–3.20]"
                                   },
                                   {
                                       "id":  "tab-p1-4",
                                       "label":  "🪆 1.4 ייצוג עשרוני, הלמה של קנטור ושורשים [3.21–3.24]"
                                   },
                                   {
                                       "id":  "tab-p1-5",
                                       "label":  "🧬 1.5 תת-סדרות, גבולות חלקיים ותת-סדרות מכסות [3.25–3.31]"
                                   },
                                   {
                                       "id":  "tab-p1-6",
                                       "label":  "🏛️ 1.6 משפט בולצאנו-ויירשטראס וקריטריון קושי [3.32–3.37]"
                                   },
                                   {
                                       "id":  "tab-p1-7",
                                       "label":  "🏔️ 1.7 גבול עליון ($\\limsup$) וגבול תחתון ($\\liminf$) [3.38–3.43]"
                                   },
                                   {
                                       "id":  "tab-p2-1",
                                       "label":  "📐 2.1 הוכחות ופורמליזם: [3.1–3.11]"
                                   },
                                   {
                                       "id":  "tab-p2-2",
                                       "label":  "📐 2.2 הוכחות ופורמליזם: [3.12–3.15]"
                                   },
                                   {
                                       "id":  "tab-p2-3",
                                       "label":  "📐 2.3 הוכחות ופורמליזם: [3.16–3.20]"
                                   },
                                   {
                                       "id":  "tab-p2-4",
                                       "label":  "📐 2.4 הוכחות ופורמליזם: [3.21–3.24]"
                                   },
                                   {
                                       "id":  "tab-p2-5",
                                       "label":  "📐 2.5 הוכחות ופורמליזם: [3.25–3.31]"
                                   },
                                   {
                                       "id":  "tab-p2-6",
                                       "label":  "📐 2.6 הוכחות ופורמליזם: [3.32–3.37]"
                                   },
                                   {
                                       "id":  "tab-p2-7",
                                       "label":  "📐 2.7 הוכחות ופורמליזם: [3.38–3.43]"
                                   },
                                   {
                                       "id":  "tab-p3-1",
                                       "label":  "🧩 3.1 תרגילים ודוגמאות (תרגילים 1–10 והרחבות)"
                                   },
                                   {
                                       "id":  "tab-p3-2",
                                       "label":  "🧩 3.2 תרגילים ודוגמאות (תרגילים 11–15)"
                                   },
                                   {
                                       "id":  "tab-p3-3",
                                       "label":  "🧩 3.3 תרגילים ודוגמאות (תרגילים 16–22 ודוגמאות)"
                                   },
                                   {
                                       "id":  "tab-p3-4",
                                       "label":  "🧩 3.4 תרגילים ודוגמאות (תרגילים 23–30 ודוגמאות)"
                                   },
                                   {
                                       "id":  "tab-p3-5",
                                       "label":  "🧩 3.5 תרגילים ודוגמאות (תרגילים 31–46 ודוגמאות)"
                                   },
                                   {
                                       "id":  "tab-p3-6",
                                       "label":  "🧩 3.6 תרגילים ודוגמאות (תרגילים 47–52 והרחבות)"
                                   },
                                   {
                                       "id":  "tab-p3-7",
                                       "label":  "🧩 3.7 תרגילים ודוגמאות (תרגילים 53*–76* וסינתזה)"
                                   },
                                   {
                                       "id":  "tab-summary",
                                       "label":  "📖 אינדקס מלא (3.1–3.43) וסיכום היחידה"
                                   }
                               ]
                  },
                  {
                      "id":  "4",
                      "shortLabel":  "פרק 4",
                      "title":  "יחידה 4: גבולות של פונקציות | אתר העזר המלא והמעבדה התלת-ממדית",
                      "file":  "4.html",
                      "color":  "#0891b2",
                      "tabs":  [
                                   {
                                       "id":  "tab-part1-1",
                                       "label":  "📐 1.1 פונקציות, חח״ע, על, מונוטוניות וחסימות (4.1–4.8)"
                                   },
                                   {
                                       "id":  "tab-part1-2",
                                       "label":  "🔄 1.2 הרכבה, הפוכה, טריגו\u0027, ליניאריות ופולינומים (4.9–4.25)"
                                   },
                                   {
                                       "id":  "tab-part1-3",
                                       "label":  "🎯 1.3 הגדרת הגבול (ε-δ) , היינה, יחידות ומקומיות (4.26–4.34)"
                                   },
                                   {
                                       "id":  "tab-part1-4",
                                       "label":  "🥪 1.4 אריתמטיקה, הרכבה, סנדוויץ\u0027 ו- (sin x)/x (4.35–4.46)"
                                   },
                                   {
                                       "id":  "tab-part1-5",
                                       "label":  "🚀 1.5 גבולות חד-צדדיים, אינסופיים וגבולות ב- ±∞ (4.47–4.60)"
                                   },
                                   {
                                       "id":  "tab-part2-1",
                                       "label":  "📐 2.1 הוכחות פונקציות, הפוכה, ישר ומשפט השורש (4.1–4.25)"
                                   },
                                   {
                                       "id":  "tab-part2-2",
                                       "label":  "📐 2.2 הוכחות שקילות קושי-היינה, יחידות ומקומיות (4.26–4.34)"
                                   },
                                   {
                                       "id":  "tab-part2-3",
                                       "label":  "📐 2.3 הוכחות אריתמטיקה, הרכבה, סנדוויץ\u0027 וטריגו\u0027 (4.35–4.46)"
                                   },
                                   {
                                       "id":  "tab-part2-4",
                                       "label":  "📐 2.4 הוכחות חד-צדדיים, אינסופיים ו-5 סוגי הגבול (4.47–4.60)"
                                   },
                                   {
                                       "id":  "tab-part3-1",
                                       "label":  "🧩 3.1 כל דוגמאות היחידה המלאות (דוגמאות 4.1–4.36)"
                                   },
                                   {
                                       "id":  "tab-part3-2",
                                       "label":  "📘 3.2 תרגילים 1–47: פונקציות, הפוכה, טריגו\u0027 ופולינומים"
                                   },
                                   {
                                       "id":  "tab-part3-3",
                                       "label":  "📗 3.3 תרגילים 48–96: קושי, היינה, סנדוויץ\u0027, חד-צדדיים ו- ∞"
                                   },
                                   {
                                       "id":  "tab-part3-4",
                                       "label":  "🧭 3.4 הרחבות עומק (97–118) ומסע אינטגרטיבי (תחנות 1–25)"
                                   }
                               ]
                  },
                  {
                      "id":  "5",
                      "shortLabel":  "פרק 5",
                      "title":  "יחידה 5: פונקציות רציפות",
                      "file":  "5.html",
                      "color":  "#0284c7",
                      "tabs":  [
                                   {
                                       "id":  "tab-p1-1",
                                       "label":  "🎯 1.1 רציפות בנקודה, קושי, היינה ודיריכלה (5.1–5.10)"
                                   },
                                   {
                                       "id":  "tab-p1-2",
                                       "label":  "🔗 1.2 אריתמטיקה, הרכבה ואי-רציפות (5.11–5.23)"
                                   },
                                   {
                                       "id":  "tab-p1-3",
                                       "label":  "🌉 1.3 רציפות בקטע, ערך הביניים ונקודת שבת (5.24–5.34)"
                                   },
                                   {
                                       "id":  "tab-p1-4",
                                       "label":  "🏔️ 1.4 משפטי ויירשטראס, מונוטוניות והפוכות (5.35–5.45)"
                                   },
                                   {
                                       "id":  "tab-p1-5",
                                       "label":  "📏 1.5 רציפות במידה שווה ומשפט קנטור (5.46–5.49)"
                                   },
                                   {
                                       "id":  "tab-p2-1",
                                       "label":  "📐 2.1 הוכחות: קושי, היינה, שורש ודיריכלה (5.1–5.10)"
                                   },
                                   {
                                       "id":  "tab-p2-2",
                                       "label":  "📐 2.2 הוכחות: אריתמטיקה, הרכבה וחד-צדדית (5.11–5.23)"
                                   },
                                   {
                                       "id":  "tab-p2-3",
                                       "label":  "📐 2.3 הוכחות: שיטת החצייה, ערך הביניים ושבת (5.24–5.34)"
                                   },
                                   {
                                       "id":  "tab-p2-4",
                                       "label":  "📐 2.4 הוכחות: ויירשטראס, מונוטוניות והפוכה (5.35–5.45)"
                                   },
                                   {
                                       "id":  "tab-p2-5",
                                       "label":  "📐 2.5 הוכחות: רציפות במ\"ש, קנטור ו-5.49 (5.46–5.49)"
                                   },
                                   {
                                       "id":  "tab-p3-1",
                                       "label":  "🧩 3.1 דוגמאות 5.1–5.17 ושאלות 1–18 (רציפות בנקודה)"
                                   },
                                   {
                                       "id":  "tab-p3-2",
                                       "label":  "🧩 3.2 דוגמאות 5.18–5.22 ושאלות 19–33 (ערך הביניים)"
                                   },
                                   {
                                       "id":  "tab-p3-3",
                                       "label":  "🧩 3.3 דוגמאות 5.23–5.24 ושאלות 34–42 (ויירשטראס והפוכות)"
                                   },
                                   {
                                       "id":  "tab-p3-4",
                                       "label":  "🧩 3.4 דוגמאות 5.25–5.26 ושאלות 43–55 (רציפות במידה שווה)"
                                   },
                                   {
                                       "id":  "tab-p3-5",
                                       "label":  "🏆 3.5 שאלות סיכום (56–68) והרחבות לבחינה (69–81)"
                                   },
                                   {
                                       "id":  "tab-catalog",
                                       "label":  "🏛️ אינדקס כל המשפטים, הלמות והמושגים (5.1–5.49)"
                                   }
                               ]
                  },
                  {
                      "id":  "6",
                      "shortLabel":  "פרק 6",
                      "title":  "יחידה 6: פונקציות מעריכיות ולוגריתמיות",
                      "file":  "6.html",
                      "color":  "#14b8a6",
                      "tabs":  [
                                   {
                                       "id":  "tab-1",
                                       "label":  "📐 6.1 מבוא וחוקי החזקות (ח1)–(ח6)"
                                   },
                                   {
                                       "id":  "tab-2",
                                       "label":  "➗ 6.2 חזקות שלמות ורציונליות (6.1–6.3)"
                                   },
                                   {
                                       "id":  "tab-3",
                                       "label":  "🔬 6.3 חזקות ממשיות וסדרות קושי (6.4–6.8)"
                                   },
                                   {
                                       "id":  "tab-4",
                                       "label":  "📈 6.4 מעריכיות, לוגריתמים וגבול חזקה (6.9–6.15)"
                                   },
                                   {
                                       "id":  "tab-5",
                                       "label":  "🚀 6.5 גבולות מהצורה \"$1^\\infty$\" והמספר $e$ (6.16–6.19)"
                                   },
                                   {
                                       "id":  "tab-proof-1",
                                       "label":  "⚖️ הוכחות 6.2: טענה 6.1, הגדרה 6.2 וטענה 6.3"
                                   },
                                   {
                                       "id":  "tab-proof-2",
                                       "label":  "🧮 הוכחות 6.3: טענות 6.4–6.6 ומשפט 6.8"
                                   },
                                   {
                                       "id":  "tab-proof-3",
                                       "label":  "🪞 הוכחות 6.4: משפטים 6.9–6.10, 6.13–6.15"
                                   },
                                   {
                                       "id":  "tab-proof-4",
                                       "label":  "🥪 הוכחות 6.5: טענות 6.16–6.18 ומסקנה 6.19"
                                   },
                                   {
                                       "id":  "tab-ex-1",
                                       "label":  "🔢 דוגמאות 6.1–6.2 ושאלות 1–5 (חוקי חזקות ו-$x^r$)"
                                   },
                                   {
                                       "id":  "tab-ex-2",
                                       "label":  "🪵 דוגמה 6.3, גבולות $f^{g}$ ושאלות 6–9"
                                   },
                                   {
                                       "id":  "tab-ex-3",
                                       "label":  "🎯 דוגמה 6.4 ושאלות 10–12 (גבולות \"$1^\\infty$\")"
                                   },
                                   {
                                       "id":  "tab-ex-4",
                                       "label":  "🌟 שאלות 13–18 (כולל כוכבית 18*)"
                                   },
                                   {
                                       "id":  "tab-ex-5",
                                       "label":  "🏆 תרגילי הרחבה והעמקה 19–28"
                                   },
                                   {
                                       "id":  "tab-summary",
                                       "label":  "📖 סיכום היחידה, מפת קשרים ואינדקס משפטים"
                                   }
                               ]
                  },
                  {
                      "id":  "7",
                      "shortLabel":  "פרק 7",
                      "title":  "יחידה 7: הנגזרת",
                      "file":  "7.html",
                      "color":  "#16a34a",
                      "tabs":  [
                                   {
                                       "id":  "tab-p1-71",
                                       "label":  "🚀 7.1 רקע: מהירות, משיק וצפיפות (7.1–7.6)"
                                   },
                                   {
                                       "id":  "tab-p1-72",
                                       "label":  "🎯 7.2 הגדרת הנגזרת, רציפות וחד-צדדית (7.7–7.13)"
                                   },
                                   {
                                       "id":  "tab-p1-73",
                                       "label":  "🧮 7.3 סכום, הפרש, מכפלה, פולינום ומנה (7.14–7.21)"
                                   },
                                   {
                                       "id":  "tab-p1-74",
                                       "label":  "🔗 7.4 כלל השרשרת, הפוכה ואלמנטריות (7.22–7.33)"
                                   },
                                   {
                                       "id":  "tab-p1-75",
                                       "label":  "📏 7.5 המשיק, קירוב ליניארי והדיפרנציאל (7.34–7.37)"
                                   },
                                   {
                                       "id":  "tab-p2-1",
                                       "label":  "📐 הוכחות 7.2: שקילות (7.8), רציפות (7.10) וחד-צדדית (7.13)"
                                   },
                                   {
                                       "id":  "tab-p2-2",
                                       "label":  "📐 הוכחות 7.3: סכום, מכפלה, פולינום ומנה (7.14–7.21)"
                                   },
                                   {
                                       "id":  "tab-p2-3",
                                       "label":  "📐 הוכחות 7.4א: כלל השרשרת (7.22) וטריגונומטריות (7.23–7.27)"
                                   },
                                   {
                                       "id":  "tab-p2-4",
                                       "label":  "📐 הוכחות 7.4ב–7.5: הפוכה (7.28), $\\ln, e^x, x^r$ וקירוב (7.36)"
                                   },
                                   {
                                       "id":  "tab-p3-1",
                                       "label":  "🧩 תרגילי 7.1: דוגמאות 7.1–7.2 ושאלות 1–10"
                                   },
                                   {
                                       "id":  "tab-p3-2",
                                       "label":  "🧩 תרגילי 7.2: דוגמאות 7.3–7.8 ושאלות 11–22"
                                   },
                                   {
                                       "id":  "tab-p3-3",
                                       "label":  "🧩 תרגילי 7.3: שאלות 23–29 (מכפלה, פולינום ומנה)"
                                   },
                                   {
                                       "id":  "tab-p3-4",
                                       "label":  "🧩 תרגילי 7.4א–ד: דוגמאות 7.9–7.11 ושאלות 30–47"
                                   },
                                   {
                                       "id":  "tab-p3-5",
                                       "label":  "🧩 תרגילי 7.4ה–7.5: דוגמה 7.12 ושאלות 48–61"
                                   },
                                   {
                                       "id":  "tab-p3-6",
                                       "label":  "🏆 שאלות להערכה עצמית 62–65 והרחבות מיוחדות"
                                   },
                                   {
                                       "id":  "tab-summary",
                                       "label":  "📜 אינדקס משפטים (7.1–7.37), טבלאות וסיכום"
                                   }
                               ]
                  },
                  {
                      "id":  "8",
                      "shortLabel":  "פרק 8",
                      "title":  "יחידה 8: תכונות של פונקציות גזירות, משפטי הערך הממוצע וחקירת פונקציות",
                      "file":  "8.html",
                      "color":  "#0ea5e9",
                      "tabs":  [
                                   {
                                       "id":  "tab-p1-1",
                                       "label":  "⛰️ 1.1 קיצון מקומי/מוחלט ומשפט פרמה (8.1–8.4)"
                                   },
                                   {
                                       "id":  "tab-p1-2",
                                       "label":  "📐 1.2 משפט רול, לגראנז\u0027 ופונקציות קבועות (8.5–8.8)"
                                   },
                                   {
                                       "id":  "tab-p1-3",
                                       "label":  "🌊 1.3 משפט קושי, דארבו ואי-רציפות הנגזרת (8.9–8.12)"
                                   },
                                   {
                                       "id":  "tab-p1-4",
                                       "label":  "🏥 1.4 כלל לופיטל וצורות אי-וודאות (8.13–8.16)"
                                   },
                                   {
                                       "id":  "tab-p1-5",
                                       "label":  "📈 1.5 מונוטוניות ומבחני הנגזרת לקיצון (8.17–8.24)"
                                   },
                                   {
                                       "id":  "tab-p1-6",
                                       "label":  "🔍 1.6 קמירות, פיתול, אסימפטוטות ושימושים (8.25–8.32)"
                                   },
                                   {
                                       "id":  "tab-p2-1",
                                       "label":  "🏛️ 2.1 הוכחות קיצון, טענה 8.3 ומשפט פרמה (8.1–8.4)"
                                   },
                                   {
                                       "id":  "tab-p2-2",
                                       "label":  "🏛️ 2.2 הוכחות רול, לגראנז\u0027 ופונקציות קבועות (8.5–8.8)"
                                   },
                                   {
                                       "id":  "tab-p2-3",
                                       "label":  "🏛️ 2.3 שתי הוכחות קושי, דארבו ואי-רציפות (8.9–8.12)"
                                   },
                                   {
                                       "id":  "tab-p2-4",
                                       "label":  "🏛️ 2.4 הוכחות ארבעת משפטי לופיטל (8.13–8.16)"
                                   },
                                   {
                                       "id":  "tab-p2-5",
                                       "label":  "🏛️ 2.5 הוכחות מונוטוניות, למה 8.24 וקיצון (8.17–8.24)"
                                   },
                                   {
                                       "id":  "tab-p2-6",
                                       "label":  "🏛️ 2.6 הוכחות קמירות (8.27), פיתול ואסימפטוטות (8.25–8.32)"
                                   },
                                   {
                                       "id":  "tab-p3-1",
                                       "label":  "🧩 3.1 דוגמאות ושאלות 1–4: קיצון ומשפט פרמה"
                                   },
                                   {
                                       "id":  "tab-p3-2",
                                       "label":  "🧩 3.2 דוגמאות ושאלות 5–11 (לשעבר 5–12): רול, לגראנז\u0027 וקבועות"
                                   },
                                   {
                                       "id":  "tab-p3-3",
                                       "label":  "🧩 3.3 דוגמאות ושאלות 12–19 (לשעבר 13–20): קושי ודארבו"
                                   },
                                   {
                                       "id":  "tab-p3-4",
                                       "label":  "🧩 3.4 דוגמאות ושאלות 20–23 (לשעבר 21–24): כלל לופיטל וגבולות"
                                   },
                                   {
                                       "id":  "tab-p3-5",
                                       "label":  "🧩 3.5 דוגמאות ושאלות 24–35 (לשעבר 25–39): מונוטוניות וקיצון"
                                   },
                                   {
                                       "id":  "tab-p3-6",
                                       "label":  "🧩 3.6 דוגמאות ושאלות 36–44 (לשעבר 40–48): קמירות וחקירה"
                                   },
                                   {
                                       "id":  "tab-p3-7",
                                       "label":  "🧩 3.7 דוגמאות ושאלות 45–64 (לשעבר 49–67): קיצון, אי-שוויונות וינסן"
                                   },
                                   {
                                       "id":  "tab-lexicon",
                                       "label":  "📖 לקסיקון כל המשפטים (8.1–8.32) ומפת קשרים"
                                   }
                               ]
                  }
              ]
};

    const STORAGE_KEY = 'course_progress_v1_' + COURSE_CONFIG.courseId;
    const EXAMS_CONFIG = {"examsUrl":"exams.html","isEmbeddedPL":false,"pools":[{"id":"20474","label":"מבחני 20474","file":"exams.html","statusKey":"infi1_exam_study_status"}],"statusKeys":["infi1_exam_study_status"],"exams":[{"id":"2026c-91","title":" 2026ג –  91 ( ב')","short":"2026c-91","year":"2026","qCount":9,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"2026c-83","title":" 2026ג –  83 ( א')","short":"2026c-83","year":"2026","qCount":9,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"2026b-97","title":" 2026ב –  97 ( ב')","short":"2026b-97","year":"2026","qCount":9,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"2026b-88","title":" 2026ב –  88 ( א'2)","short":"2026b-88","year":"2026","qCount":9,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"2026b-84","title":" 2026ב –  84 ( א'1)","short":"2026b-84","year":"2026","qCount":9,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"2026a-43","title":" 2026א –  43 ( ב')","short":"2026a-43","year":"2026","qCount":9,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"2026a-88","title":" 2026א –  88 ( א'2)","short":"2026a-88","year":"2026","qCount":9,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"2026a-83","title":" 2026א –  83 ( א'1)","short":"2026a-83","year":"2026","qCount":9,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"2025c-93","title":" 2025ג –  93 ( ב')","short":"2025c-93","year":"2025","qCount":10,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"2025c-83","title":" 2025ג –  83 ( א')","short":"2025c-83","year":"2025","qCount":10,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"2025b-96","title":" 2025ב –  96 ( ב')","short":"2025b-96","year":"2025","qCount":9,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"2025b-85","title":" 2025ב –  85 ( א'2)","short":"2025b-85","year":"2025","qCount":9,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"2025b-81","title":" 2025ב –  81 ( א'1)","short":"2025b-81","year":"2025","qCount":9,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"exam_94","title":" 2025א –  94 ( ב')","short":"exam_94","year":"2025","qCount":9,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"exam_86","title":" 2025א –  86 ( א'2)","short":"exam_86","year":"2025","qCount":9,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"exam_81","title":" 2025א –  81 ( א'1)","short":"exam_81","year":"2025","qCount":9,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"exam_2024c_b","title":" 2024ג –  ב'","short":"exam_2024c_b","year":"2024","qCount":9,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"exam_82","title":" 2024ג –  82 ( א')","short":"exam_82","year":"2024","qCount":9,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"2024b-94","title":" 2024ב –  94 ( ב')","short":"2024b-94","year":"2024","qCount":9,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"exam_85","title":" 2024ב –  85 ( א'2)","short":"exam_85","year":"2024","qCount":9,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"exam_83","title":" 2024ב –  83 ( א'1)","short":"exam_83","year":"2024","qCount":9,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"2024a-96","title":" 2024א –  96 ( ב')","short":"2024a-96","year":"2024","qCount":9,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"2024a-88","title":" 2024א –  88 ( א'2)","short":"2024a-88","year":"2024","qCount":9,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"2024a-81","title":" 2024א –  81 ( א'1)","short":"2024a-81","year":"2024","qCount":9,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"2023b-94","title":" 2023ב –  94 ( ב')","short":"2023b-94","year":"2023","qCount":9,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"exam_2023b_86","title":" 2023ב –  86 ( א'2)","short":"exam_2023b_86","year":"2023","qCount":9,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"exam_2023b_84","title":" 2023ב –  84 ( א'1)","short":"exam_2023b_84","year":"2023","qCount":9,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"2023a-94","title":" 2023א –  94 ( ב')","short":"2023a-94","year":"2023","qCount":9,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"2023a-86","title":" 2023א –  86 ( א'2)","short":"2023a-86","year":"2023","qCount":9,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"2023a-81","title":" 2023א –  81 ( א'1)","short":"2023a-81","year":"2023","qCount":9,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"2022c-91","title":" 2022ג –  91 ( ב')","short":"2022c-91","year":"2022","qCount":9,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"2022c-82","title":" 2022ג –  82 ( א')","short":"2022c-82","year":"2022","qCount":9,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"2022b-94","title":" 2022ב –  94 ( ב')","short":"2022b-94","year":"2022","qCount":9,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"2022b-84","title":" 2022ב –  84 ( א'2)","short":"2022b-84","year":"2022","qCount":9,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"2022b-81","title":" 2022ב –  81 ( א'1)","short":"2022b-81","year":"2022","qCount":9,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"2022a-97","title":" 2022א –  97 ( ב')","short":"2022a-97","year":"2022","qCount":9,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"2022a-91","title":" 2022א –  91 ( א'2)","short":"2022a-91","year":"2022","qCount":9,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"2022a-88","title":" 2022א –  88 ( א'1)","short":"2022a-88","year":"2022","qCount":9,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"2021c-93","title":" 2021ג –  93 ( ב')","short":"2021c-93","year":"2021","qCount":9,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"2021c-83","title":" 2021ג –  83 ( א')","short":"2021c-83","year":"2021","qCount":9,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"2021b-86","title":" 2021ב –  86 ( ב')","short":"2021b-86","year":"2021","qCount":9,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"2021b-62","title":" 2021ב –  62 ( א'2)","short":"2021b-62","year":"2021","qCount":9,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"2021b-56","title":" 2021ב –  56 ( א'1)","short":"2021b-56","year":"2021","qCount":9,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"2021a-97","title":" 2021א –  97 ( ב')","short":"2021a-97","year":"2021","qCount":8,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"2021a-83","title":" 2021א –  83 ( א'2)","short":"2021a-83","year":"2021","qCount":8,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"2021a-81","title":" 2021א –  81 ( א'1)","short":"2021a-81","year":"2021","qCount":8,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"2020c-93","title":" 2020ג –  93 ( ב')","short":"2020c-93","year":"2020","qCount":9,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"2020c-89","title":" 2020ג –  89 ( א')","short":"2020c-89","year":"2020","qCount":9,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"2020b-90","title":" 2020ב –  90 ( מקוון ב')","short":"2020b-90","year":"2020","qCount":8,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"2020b-82","title":" 2020ב –  82 ( א')","short":"2020b-82","year":"2020","qCount":9,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"2020a-85","title":" 2020א –  85 ( א'2)","short":"2020a-85","year":"2020","qCount":9,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"2020a-84","title":" 2020א –  84 ( א'1)","short":"2020a-84","year":"2020","qCount":8,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"2019c-91","title":" 2019ג –  91 ( ב')","short":"2019c-91","year":"2019","qCount":9,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"2019b-91","title":" 2019ב –  91 ( ב')","short":"2019b-91","year":"2019","qCount":9,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"2019b-85","title":" 2019ב –  85 ( א'2)","short":"2019b-85","year":"2019","qCount":9,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"2019b-82","title":" 2019ב –  82 ( א'1)","short":"2019b-82","year":"2019","qCount":9,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"2019a-91","title":" 2019א –  91 ( ב')","short":"2019a-91","year":"2019","qCount":11,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"2019a-86","title":" 2019א –  86 ( א'2)","short":"2019a-86","year":"2019","qCount":5,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"2019a-84","title":" 2019א –  84 ( א'1)","short":"2019a-84","year":"2019","qCount":4,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"2018c-91","title":" 2018ג –  91 ( ב')","short":"2018c-91","year":"2018","qCount":5,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"2018b-95","title":" 2018ב –  95 ( ב')","short":"2018b-95","year":"2018","qCount":5,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"2018b-86","title":" 2018ב –  86 ( א')","short":"2018b-86","year":"2018","qCount":4,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"2018a-95","title":" 2018א –  95 ( ב')","short":"2018a-95","year":"2018","qCount":12,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"2018a-85","title":" 2018א –  85 ( א'2)","short":"2018a-85","year":"2018","qCount":4,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"2018a-84","title":" 2018א –  84 ( א'1)","short":"2018a-84","year":"2018","qCount":4,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"2017c-90","title":" 2017ג –  90 ( ב')","short":"2017c-90","year":"2017","qCount":10,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"2017c-83","title":" 2017ג –  83 ( א'1)","short":"2017c-83","year":"2017","qCount":9,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"2017b-92","title":" 2017ב –  92 ( ב')","short":"2017b-92","year":"2017","qCount":4,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"2017b-84","title":" 2017ב –  84 ( א'2)","short":"2017b-84","year":"2017","qCount":9,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"2017b-82","title":" 2017ב –  82 ( א'1)","short":"2017b-82","year":"2017","qCount":9,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"2017a-91","title":" 2017א –  91 ( ב')","short":"2017a-91","year":"2017","qCount":9,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"2017a-87","title":" 2017א –  87 ( א'2)","short":"2017a-87","year":"2017","qCount":9,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"2017a-82","title":" 2017א –  82 ( א'1)","short":"2017a-82","year":"2017","qCount":6,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"2016c-90","title":" 2016ג –  90 ( ב')","short":"2016c-90","year":"2016","qCount":9,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"2016c-85","title":" 2016ג –  85 ( א')","short":"2016c-85","year":"2016","qCount":6,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"2016b-90","title":" 2016ב –  90 ( ב')","short":"2016b-90","year":"2016","qCount":4,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"2016b-86","title":" 2016ב –  86 ( א'2)","short":"2016b-86","year":"2016","qCount":3,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"2016b-85","title":" 2016ב –  85 ( א'1)","short":"2016b-85","year":"2016","qCount":3,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"2016a-91","title":" 2016א –  91 ( ב')","short":"2016a-91","year":"2016","qCount":3,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"2016a-86","title":" 2016א –  86 ( א'2)","short":"2016a-86","year":"2016","qCount":4,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"2016a-83","title":" 2016א –  83 ( א'1)","short":"2016a-83","year":"2016","qCount":4,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"2015c-91","title":" 2015ג –  91 ( ב')","short":"2015c-91","year":"2015","qCount":4,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"2015c-82","title":" 2015ג –  82 ( א')","short":"2015c-82","year":"2015","qCount":3,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"2015b-93","title":" 2015ב –  93 ( ב')","short":"2015b-93","year":"2015","qCount":4,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"2015b-86","title":" 2015ב –  86 ( א'2)","short":"2015b-86","year":"2015","qCount":4,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"2015b-84","title":" 2015ב –  84 ( א'1)","short":"2015b-84","year":"2015","qCount":4,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"2015a-90","title":" 2015א –  90 ( ב')","short":"2015a-90","year":"2015","qCount":4,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"2015a-87","title":" 2015א –  87 ( א'2)","short":"2015a-87","year":"2015","qCount":4,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"2015a-85","title":" 2015א –  85 ( א'1)","short":"2015a-85","year":"2015","qCount":4,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"sample-1","title":"  1 –    ( 20474)","short":"sample-1","year":"דוגמה","qCount":4,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"sample-2","title":"  2 –    ( 20474)","short":"sample-2","year":"דוגמה","qCount":4,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"},{"id":"sample-3","title":"  3 –    ( 20474)","short":"sample-3","year":"דוגמה","qCount":8,"file":"exams.html","statusKey":"infi1_exam_study_status","poolId":"20474"}]};
    const EXAMS_STATUS_KEYS = EXAMS_CONFIG.statusKeys;

    // -------------------------------------------------------------------------
    // Local State Storage Helpers (100% Browser-Local)
    // -------------------------------------------------------------------------
    function createEmptyState() {
        return {
            statuses: {}, // "<unitId>:<tabId>" -> "learned" | "review" | "unlearned" (absent = untouched)
            lastVisited: null, // { unitId, file, tabId, tabLabel, unitTitle, shortLabel, timestamp }
            settings: {
                autoMarkOnNext: true // Default ON: clicking "Next" auto-marks untouched tab as learned
            }
        };
    }

    function loadState() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) return createEmptyState();
            const parsed = JSON.parse(raw);
            const parsedSettings = (parsed && typeof parsed.settings === 'object' && parsed.settings) ? parsed.settings : {};
            return {
                statuses: (parsed && typeof parsed.statuses === 'object' && parsed.statuses) ? parsed.statuses : {},
                lastVisited: (parsed && parsed.lastVisited) ? parsed.lastVisited : null,
                settings: {
                    autoMarkOnNext: typeof parsedSettings.autoMarkOnNext === 'boolean' ? parsedSettings.autoMarkOnNext : true
                }
            };
        } catch (e) {
            return createEmptyState();
        }
    }

    function saveState(state) {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        } catch (e) { }
    }

    function getStatusKey(unitId, tabId) {
        return unitId + ':' + tabId;
    }

    function getTabStatus(state, unitId, tabId) {
        return state.statuses[getStatusKey(unitId, tabId)] || 'unlearned';
    }

    function setTabStatus(unitId, tabId, status) {
        const state = loadState();
        const key = getStatusKey(unitId, tabId);
        // Keep explicit 'unlearned' stored so auto-mark-on-next respects a user's manual choice
        state.statuses[key] = status;
        saveState(state);
        return state;
    }

    function autoMarkTabIfUntouched(unitId, tabId) {
        const state = loadState();
        if (!state.settings || !state.settings.autoMarkOnNext) return false;
        const key = getStatusKey(unitId, tabId);
        // Only auto-mark if the user hasn't explicitly set a status on this sub-chapter before
        if (Object.prototype.hasOwnProperty.call(state.statuses, key)) return false;
        state.statuses[key] = 'learned';
        saveState(state);
        return true;
    }

    function setAutoMarkOnNext(enabled) {
        const state = loadState();
        state.settings.autoMarkOnNext = !!enabled;
        saveState(state);
        return state;
    }

    function recordLastVisited(unitId, tabId) {
        const unit = COURSE_CONFIG.units.find(u => u.id === String(unitId));
        if (!unit) return;
        const tab = unit.tabs.find(t => t.id === tabId) || unit.tabs[0];
        if (!tab) return;
        const state = loadState();
        state.lastVisited = {
            unitId: unit.id,
            file: unit.file,
            tabId: tab.id,
            tabLabel: tab.label,
            unitTitle: unit.title,
            shortLabel: unit.shortLabel,
            timestamp: Date.now()
        };
        saveState(state);
    }

    function computeStats(state) {
        let totalTabs = 0;
        let totalLearned = 0;
        let totalReview = 0;

        const unitStats = COURSE_CONFIG.units.map(unit => {
            const uTotal = unit.tabs.length;
            let uLearned = 0;
            let uReview = 0;
            unit.tabs.forEach(tab => {
                const st = getTabStatus(state, unit.id, tab.id);
                if (st === 'learned') uLearned++;
                else if (st === 'review') uReview++;
            });
            totalTabs += uTotal;
            totalLearned += uLearned;
            totalReview += uReview;
            return {
                unit,
                total: uTotal,
                learned: uLearned,
                review: uReview,
                unlearned: uTotal - uLearned - uReview,
                percent: uTotal ? Math.round((uLearned / uTotal) * 100) : 0
            };
        });

        const overallPercent = totalTabs ? Math.round((totalLearned / totalTabs) * 100) : 0;
        return {
            totalTabs,
            totalLearned,
            totalReview,
            totalUnlearned: totalTabs - totalLearned - totalReview,
            overallPercent,
            unitStats
        };
    }

    function normalizePageStem(name) {
        const cleaned = String(name || '').split('?')[0].split('#')[0].replace(/\/+$/, '');
        const parts = cleaned.split('/').filter(Boolean);
        const last = parts.length ? parts[parts.length - 1] : '';
        return last.toLowerCase().replace(/\.html?$/i, '');
    }

    function getCurrentFileName() {
        const path = decodeURIComponent(window.location.pathname || '').replace(/\/+$/, '');
        const parts = path.split('/').filter(Boolean);
        return (parts.length ? parts[parts.length - 1] : 'index.html').toLowerCase();
    }

    function getCurrentUnit() {
        const stem = normalizePageStem(getCurrentFileName());
        if (!stem || stem === 'index') return null;
        // Match both "/1.html" (local/file://) and "/1" (Cloudflare Pages Pretty URLs!)
        return COURSE_CONFIG.units.find(u => normalizePageStem(u.file) === stem) || null;
    }

    function isIndexPage() {
        if (getCurrentUnit()) return false;
        const stem = normalizePageStem(getCurrentFileName());
        return !stem || stem === 'index';
    }

    // -------------------------------------------------------------------------
    // Styles Injection
    // -------------------------------------------------------------------------
    function injectStyles() {
        if (document.getElementById('course-progress-tracker-styles')) return;
        const style = document.createElement('style');
        style.id = 'course-progress-tracker-styles';
        style.textContent = `
            /* ============================================================
               UNIFIED 3-PART SQUARE-PROPORTIONED CONTROL PANEL (TOP-RIGHT)
               Anchored at top (position: absolute) so it does NOT scroll down
               ============================================================ */
            #cp-control-hub {
                position: absolute;
                top: 0.65rem;
                right: 0.5rem;
                z-index: 50;
                width: 142px;
                direction: rtl;
                border-radius: 24px;
                background: rgba(255, 255, 255, 0.82);
                backdrop-filter: blur(16px);
                -webkit-backdrop-filter: blur(16px);
                border: 1.5px solid rgba(148, 163, 184, 0.45);
                box-shadow: 0 10px 28px rgba(15, 23, 42, 0.13), inset 0 1px 0 rgba(255, 255, 255, 0.92);
                overflow: hidden;
                display: flex;
                flex-direction: column;
                transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.28s ease;
                font-family: inherit;
                user-select: none;
            }
            @media (min-width: 640px) {
                #cp-control-hub {
                    top: 1.1rem;
                    right: 0.65rem;
                    width: 152px;
                    border-radius: 26px;
                }
            }
            @media (min-width: 1280px) {
                #cp-control-hub {
                    top: 1.15rem;
                    right: 0.8rem;
                    width: 160px;
                    border-radius: 28px;
                }
            }
            #cp-control-hub:hover {
                transform: translateY(-2px);
                box-shadow: 0 14px 34px rgba(2, 132, 199, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.96);
            }

            /* Top Row: Theme Toggle (Top-Right) + Resume (Top-Left) */
            .cp-hub-top {
                display: grid;
                grid-template-columns: 48px 1fr;
                align-items: stretch;
                min-height: 54px;
                border-bottom: 1px solid rgba(186, 230, 253, 0.75);
                background: rgba(255, 255, 255, 0.55);
            }
            @media (min-width: 640px) {
                .cp-hub-top {
                    grid-template-columns: 52px 1fr;
                    min-height: 60px;
                }
            }
            @media (min-width: 1280px) {
                .cp-hub-top {
                    grid-template-columns: 54px 1fr;
                    min-height: 64px;
                }
            }

            /* Docked Theme Toggle Slot (Top-Right cell in RTL) + Hover Day/Night/Seasons Sky Animation */
            #cp-hub-theme-slot {
                position: relative;
                overflow: hidden;
                display: flex;
                align-items: center;
                justify-content: center;
                border-left: 1px solid rgba(186, 230, 253, 0.75);
                background: rgba(255, 255, 255, 0.72);
                transition: background 0.3s ease;
            }
            .cp-theme-sky-bg {
                position: absolute;
                inset: 0;
                z-index: 0;
                opacity: 0;
                pointer-events: none;
                background: linear-gradient(
                    180deg,
                    #bae6fd 0%,
                    #fef08a 18%,
                    #fdba74 34%,
                    #818cf8 52%,
                    #1e293b 68%,
                    #fde68a 86%,
                    #bae6fd 100%
                );
                background-size: 100% 500%;
                transition: opacity 0.35s ease;
            }
            .cp-theme-stars {
                position: absolute;
                inset: 0;
                z-index: 1;
                opacity: 0;
                pointer-events: none;
                background-image:
                    radial-gradient(1.3px 1.3px at 22% 24%, rgba(255, 255, 255, 0.95) 50%, transparent 100%),
                    radial-gradient(1.1px 1.1px at 74% 30%, rgba(255, 255, 255, 0.85) 50%, transparent 100%),
                    radial-gradient(1.4px 1.4px at 36% 74%, rgba(255, 255, 255, 0.9) 50%, transparent 100%),
                    radial-gradient(1px 1px at 78% 72%, rgba(255, 255, 255, 0.8) 50%, transparent 100%);
            }
            #cp-hub-theme-slot:hover .cp-theme-sky-bg {
                opacity: 0.72;
                animation: cpSkySeasonsCycle 5.5s ease-in-out infinite;
            }
            #cp-hub-theme-slot:hover .cp-theme-stars {
                animation: cpStarsTwinkleCycle 5.5s ease-in-out infinite;
            }
            @keyframes cpSkySeasonsCycle {
                0%   { background-position: 0% 0%; }
                50%  { background-position: 0% 72%; }
                100% { background-position: 0% 100%; }
            }
            @keyframes cpStarsTwinkleCycle {
                0%, 34%, 82%, 100% { opacity: 0; }
                50%, 66% { opacity: 0.9; }
            }
            #cp-hub-theme-slot #theme-toggle-btn {
                position: relative !important;
                z-index: 2 !important;
                inset: auto !important;
                width: 100% !important;
                height: 100% !important;
                padding: 0 !important;
                margin: 0 !important;
                border: none !important;
                border-radius: 0 !important;
                background: transparent !important;
                box-shadow: none !important;
                backdrop-filter: none !important;
                font-size: 1.35rem !important;
                cursor: pointer;
                display: flex !important;
                align-items: center !important;
                justify-content: center !important;
                transition: transform 0.35s ease !important;
            }
            #cp-hub-theme-slot:hover #theme-toggle-btn {
                animation: cpOrbFloat 2.4s ease-in-out infinite;
            }
            @keyframes cpOrbFloat {
                0%, 100% { transform: translateY(0) scale(1.08) rotate(0deg); }
                50%      { transform: translateY(-2.5px) scale(1.14) rotate(10deg); }
            }

            /* Top-Left Cell: Clean Centered Stacked Resume Button + Hover Forward-Flow Animation */
            #cp-hub-resume-btn {
                position: relative;
                overflow: hidden;
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                gap: 4px;
                padding: 7px 8px;
                border: none;
                background: linear-gradient(135deg, rgba(240, 249, 255, 0.9) 0%, rgba(224, 242, 254, 0.94) 100%);
                cursor: pointer;
                color: #0c4a6e;
                transition: background 0.25s ease, color 0.22s ease;
                min-width: 0;
                text-align: center;
            }
            .cp-resume-flow-bg {
                position: absolute;
                inset: 0;
                z-index: 0;
                opacity: 0;
                pointer-events: none;
                background: repeating-linear-gradient(
                    -60deg,
                    rgba(14, 165, 233, 0.0) 0px,
                    rgba(14, 165, 233, 0.0) 10px,
                    rgba(56, 189, 248, 0.22) 10px,
                    rgba(37, 99, 235, 0.14) 20px
                );
                background-size: 40px 40px;
                transition: opacity 0.3s ease;
            }
            #cp-hub-resume-btn:hover .cp-resume-flow-bg {
                opacity: 1;
                animation: cpForwardFlow 1.4s linear infinite;
            }
            @keyframes cpForwardFlow {
                0%   { background-position: 40px 0; }
                100% { background-position: 0 0; }
            }
            #cp-hub-resume-btn:hover {
                color: #0369a1;
            }
            .cp-resume-top-line {
                position: relative;
                z-index: 2;
                display: inline-flex;
                align-items: center;
                justify-content: center;
                gap: 5px;
                max-width: 100%;
            }
            .cp-resume-icon {
                position: relative;
                width: 20px;
                height: 20px;
                border-radius: 9999px;
                background: linear-gradient(135deg, #0284c7, #2563eb);
                color: #fff;
                display: flex;
                align-items: center;
                justify-content: center;
                flex-shrink: 0;
                box-shadow: 0 2px 6px rgba(2, 132, 199, 0.35);
                transition: transform 0.22s ease;
            }
            #cp-hub-resume-btn:hover .cp-resume-icon {
                animation: cpPlayPulse 1.5s ease-out infinite;
            }
            @keyframes cpPlayPulse {
                0%   { transform: scale(1.06); box-shadow: 0 0 0 0 rgba(14, 165, 233, 0.55); }
                70%  { transform: scale(1.1);  box-shadow: 0 0 0 7px rgba(14, 165, 233, 0); }
                100% { transform: scale(1.06); box-shadow: 0 0 0 0 rgba(14, 165, 233, 0); }
            }
            .cp-resume-title {
                font-size: 0.74rem;
                font-weight: 900;
                white-space: nowrap;
                line-height: 1;
            }
            .cp-resume-loc {
                position: relative;
                z-index: 2;
                font-size: 0.64rem;
                font-weight: 800;
                color: #0369a1;
                background: rgba(255, 255, 255, 0.86);
                border: 1px solid rgba(125, 211, 252, 0.75);
                padding: 1.5px 8px;
                border-radius: 9999px;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
                max-width: 100%;
                line-height: 1.25;
            }
            @media (min-width: 640px) {
                .cp-resume-title { font-size: 0.78rem; }
                .cp-resume-loc { font-size: 0.66rem; }
            }

            /* Bottom Cell: Taller Rising Liquid Wave Progress Trigger (Square Feel) */
            #cp-hub-progress-btn {
                position: relative;
                display: flex;
                align-items: center;
                justify-content: center;
                width: 100%;
                height: 68px;
                padding: 8px 10px;
                border: none;
                background: transparent;
                cursor: pointer;
                overflow: hidden;
                color: #0f172a;
                transition: filter 0.2s ease;
            }
            @media (min-width: 640px) {
                #cp-hub-progress-btn {
                    height: 76px;
                }
            }
            @media (min-width: 1280px) {
                #cp-hub-progress-btn {
                    height: 82px;
                }
            }
            #cp-hub-progress-btn:hover {
                filter: brightness(1.03);
            }

            /* Rising Liquid Wave Container */
            .cp-liquid-wrap {
                position: absolute;
                inset: 0;
                pointer-events: none;
                overflow: hidden;
                z-index: 0;
                background: linear-gradient(180deg, rgba(240, 253, 244, 0.62) 0%, rgba(224, 242, 254, 0.45) 100%);
            }
            .cp-liquid-fill {
                position: absolute;
                left: 0;
                right: 0;
                bottom: 0;
                height: var(--cp-fill-pct, 0%);
                transition: height 1.1s cubic-bezier(0.22, 1, 0.36, 1);
                background: linear-gradient(180deg, rgba(16, 185, 129, 0.5) 0%, rgba(5, 150, 105, 0.74) 100%);
            }
            .cp-liquid-wave {
                position: absolute;
                left: 0;
                top: -9px;
                width: 200%;
                height: 12px;
                opacity: 0.9;
                animation: cpWaveSlide 4.2s linear infinite;
            }
            .cp-liquid-wave-back {
                position: absolute;
                left: 0;
                top: -7px;
                width: 200%;
                height: 12px;
                opacity: 0.45;
                animation: cpWaveSlideReverse 6.4s linear infinite;
            }
            @keyframes cpWaveSlide {
                0% { transform: translateX(0); }
                100% { transform: translateX(-50%); }
            }
            @keyframes cpWaveSlideReverse {
                0% { transform: translateX(-50%); }
                100% { transform: translateX(0); }
            }

            .cp-hub-progress-content {
                position: relative;
                z-index: 2;
                display: flex;
                flex-direction: column;
                align-items: center;
                gap: 2px;
                line-height: 1.1;
            }
            .cp-hub-pct {
                font-size: 1.25rem;
                font-weight: 900;
                color: #064e3b;
                text-shadow: 0 1px 6px rgba(255, 255, 255, 0.92);
                letter-spacing: -0.02em;
            }
            .cp-hub-sub {
                font-size: 0.68rem;
                font-weight: 800;
                color: #0f766e;
                text-shadow: 0 1px 4px rgba(255, 255, 255, 0.92);
            }

            /* ============================================================
               PROGRESS OVERVIEW MODAL (CONTINUOUS ZERO-JITTER RADIAL RING)
               ============================================================ */
            #cp-progress-modal-backdrop {
                position: fixed;
                inset: 0;
                z-index: 9999;
                background: rgba(15, 23, 42, 0.56);
                backdrop-filter: blur(8px);
                -webkit-backdrop-filter: blur(8px);
                display: flex;
                align-items: center;
                justify-content: center;
                padding: 1rem;
                opacity: 0;
                pointer-events: none;
                transition: opacity 0.28s ease;
                direction: rtl;
            }
            #cp-progress-modal-backdrop.open {
                opacity: 1;
                pointer-events: auto;
            }
            #cp-progress-modal-card {
                width: 100%;
                max-width: 940px;
                max-height: 90vh;
                display: flex;
                flex-direction: column;
                background: linear-gradient(160deg, rgba(255, 255, 255, 0.97) 0%, rgba(240, 249, 255, 0.97) 100%);
                border: 1.5px solid rgba(186, 230, 253, 0.95);
                border-radius: 28px;
                box-shadow: 0 28px 70px rgba(15, 23, 42, 0.32);
                overflow: hidden;
                transform: scale(0.95) translateY(12px);
                transition: transform 0.32s cubic-bezier(0.22, 1, 0.36, 1);
            }
            #cp-progress-modal-backdrop.open #cp-progress-modal-card {
                transform: scale(1) translateY(0);
            }

            .cp-modal-header {
                display: flex;
                align-items: center;
                justify-content: space-between;
                padding: 1rem 1.35rem;
                border-bottom: 1px solid rgba(186, 230, 253, 0.75);
                background: rgba(255, 255, 255, 0.85);
            }
            .cp-modal-body {
                display: grid;
                grid-template-columns: 1fr;
                gap: 1.25rem;
                padding: 1.25rem 1.35rem 1.2rem;
                overflow-y: auto;
            }
            @media (min-width: 820px) {
                .cp-modal-body {
                    grid-template-columns: 380px 1fr;
                    align-items: start;
                }
            }

            /* Continuous Ring Stage — Zero Jitter */
            .cp-ring-stage {
                position: relative;
                width: 100%;
                max-width: 360px;
                margin: 0 auto;
                aspect-ratio: 1 / 1;
                display: flex;
                align-items: center;
                justify-content: center;
            }
            .cp-ring-svg {
                width: 100%;
                height: 100%;
                overflow: visible;
            }
            .cp-seg-hit {
                fill: none;
                stroke: transparent;
                stroke-width: 46;
                cursor: pointer;
                pointer-events: stroke;
            }
            .cp-seg-hover-halo {
                fill: none;
                stroke: rgba(16, 185, 129, 0.22);
                stroke-width: 32;
                stroke-linecap: butt;
                opacity: 0;
                pointer-events: none;
                transition: opacity 0.26s ease;
            }
            .cp-seg-group.active .cp-seg-hover-halo {
                opacity: 1;
            }
            .cp-seg-track-tint {
                fill: none;
                stroke: rgba(148, 163, 184, 0.16);
                stroke-width: 24;
                stroke-linecap: butt;
                opacity: 0;
                pointer-events: none;
                transition: opacity 0.24s ease;
            }
            .cp-seg-group.active .cp-seg-track-tint {
                opacity: 1;
            }
            .cp-seg-fill {
                fill: none;
                stroke-width: 24;
                stroke-linecap: butt;
                pointer-events: none;
                transition: stroke-dashoffset 0.9s cubic-bezier(0.22, 1, 0.36, 1), filter 0.24s ease;
            }
            .cp-seg-group.active .cp-seg-fill {
                filter: drop-shadow(0 0 8px rgba(16, 185, 129, 0.55)) brightness(1.06);
            }
            .cp-seg-review {
                fill: none;
                stroke: #f59e0b;
                stroke-width: 24;
                stroke-linecap: butt;
                opacity: 0.92;
                pointer-events: none;
                transition: stroke-dashoffset 0.85s cubic-bezier(0.22, 1, 0.36, 1);
            }
            .cp-seg-label {
                font-size: 11px;
                font-weight: 800;
                fill: #475569;
                text-anchor: middle;
                dominant-baseline: middle;
                pointer-events: none;
                transition: fill 0.22s ease;
            }
            .cp-seg-group.active .cp-seg-label {
                fill: #047857;
                font-weight: 900;
            }

            /* Center Liquid Wave Hub inside the Big Circle */
            .cp-ring-center {
                position: absolute;
                width: 184px;
                height: 184px;
                border-radius: 9999px;
                background: #ffffff;
                border: 2px solid rgba(186, 230, 253, 0.92);
                box-shadow: 0 10px 28px rgba(15, 23, 42, 0.1), inset 0 2px 8px rgba(255, 255, 255, 0.9);
                overflow: hidden;
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                text-align: center;
                padding: 14px;
                pointer-events: none;
            }
            .cp-center-wave-fill {
                position: absolute;
                left: 0;
                right: 0;
                bottom: 0;
                height: var(--cp-center-pct, 0%);
                background: linear-gradient(180deg, rgba(16, 185, 129, 0.28) 0%, rgba(5, 150, 105, 0.48) 100%);
                transition: height 0.8s cubic-bezier(0.22, 1, 0.36, 1);
                z-index: 0;
            }
            .cp-center-content {
                position: relative;
                z-index: 2;
                display: flex;
                flex-direction: column;
                align-items: center;
                gap: 2px;
            }

            /* Sub-chapter list in modal */
            .cp-subtab-row {
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 8px;
                padding: 8px 10px;
                border-radius: 12px;
                border: 1px solid rgba(203, 213, 225, 0.7);
                background: rgba(255, 255, 255, 0.88);
                transition: all 0.2s ease;
            }
            .cp-subtab-row:hover {
                border-color: #38bdf8;
                transform: translateX(-2px);
                box-shadow: 0 3px 10px rgba(2, 132, 199, 0.08);
            }
            .cp-subtab-row.st-learned {
                background: linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%);
                border-color: #6ee7b7;
            }
            .cp-subtab-row.st-review {
                background: linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%);
                border-color: #fcd34d;
            }

            /* Privacy & Settings Strip inside Modal */
            .cp-settings-strip {
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 12px;
                padding: 9px 14px;
                background: rgba(255, 255, 255, 0.9);
                border-top: 1px solid rgba(186, 230, 253, 0.8);
                font-size: 0.74rem;
                color: #1e293b;
            }
            .cp-switch {
                position: relative;
                display: inline-block;
                width: 40px;
                height: 22px;
                flex-shrink: 0;
                cursor: pointer;
            }
            .cp-switch input {
                opacity: 0;
                width: 0;
                height: 0;
            }
            .cp-switch-slider {
                position: absolute;
                inset: 0;
                border-radius: 9999px;
                background: #cbd5e1;
                transition: background 0.22s ease;
            }
            .cp-switch-slider::before {
                content: '';
                position: absolute;
                width: 16px;
                height: 16px;
                left: 3px;
                top: 3px;
                border-radius: 9999px;
                background: #ffffff;
                box-shadow: 0 1px 3px rgba(15, 23, 42, 0.25);
                transition: transform 0.22s cubic-bezier(0.22, 1, 0.36, 1);
            }
            .cp-switch input:checked + .cp-switch-slider {
                background: linear-gradient(135deg, #10b981, #059669);
            }
            .cp-switch input:checked + .cp-switch-slider::before {
                transform: translateX(18px);
            }

            /* Privacy Notice Strip */
            .cp-privacy-strip {
                display: flex;
                align-items: center;
                gap: 8px;
                padding: 8px 14px;
                background: rgba(240, 253, 244, 0.85);
                border-top: 1px solid rgba(167, 243, 208, 0.85);
                font-size: 0.7rem;
                font-weight: 700;
                color: #065f46;
            }

            /* ============================================================
               SIDEBAR SOFT-GREEN (LEARNED) & SOFT-AMBER (REVIEW) TINTS
               ============================================================ */
            .nav-btn.cp-nav-learned {
                background: linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%) !important;
                border-color: #6ee7b7 !important;
                color: #065f46 !important;
                box-shadow: inset -4px 0 0 #10b981, 0 2px 6px rgba(16, 185, 129, 0.12) !important;
            }
            .nav-btn.cp-nav-learned:hover {
                background: linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%) !important;
                border-color: #34d399 !important;
            }
            .nav-btn.cp-nav-learned.active-nav {
                background: linear-gradient(135deg, #059669 0%, #10b981 55%, #047857 100%) !important;
                border-color: #34d399 !important;
                color: #ffffff !important;
                box-shadow: 0 4px 14px rgba(5, 150, 105, 0.35) !important;
            }

            .nav-btn.cp-nav-review {
                background: linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%) !important;
                border-color: #fcd34d !important;
                color: #92400e !important;
                box-shadow: inset -4px 0 0 #f59e0b, 0 2px 6px rgba(245, 158, 11, 0.12) !important;
            }
            .nav-btn.cp-nav-review:hover {
                background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%) !important;
                border-color: #fbbf24 !important;
            }
            .nav-btn.cp-nav-review.active-nav {
                background: linear-gradient(135deg, #d97706 0%, #f59e0b 55%, #b45309 100%) !important;
                border-color: #fcd34d !important;
                color: #ffffff !important;
                box-shadow: 0 4px 14px rgba(217, 119, 6, 0.35) !important;
            }

            .cp-nav-badge {
                display: inline-flex;
                align-items: center;
                justify-content: center;
                font-size: 10px;
                font-weight: 900;
                padding: 1px 6px;
                border-radius: 9999px;
                margin-right: 6px;
                vertical-align: middle;
                flex-shrink: 0;
            }
            .cp-nav-badge-learned {
                background: rgba(16, 185, 129, 0.18);
                color: #047857;
                border: 1px solid rgba(16, 185, 129, 0.45);
            }
            .nav-btn.active-nav .cp-nav-badge-learned {
                background: rgba(255, 255, 255, 0.25);
                color: #ffffff;
                border-color: rgba(255, 255, 255, 0.55);
            }
            .cp-nav-badge-review {
                background: rgba(245, 158, 11, 0.2);
                color: #b45309;
                border: 1px solid rgba(245, 158, 11, 0.45);
            }
            .nav-btn.active-nav .cp-nav-badge-review {
                background: rgba(255, 255, 255, 0.25);
                color: #ffffff;
                border-color: rgba(255, 255, 255, 0.55);
            }

            /* ============================================================
               FOOTER 3-STATE STATUS BAR (BETWEEN PREVIOUS & NEXT)
               ============================================================ */
            .cp-status-bar {
                display: inline-flex;
                align-items: center;
                gap: 4px;
                padding: 4px;
                border-radius: 9999px;
                background: rgba(255, 255, 255, 0.92);
                border: 1.5px solid rgba(186, 230, 253, 0.95);
                box-shadow: 0 4px 14px rgba(15, 23, 42, 0.07);
                flex-wrap: wrap;
                justify-content: center;
            }
            .cp-status-btn {
                display: inline-flex;
                align-items: center;
                gap: 5px;
                padding: 6px 12px;
                border-radius: 9999px;
                border: 1px solid transparent;
                background: transparent;
                color: #475569;
                font-size: 0.75rem;
                font-weight: 800;
                cursor: pointer;
                transition: all 0.22s cubic-bezier(0.22, 1, 0.36, 1);
                white-space: nowrap;
            }
            .cp-status-btn:hover {
                background: rgba(241, 245, 249, 0.95);
                color: #0f172a;
            }
            .cp-status-btn.active-learned {
                background: linear-gradient(135deg, #10b981 0%, #059669 100%);
                color: #ffffff;
                border-color: #34d399;
                box-shadow: 0 3px 10px rgba(16, 185, 129, 0.35);
                transform: scale(1.03);
            }
            .cp-status-btn.active-review {
                background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
                color: #ffffff;
                border-color: #fcd34d;
                box-shadow: 0 3px 10px rgba(245, 158, 11, 0.35);
                transform: scale(1.03);
            }
            .cp-status-btn.active-unlearned {
                background: #e2e8f0;
                color: #1e293b;
                border-color: #cbd5e1;
                box-shadow: inset 0 1px 2px rgba(15, 23, 42, 0.08);
            }

            /* Sidebar Mini Unit Progress Bar */
            #cp-sidebar-unit-progress {
                margin: 0 0 8px 0;
                padding: 8px 10px;
                border-radius: 12px;
                background: rgba(255, 255, 255, 0.82);
                border: 1px solid rgba(186, 230, 253, 0.85);
                box-shadow: 0 2px 6px rgba(15, 23, 42, 0.04);
            }
            /* Mathematically Centered 3-Column Footer Grid (Prev | Status | Next) */
            .cp-footer-grid {
                display: grid !important;
                grid-template-columns: 1fr auto 1fr !important;
                align-items: center !important;
                gap: 0.75rem !important;
            }
            .cp-footer-slot-prev {
                justify-self: start;
                display: flex;
                align-items: center;
                gap: 0.5rem;
            }
            .cp-footer-slot-center {
                justify-self: center;
                display: flex;
                justify-content: center;
            }
            .cp-footer-slot-next {
                justify-self: end;
                display: flex;
                align-items: center;
                gap: 0.5rem;
            }
            .cp-nav-placeholder {
                display: inline-flex;
                align-items: center;
                gap: 5px;
                padding: 7px 14px;
                border-radius: 9999px;
                border: 1px solid rgba(148, 163, 184, 0.45);
                background: rgba(248, 250, 252, 0.7);
                color: #94a3b8;
                font-size: 0.78rem;
                font-weight: 800;
                white-space: nowrap;
                cursor: not-allowed;
                opacity: 0.55;
                user-select: none;
            }
            @media (max-width: 720px) {
                .cp-footer-grid {
                    display: flex !important;
                    flex-wrap: wrap !important;
                    justify-content: center !important;
                }
                .cp-footer-slot-prev,
                .cp-footer-slot-center,
                .cp-footer-slot-next {
                    justify-self: auto;
                }
            }

            /* ============================================================
               MODAL HEADER ELLIPTICAL PILL TOGGLE: יחידות הלימוד | מבחנים
               ============================================================ */
            .cp-modal-header {
                gap: 0.75rem;
                flex-wrap: wrap;
            }
            .cp-mode-toggle {
                position: relative;
                display: inline-flex;
                align-items: center;
                padding: 4px;
                border-radius: 9999px;
                background: linear-gradient(135deg, rgba(226, 232, 240, 0.92), rgba(241, 245, 249, 0.98));
                border: 1.5px solid rgba(148, 163, 184, 0.45);
                box-shadow: inset 0 2px 6px rgba(15, 23, 42, 0.08), 0 4px 12px rgba(15, 23, 42, 0.06);
                flex-shrink: 0;
                gap: 2px;
            }
            .cp-mode-btn {
                position: relative;
                z-index: 2;
                display: inline-flex;
                align-items: center;
                justify-content: center;
                gap: 6px;
                padding: 7px 18px;
                border-radius: 9999px;
                border: none;
                background: transparent;
                color: #475569;
                font-size: 0.8rem;
                font-weight: 800;
                cursor: pointer;
                white-space: nowrap;
                transition: all 0.24s cubic-bezier(0.22, 1, 0.36, 1);
            }
            .cp-mode-btn:hover:not(.active) {
                color: #0f172a;
                background: rgba(255, 255, 255, 0.55);
            }
            .cp-mode-btn.active {
                color: #ffffff;
                background: linear-gradient(135deg, #0284c7 0%, #2563eb 100%);
                box-shadow: 0 4px 14px rgba(37, 99, 235, 0.34);
                transform: scale(1.02);
            }
            .cp-mode-btn[data-mode="exams"].active {
                background: linear-gradient(135deg, #059669 0%, #0d9488 100%);
                box-shadow: 0 4px 14px rgba(5, 150, 105, 0.34);
            }
            .cp-mode-count {
                font-size: 0.68rem;
                font-weight: 900;
                padding: 1px 6px;
                border-radius: 9999px;
                background: rgba(15, 23, 42, 0.08);
                color: inherit;
            }
            .cp-mode-btn.active .cp-mode-count {
                background: rgba(255, 255, 255, 0.24);
                color: #ffffff;
            }
            @media (max-width: 720px) {
                .cp-modal-header {
                    padding: 0.85rem 0.95rem;
                }
                .cp-mode-toggle {
                    order: 3;
                    width: 100%;
                    justify-content: center;
                }
                .cp-mode-btn {
                    flex: 1;
                    padding: 7px 10px;
                    font-size: 0.76rem;
                }
            }
            .cp-exam-search-input {
                width: 100%;
                padding: 7px 12px;
                border-radius: 12px;
                border: 1.5px solid #cbd5e1;
                background: rgba(255, 255, 255, 0.95);
                color: #0f172a;
                font-size: 0.76rem;
                font-weight: 700;
                outline: none;
                transition: border-color 0.2s ease, box-shadow 0.2s ease;
            }
            .cp-exam-search-input:focus {
                border-color: #0d9488;
                box-shadow: 0 0 0 3px rgba(13, 148, 136, 0.14);
            }
            .cp-exam-year-pill {
                padding: 3px 9px;
                border-radius: 9999px;
                font-size: 0.68rem;
                font-weight: 800;
                cursor: pointer;
                border: 1px solid #cbd5e1;
                background: #ffffff;
                color: #334155;
                transition: all 0.18s ease;
            }
            .cp-exam-year-pill:hover {
                border-color: #0d9488;
                color: #0f766e;
            }
            .cp-exam-year-pill.active {
                background: linear-gradient(135deg, #059669, #0d9488);
                border-color: #0d9488;
                color: #ffffff;
                box-shadow: 0 2px 8px rgba(13, 148, 136, 0.28);
            }
            .cp-pool-pill {
                padding: 4px 10px;
                border-radius: 9999px;
                font-size: 0.7rem;
                font-weight: 800;
                cursor: pointer;
                border: 1.5px solid #99f6e4;
                background: #f0fdfa;
                color: #0f766e;
                transition: all 0.18s ease;
            }
            .cp-pool-pill.active {
                background: linear-gradient(135deg, #0f766e, #059669);
                border-color: #0f766e;
                color: #ffffff;
                box-shadow: 0 2px 8px rgba(15, 118, 110, 0.28);
            }

            /* ============================================================
               DYNAMIC ROUNDED 3-STATE EXAM STATUS PILL & ATMOSPHERIC MOOD
               ============================================================ */
            @keyframes cpMoodPop {
                0%   { transform: scale(1); }
                40%  { transform: scale(1.03); }
                100% { transform: scale(1); }
            }
            @keyframes cpThumbGlow {
                0%   { box-shadow: 0 0 0 0 var(--cp-pulse-c, rgba(16, 185, 129, 0.55)); }
                100% { box-shadow: 0 0 0 9px rgba(16, 185, 129, 0); }
            }
            .cp-subtab-row[data-exam-row] {
                position: relative;
                border-radius: 16px;
                padding: 8px 12px;
                border-width: 1.5px;
                transition: background 0.36s cubic-bezier(0.22, 1, 0.36, 1),
                            border-color 0.3s ease,
                            box-shadow 0.35s ease,
                            transform 0.22s ease;
                flex-shrink: 0;
                min-height: 50px;
            }
            .cp-subtab-row[data-exam-row]::before {
                content: '';
                position: absolute;
                top: 6px;
                bottom: 6px;
                right: 0;
                width: 4px;
                border-radius: 9999px;
                background: #e11d48;
                opacity: 0.32;
                transition: background 0.32s ease, opacity 0.32s ease, box-shadow 0.32s ease;
            }
            .cp-subtab-row[data-exam-row].st-unlearned {
                background: linear-gradient(135deg, #ffffff 0%, #fff1f2 100%);
                border-color: rgba(244, 63, 94, 0.28);
            }
            .cp-subtab-row[data-exam-row].st-review {
                background: linear-gradient(135deg, #fffdf4 0%, #fef3c7 100%);
                border-color: rgba(245, 158, 11, 0.58);
                box-shadow: 0 6px 18px -8px rgba(245, 158, 11, 0.42), inset 0 1px 0 rgba(255,255,255,0.85);
            }
            .cp-subtab-row[data-exam-row].st-review::before {
                background: linear-gradient(180deg, #fbbf24, #d97706);
                opacity: 0.95;
                box-shadow: 0 0 10px rgba(245, 158, 11, 0.55);
            }
            .cp-subtab-row[data-exam-row].st-learned {
                background: linear-gradient(135deg, #f0fdf9 0%, #d1fae5 100%);
                border-color: rgba(16, 185, 129, 0.58);
                box-shadow: 0 6px 18px -8px rgba(16, 185, 129, 0.44), inset 0 1px 0 rgba(255,255,255,0.85);
            }
            .cp-subtab-row[data-exam-row].st-learned::before {
                background: linear-gradient(180deg, #34d399, #059669);
                opacity: 0.95;
                box-shadow: 0 0 10px rgba(16, 185, 129, 0.55);
            }
            .cp-subtab-row[data-exam-row].cp-mood-anim {
                animation: cpMoodPop 0.36s cubic-bezier(0.22, 1, 0.36, 1);
            }
            .cp-exam-seg {
                position: relative;
                display: inline-grid;
                grid-template-columns: repeat(3, 1fr);
                align-items: center;
                padding: 3px;
                border-radius: 9999px;
                background: rgba(255, 255, 255, 0.85);
                border: 1.5px solid rgba(148, 163, 184, 0.35);
                box-shadow: inset 0 1px 4px rgba(15, 23, 42, 0.08);
                gap: 2px;
                flex-shrink: 0;
                direction: ltr;
            }
            .cp-exam-seg-thumb {
                position: absolute;
                top: 3px;
                bottom: 3px;
                left: 3px;
                width: calc((100% - 6px - 4px) / 3);
                border-radius: 9999px;
                transition: transform 0.34s cubic-bezier(0.34, 1.38, 0.64, 1),
                            background 0.28s ease,
                            box-shadow 0.28s ease;
                z-index: 0;
            }
            .cp-exam-seg[data-cur="unlearned"] .cp-exam-seg-thumb {
                transform: translateX(0);
                background: linear-gradient(135deg, #fb7185, #e11d48);
                box-shadow: 0 3px 10px rgba(225, 29, 72, 0.34);
                --cp-pulse-c: rgba(244, 63, 94, 0.48);
            }
            .cp-exam-seg[data-cur="review"] .cp-exam-seg-thumb {
                transform: translateX(calc(100% + 2px));
                background: linear-gradient(135deg, #fbbf24, #d97706);
                box-shadow: 0 3px 12px rgba(217, 119, 6, 0.42);
                --cp-pulse-c: rgba(245, 158, 11, 0.52);
            }
            .cp-exam-seg[data-cur="learned"] .cp-exam-seg-thumb {
                transform: translateX(calc(200% + 4px));
                background: linear-gradient(135deg, #34d399, #059669);
                box-shadow: 0 3px 12px rgba(5, 150, 105, 0.42);
                --cp-pulse-c: rgba(16, 185, 129, 0.52);
            }
            .cp-exam-seg.just-changed .cp-exam-seg-thumb {
                animation: cpThumbGlow 0.55s ease-out;
            }
            .cp-exam-seg .cp-exam-st-btn {
                position: relative;
                z-index: 1;
                width: 28px !important;
                height: 26px !important;
                border-radius: 9999px !important;
                border: none !important;
                background: transparent !important;
                color: #64748b !important;
                font-size: 0.74rem !important;
                font-weight: 900 !important;
                display: inline-flex;
                align-items: center;
                justify-content: center;
                cursor: pointer;
                transition: color 0.22s ease, transform 0.18s ease;
                padding: 0 !important;
            }
            .cp-exam-seg .cp-exam-st-btn:hover {
                color: #0f172a !important;
                transform: scale(1.1);
            }
            .cp-exam-seg[data-cur="unlearned"] .cp-exam-st-btn[data-status="not_learned"],
            .cp-exam-seg[data-cur="review"] .cp-exam-st-btn[data-status="review"],
            .cp-exam-seg[data-cur="learned"] .cp-exam-st-btn[data-status="learned"] {
                color: #ffffff !important;
                text-shadow: 0 1px 2px rgba(15, 23, 42, 0.2);
            }
            .cp-exam-mood-badge {
                font-size: 0.65rem;
                font-weight: 900;
                padding: 2px 8px;
                border-radius: 9999px;
                transition: all 0.25s ease;
            }
            .cp-exam-mood-badge.st-unlearned { color: #be123c; background: rgba(255, 228, 230, 0.9); border: 1px solid rgba(244, 63, 94, 0.28); }
            .cp-exam-mood-badge.st-review    { color: #92400e; background: rgba(254, 243, 199, 0.95); border: 1px solid rgba(245, 158, 11, 0.45); }
            .cp-exam-mood-badge.st-learned   { color: #065f46; background: rgba(209, 250, 229, 0.95); border: 1px solid rgba(16, 185, 129, 0.45); }


            /* ============================================================
               UNIFIED ROUNDED 3-STATE MOOD FOR STUDY UNITS & CELEBRATION FX
               ============================================================ */
            .cp-subtab-row[data-unit-row] {
                position: relative;
                border-radius: 16px;
                padding: 8px 12px;
                border-width: 1.5px;
                flex-shrink: 0;
                min-height: 46px;
                transition: background 0.36s cubic-bezier(0.22, 1, 0.36, 1),
                            border-color 0.3s ease,
                            box-shadow 0.35s ease,
                            transform 0.22s ease;
            }
            .cp-subtab-row[data-unit-row]::before {
                content: '';
                position: absolute;
                top: 6px;
                bottom: 6px;
                right: 0;
                width: 4px;
                border-radius: 9999px;
                background: #e11d48;
                opacity: 0.32;
                transition: background 0.32s ease, opacity 0.32s ease, box-shadow 0.32s ease;
            }
            .cp-subtab-row[data-unit-row].st-unlearned {
                background: linear-gradient(135deg, #ffffff 0%, #fff1f2 100%);
                border-color: rgba(244, 63, 94, 0.28);
            }
            .cp-subtab-row[data-unit-row].st-review {
                background: linear-gradient(135deg, #fffdf4 0%, #fef3c7 100%);
                border-color: rgba(245, 158, 11, 0.58);
                box-shadow: 0 6px 18px -8px rgba(245, 158, 11, 0.42), inset 0 1px 0 rgba(255,255,255,0.85);
            }
            .cp-subtab-row[data-unit-row].st-review::before {
                background: linear-gradient(180deg, #fbbf24, #d97706);
                opacity: 0.95;
                box-shadow: 0 0 10px rgba(245, 158, 11, 0.55);
            }
            .cp-subtab-row[data-unit-row].st-learned {
                background: linear-gradient(135deg, #f0fdf9 0%, #d1fae5 100%);
                border-color: rgba(16, 185, 129, 0.58);
                box-shadow: 0 6px 18px -8px rgba(16, 185, 129, 0.44), inset 0 1px 0 rgba(255,255,255,0.85);
            }
            .cp-subtab-row[data-unit-row].st-learned::before {
                background: linear-gradient(180deg, #34d399, #059669);
                opacity: 0.95;
                box-shadow: 0 0 10px rgba(16, 185, 129, 0.55);
            }
            .cp-subtab-row[data-unit-row].cp-mood-anim {
                animation: cpMoodPop 0.36s cubic-bezier(0.22, 1, 0.36, 1);
            }
            /* Red X icon styling on inactive unlearned button too */
            .cp-exam-seg .cp-exam-st-btn[data-status="not_learned"],
            .cp-exam-seg .cp-unit-st-btn[data-status="unlearned"] {
                color: #e11d48 !important;
            }
            .cp-exam-seg[data-cur="unlearned"] .cp-exam-st-btn[data-status="not_learned"],
            .cp-exam-seg[data-cur="unlearned"] .cp-unit-st-btn[data-status="unlearned"],
            .cp-exam-seg[data-cur="review"] .cp-exam-st-btn[data-status="review"],
            .cp-exam-seg[data-cur="review"] .cp-unit-st-btn[data-status="review"],
            .cp-exam-seg[data-cur="learned"] .cp-exam-st-btn[data-status="learned"],
            .cp-exam-seg[data-cur="learned"] .cp-unit-st-btn[data-status="learned"] {
                color: #ffffff !important;
            }
            .cp-exam-seg .cp-unit-st-btn {
                position: relative;
                z-index: 1;
                width: 28px !important;
                height: 26px !important;
                border-radius: 9999px !important;
                border: none !important;
                background: transparent !important;
                color: #64748b !important;
                font-size: 0.74rem !important;
                font-weight: 900 !important;
                display: inline-flex;
                align-items: center;
                justify-content: center;
                cursor: pointer;
                transition: color 0.22s ease, transform 0.18s ease;
                padding: 0 !important;
            }
            .cp-exam-seg .cp-unit-st-btn:hover {
                transform: scale(1.12);
            }

            /* Upgraded Chapter Footer Status Bar (Site-wide dynamic mood pill!) */
            .cp-status-bar {
                position: relative;
                display: inline-flex;
                align-items: center;
                gap: 5px;
                padding: 5px;
                border-radius: 9999px;
                background: rgba(255, 255, 255, 0.94);
                border: 1.5px solid rgba(186, 230, 253, 0.95);
                box-shadow: 0 6px 20px -6px rgba(15, 23, 42, 0.14);
                transition: background 0.35s ease, border-color 0.35s ease, box-shadow 0.35s ease;
            }
            .cp-status-bar[data-cur="learned"] {
                background: linear-gradient(135deg, #f0fdf9, #d1fae5);
                border-color: rgba(16, 185, 129, 0.58);
                box-shadow: 0 8px 24px -8px rgba(16, 185, 129, 0.42);
            }
            .cp-status-bar[data-cur="review"] {
                background: linear-gradient(135deg, #fffdf4, #fef3c7);
                border-color: rgba(245, 158, 11, 0.6);
                box-shadow: 0 8px 24px -8px rgba(245, 158, 11, 0.42);
            }
            .cp-status-bar[data-cur="unlearned"] {
                background: linear-gradient(135deg, #ffffff, #fff1f2);
                border-color: rgba(244, 63, 94, 0.38);
                box-shadow: 0 6px 20px -8px rgba(225, 29, 72, 0.25);
            }
            .cp-status-btn {
                border-radius: 9999px !important;
                padding: 7px 14px !important;
                transition: transform 0.26s cubic-bezier(0.34, 1.45, 0.64, 1), background 0.28s ease, box-shadow 0.28s ease, color 0.22s ease !important;
            }
            .cp-status-btn[data-status="unlearned"]:not(.active-unlearned) {
                color: #be123c !important;
            }
            .cp-status-btn.active-learned {
                background: linear-gradient(135deg, #34d399 0%, #059669 100%) !important;
                color: #ffffff !important;
                border-color: #34d399 !important;
                box-shadow: 0 4px 14px rgba(16, 185, 129, 0.45) !important;
                transform: scale(1.06) !important;
            }
            .cp-status-btn.active-review {
                background: linear-gradient(135deg, #fbbf24 0%, #d97706 100%) !important;
                color: #ffffff !important;
                border-color: #fcd34d !important;
                box-shadow: 0 4px 14px rgba(245, 158, 11, 0.45) !important;
                transform: scale(1.06) !important;
            }
            .cp-status-btn.active-unlearned {
                background: linear-gradient(135deg, #fb7185 0%, #e11d48 100%) !important;
                color: #ffffff !important;
                border-color: #fb7185 !important;
                box-shadow: 0 4px 14px rgba(225, 29, 72, 0.38) !important;
                transform: scale(1.06) !important;
            }

            /* Celebration / Emotion Burst Particles */
            .cp-fx-layer {
                position: fixed;
                inset: 0;
                pointer-events: none;
                z-index: 999999;
                overflow: hidden;
            }
            .cp-fx-confetti {
                position: fixed;
                width: 8px;
                height: 11px;
                border-radius: 2px;
                will-change: transform, opacity;
                animation: cpFxBurst var(--cp-dur, 920ms) cubic-bezier(0.16, 0.84, 0.44, 1) forwards;
            }
            .cp-fx-emoji {
                position: fixed;
                font-size: var(--cp-size, 22px);
                line-height: 1;
                user-select: none;
                will-change: transform, opacity;
                filter: drop-shadow(0 3px 6px rgba(15, 23, 42, 0.18));
                animation: cpFxFloat var(--cp-dur, 980ms) cubic-bezier(0.22, 1, 0.36, 1) forwards;
            }
            @keyframes cpFxBurst {
                0%   { opacity: 1; transform: translate(-50%, -50%) translate(0, 0) rotate(0deg) scale(1); }
                75%  { opacity: 1; }
                100% { opacity: 0; transform: translate(-50%, -50%) translate(var(--cp-dx), var(--cp-dy)) rotate(var(--cp-rot)) scale(0.55); }
            }
            @keyframes cpFxFloat {
                0%   { opacity: 0; transform: translate(-50%, -50%) scale(0.4) translateY(0); }
                18%  { opacity: 1; transform: translate(-50%, -50%) scale(1.22) translateY(-10px); }
                65%  { opacity: 1; transform: translate(-50%, -50%) scale(1.0) translate(var(--cp-dx), var(--cp-dy)); }
                100% { opacity: 0; transform: translate(-50%, -50%) scale(0.75) translate(var(--cp-dx), calc(var(--cp-dy) + 18px)); }
            }

            .cp-fx-dance {
                position: fixed;
                font-size: var(--cp-size, 32px);
                line-height: 1;
                user-select: none;
                will-change: transform, opacity;
                filter: drop-shadow(0 4px 10px rgba(15, 23, 42, 0.22));
                animation: cpEdgeDance var(--cp-dur, 1450ms) cubic-bezier(0.22, 1, 0.36, 1) var(--cp-delay, 0ms) both;
            }
            @keyframes cpEdgeDance {
                0%   { opacity: 0; transform: translate(-50%, -50%) translate(var(--cp-ix, 0px), var(--cp-iy, 0px)) scale(0.25) rotate(-18deg); }
                16%  { opacity: 1; transform: translate(-50%, -50%) translate(0px, -6px) scale(1.2) rotate(14deg); }
                34%  { opacity: 1; transform: translate(-50%, -50%) translate(var(--cp-wx, 10px), -14px) scale(1.06) rotate(-14deg); }
                52%  { opacity: 1; transform: translate(-50%, -50%) translate(calc(var(--cp-wx, 10px) * -0.8), 6px) scale(1.14) rotate(12deg); }
                72%  { opacity: 0.95; transform: translate(-50%, -50%) translate(calc(var(--cp-wx, 10px) * 0.6), -10px) scale(1.0) rotate(-10deg); }
                100% { opacity: 0; transform: translate(-50%, -50%) translate(var(--cp-ex, 0px), var(--cp-ey, 24px)) scale(0.45) rotate(22deg); }
            }

            .cp-fx-side-bump {
                position: fixed;
                font-size: var(--cp-size, 34px);
                line-height: 1;
                user-select: none;
                will-change: transform, opacity;
                filter: drop-shadow(0 4px 10px rgba(15, 23, 42, 0.22));
                animation: cpSideBump var(--cp-dur, 1550ms) cubic-bezier(0.22, 1, 0.36, 1) var(--cp-delay, 0ms) both;
            }
            @keyframes cpSideBump {
                0%   { opacity: 0; transform: translate(-50%, -50%) translate(var(--cp-start-x, -70px), 10px) scale(0.35) rotate(-14deg); }
                18%  { opacity: 1; transform: translate(-50%, -50%) translate(calc(var(--cp-bump-x, 36px) * 0.55), -14px) scale(1.14) rotate(10deg); }
                34%  { opacity: 1; transform: translate(-50%, -50%) translate(var(--cp-bump-x, 36px), 0px) scale(1.22, 0.86) rotate(0deg); }
                48%  { opacity: 1; transform: translate(-50%, -50%) translate(calc(var(--cp-bump-x, 36px) * 0.25), -20px) scale(0.96, 1.12) rotate(-12deg); }
                66%  { opacity: 1; transform: translate(-50%, -50%) translate(calc(var(--cp-bump-x, 36px) * 0.65), -4px) scale(1.06) rotate(9deg); }
                84%  { opacity: 0.92; transform: translate(-50%, -50%) translate(calc(var(--cp-start-x, -70px) * 0.25), 8px) scale(0.9) rotate(-8deg); }
                100% { opacity: 0; transform: translate(-50%, -50%) translate(var(--cp-start-x, -70px), 26px) scale(0.3) rotate(18deg); }
            }
            .cp-fx-slogan {
                position: fixed;
                max-width: var(--cp-slogan-max, 210px);
                padding: 8px 14px;
                border-radius: 9999px;
                font-size: 0.78rem;
                font-weight: 900;
                line-height: 1.25;
                text-align: center;
                white-space: normal;
                box-shadow: 0 10px 26px -6px rgba(15, 23, 42, 0.28);
                border: 2px solid rgba(255, 255, 255, 0.85);
                pointer-events: none;
                will-change: transform, opacity;
                animation: cpSloganPop 1650ms cubic-bezier(0.22, 1, 0.36, 1) both;
            }
            .cp-fx-slogan.st-learned   { background: linear-gradient(135deg, #10b981, #059669); color: #ffffff; }
            .cp-fx-slogan.st-review    { background: linear-gradient(135deg, #fbbf24, #d97706); color: #ffffff; }
            .cp-fx-slogan.st-unlearned { background: linear-gradient(135deg, #fb7185, #e11d48); color: #ffffff; }
            @keyframes cpSloganPop {
                0%   { opacity: 0; transform: translate(-50%, -50%) translateY(18px) scale(0.5); }
                18%  { opacity: 1; transform: translate(-50%, -50%) translateY(-4px) scale(1.06); }
                30%  { opacity: 1; transform: translate(-50%, -50%) translateY(0px) scale(1); }
                80%  { opacity: 1; transform: translate(-50%, -50%) translateY(-6px) scale(1); }
                100% { opacity: 0; transform: translate(-50%, -50%) translateY(-22px) scale(0.8); }
            }

            .cp-fx-dvd {
                position: fixed;
                left: 0;
                top: 0;
                font-size: 32px;
                line-height: 1;
                user-select: none;
                pointer-events: none;
                will-change: transform, opacity;
                filter: drop-shadow(0 4px 10px rgba(15, 23, 42, 0.18));
                transition: opacity 0.65s ease;
            }
            @media (prefers-reduced-motion: reduce) {
                .cp-fx-layer { display: none !important; }
            }

            .cp-hidden-view {
                display: none !important;
            }
        `;
        document.head.appendChild(style);
    }

    // -------------------------------------------------------------------------
    // Index Page: Anchored Square 3-Part Control Hub + Continuous Circular Modal
    // -------------------------------------------------------------------------
    let modalSelectedUnitId = null;
    let modalHoveredUnitId = null;
    let modalFilter = 'all';
    let modalMode = 'units'; // 'units' | 'exams'
    let modalSelectedPool = 'all';
    let modalSelectedYear = null;
    let modalHoveredYear = null;
    let modalExamFilter = 'all';
    let modalExamSearch = '';

    function loadExamStatusesByKey(key) {
        try {
            const raw = localStorage.getItem(key);
            const parsed = raw ? JSON.parse(raw) : {};
            return (parsed && typeof parsed === 'object') ? parsed : {};
        } catch (e) {
            return {};
        }
    }

    function saveExamStatusForKey(key, examId, status) {
        try {
            const data = loadExamStatusesByKey(key);
            data[examId] = status;
            localStorage.setItem(key, JSON.stringify(data));
        } catch (e) {}
    }

    function normalizeExamStatus(raw) {
        if (raw === 'learned' || raw === 'mastered' || raw === 'done') return 'learned';
        if (raw === 'review' || raw === 'in_progress') return 'review';
        return 'unlearned';
    }

    function computeExamStats() {
        const statusMaps = {};
        EXAMS_STATUS_KEYS.forEach(k => { statusMaps[k] = loadExamStatusesByKey(k); });

        const poolExams = modalSelectedPool === 'all'
            ? EXAMS_CONFIG.exams
            : EXAMS_CONFIG.exams.filter(ex => ex.poolId === modalSelectedPool);

        const segMap = new Map();
        const usePoolSegments = (EXAMS_CONFIG.pools.length > 1 && modalSelectedPool === 'all');
        let totalLearned = 0;
        let totalReview = 0;

        poolExams.forEach(ex => {
            const st = normalizeExamStatus((statusMaps[ex.statusKey] || {})[ex.id]);
            if (st === 'learned') totalLearned++;
            else if (st === 'review') totalReview++;
            const segKey = usePoolSegments ? ex.poolId : String(ex.year || 'אחר');
            const segLabel = usePoolSegments
                ? ((EXAMS_CONFIG.pools.find(p => p.id === ex.poolId) || {}).label || segKey)
                : (segKey === '2010' ? 'לדוגמה' : segKey);
            if (!segMap.has(segKey)) {
                segMap.set(segKey, { key: segKey, label: segLabel, exams: [], learned: 0, review: 0 });
            }
            const grp = segMap.get(segKey);
            grp.exams.push({ ...ex, status: st });
            if (st === 'learned') grp.learned++;
            else if (st === 'review') grp.review++;
        });

        const totalExams = poolExams.length;
        const allStats = { learned: 0, total: EXAMS_CONFIG.exams.length };
        EXAMS_CONFIG.exams.forEach(ex => {
            if (normalizeExamStatus((statusMaps[ex.statusKey] || {})[ex.id]) === 'learned') allStats.learned++;
        });

        const yearStats = Array.from(segMap.values()).map(g => ({
            year: g.key,
            label: g.label,
            exams: g.exams,
            total: g.exams.length,
            learned: g.learned,
            review: g.review,
            unlearned: g.exams.length - g.learned - g.review,
            percent: g.exams.length ? Math.round((g.learned / g.exams.length) * 100) : 0
        }));

        return {
            usePoolSegments,
            totalExams,
            totalLearned,
            totalReview,
            totalUnlearned: totalExams - totalLearned - totalReview,
            overallPercent: totalExams ? Math.round((totalLearned / totalExams) * 100) : 0,
            allOverallPercent: allStats.total ? Math.round((allStats.learned / allStats.total) * 100) : 0,
            yearStats
        };
    }

    function getLastVisitedDisplay(lastVisited) {
        if (!lastVisited) {
            return { isExam: false, shortLoc: 'פרק 1.1', hubLoc: 'פרק 1.1', fullLabel: 'פרק 1', title: 'התחל למידה בפרק 1' };
        }
        if (lastVisited.type === 'exam') {
            const fullShort = lastVisited.shortLabel || ('מבחן ' + (lastVisited.examId || ''));
            let hubShort = lastVisited.hubLoc || '';
            if (!hubShort) {
                const rawId = String(lastVisited.examId || '');
                let m = rawId.match(/^(?:exam_)?(d{4})([abc])[-_](.+)$/i);
                if (m) {
                    const semH = m[2].toLowerCase() === 'a' ? 'א' : (m[2].toLowerCase() === 'b' ? 'ב' : 'ג');
                    hubShort = m[1] + semH + '·' + m[3];
                } else if ((m = rawId.match(/^(?:exam_|y)(d{2})[-_]?([abc])[-_]?(.+)$/i))) {
                    const semH = m[2].toLowerCase() === 'a' ? 'א' : (m[2].toLowerCase() === 'b' ? 'ב' : 'ג');
                    hubShort = '20' + m[1] + semH + '·' + m[3];
                } else {
                    hubShort = fullShort.replace(/^מבחןs*/, '').slice(0, 11);
                }
            }
            const fullLabel = lastVisited.tabLabel || fullShort;
            return { isExam: true, shortLoc: fullShort, hubLoc: hubShort, fullLabel, title: 'חזרה למבחן האחרון שנכנסת אליו: ' + fullLabel };
        }
        const numMatch = (lastVisited.tabLabel || '').match(/^(d+.d+)/);
        const shortLoc = numMatch ? ('פרק ' + numMatch[1]) : (lastVisited.shortLabel || ('פרק ' + lastVisited.unitId));
        const fullLabel = lastVisited.tabLabel || shortLoc;
        return { isExam: false, shortLoc, hubLoc: shortLoc, fullLabel, title: 'חזרה לפרק האחרון שנכנסת אליו: ' + fullLabel };
    }

    function getExamHref(ex) {
        if (EXAMS_CONFIG.isEmbeddedPL) {
            return '5.html#exam=' + encodeURIComponent(ex.id);
        }
        return ex.file + '#exam=' + encodeURIComponent(ex.id);
    }

    function anchorOtherCoursesButton() {
        // Ensure the "לקורסים נוספים" button is also anchored at the top (never scrolls down over content)
        const otherCoursesLink = document.querySelector('a[href*="all-the-courses.pages.dev"]');
        if (otherCoursesLink && otherCoursesLink.classList.contains('fixed')) {
            otherCoursesLink.classList.remove('fixed');
            otherCoursesLink.classList.add('absolute');
        }
    }

    function renderControlHub() {
        anchorOtherCoursesButton();

        if (document.getElementById('cp-control-hub')) {
            updateControlHub();
            return;
        }

        const hub = document.createElement('div');
        hub.id = 'cp-control-hub';
        hub.setAttribute('role', 'region');
        hub.setAttribute('aria-label', 'פאנל שליטה: מצב תצוגה, המשך למידה והתקדמות');

        hub.innerHTML = `
            <!-- Top Row: Theme Toggle (Top-Right) + Resume Learning (Top-Left) -->
            <div class="cp-hub-top">
                <div id="cp-hub-theme-slot" title="החלף ערכת נושא (רגיל -> כהה -> קריאה)">
                    <div class="cp-theme-sky-bg" aria-hidden="true"></div>
                    <div class="cp-theme-stars" aria-hidden="true"></div>
                </div>
                <button id="cp-hub-resume-btn" type="button" title="המשך מהמקום האחרון שבו הפסקת">
                    <div class="cp-resume-flow-bg" aria-hidden="true"></div>
                    <span class="cp-resume-top-line">
                        <span class="cp-resume-icon" aria-hidden="true">
                            <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M8 5v14l11-7z"></path>
                            </svg>
                        </span>
                        <span class="cp-resume-title" id="cp-resume-title-text">המשך</span>
                    </span>
                    <span class="cp-resume-loc" id="cp-resume-loc-text">פרק 1.1</span>
                </button>
            </div>

            <!-- Bottom Row: Rising Liquid Wave Progress Trigger -->
            <button id="cp-hub-progress-btn" type="button" title="פתיחת מפת ההתקדמות והפרקים שנלמדו">
                <div class="cp-liquid-wrap">
                    <div class="cp-liquid-fill" id="cp-hub-liquid-fill" style="--cp-fill-pct: 0%;">
                        <svg class="cp-liquid-wave-back" viewBox="0 0 240 20" preserveAspectRatio="none">
                            <path d="M0,10 C30,2 60,18 90,10 C120,2 150,18 180,10 C210,2 225,14 240,10 L240,20 L0,20 Z" fill="rgba(52, 211, 153, 0.75)"></path>
                        </svg>
                        <svg class="cp-liquid-wave" viewBox="0 0 240 20" preserveAspectRatio="none">
                            <path d="M0,10 C30,18 60,2 90,10 C120,18 150,2 180,10 C210,18 225,6 240,10 L240,20 L0,20 Z" fill="rgba(16, 185, 129, 0.85)"></path>
                        </svg>
                    </div>
                </div>
                <div class="cp-hub-progress-content">
                    <span class="cp-hub-pct" id="cp-hub-pct-text">0%</span>
                    <span class="cp-hub-sub" id="cp-hub-sub-text">0/50 נלמדו</span>
                </div>
            </button>
        `;

        document.body.appendChild(hub);

        // Dock existing #theme-toggle-btn seamlessly into the top-right slot
        const themeSlot = document.getElementById('cp-hub-theme-slot');
        const existingThemeBtn = document.getElementById('theme-toggle-btn');
        if (existingThemeBtn && themeSlot) {
            themeSlot.appendChild(existingThemeBtn);
        } else if (themeSlot) {
            const fallbackBtn = document.createElement('button');
            fallbackBtn.id = 'theme-toggle-btn';
            fallbackBtn.type = 'button';
            fallbackBtn.onclick = window.toggleTheme;
            themeSlot.appendChild(fallbackBtn);
        }
        updateThemeIcon();

        document.getElementById('cp-hub-progress-btn').addEventListener('click', openProgressModal);
        document.getElementById('cp-hub-resume-btn').addEventListener('click', handleResumeClick);

        updateControlHub();
    }

    function updateControlHub() {
        const state = loadState();
        const stats = computeStats(state);

        const fillEl = document.getElementById('cp-hub-liquid-fill');
        const pctEl = document.getElementById('cp-hub-pct-text');
        const subEl = document.getElementById('cp-hub-sub-text');
        const resumeTitleEl = document.getElementById('cp-resume-title-text');
        const resumeLocEl = document.getElementById('cp-resume-loc-text');
        const resumeBtn = document.getElementById('cp-hub-resume-btn');

        if (fillEl) {
            const visualPct = stats.overallPercent === 0 ? 0 : Math.max(14, stats.overallPercent);
            fillEl.style.setProperty('--cp-fill-pct', visualPct + '%');
        }
        if (pctEl) pctEl.textContent = stats.overallPercent + '%';
        if (subEl) subEl.textContent = stats.totalLearned + '/' + stats.totalTabs + ' נלמדו';

        const lvInfo = getLastVisitedDisplay(state.lastVisited);
        if (resumeTitleEl && resumeLocEl) {
            if (state.lastVisited) {
                resumeTitleEl.textContent = lvInfo.isExam ? 'המשך מבחן' : 'המשך';
                resumeLocEl.textContent = lvInfo.hubLoc || lvInfo.shortLoc;
                if (resumeBtn) resumeBtn.title = lvInfo.title;
            } else {
                resumeTitleEl.textContent = 'התחל';
                resumeLocEl.textContent = lvInfo.hubLoc || lvInfo.shortLoc;
                if (resumeBtn) resumeBtn.title = lvInfo.title;
            }
        }
        const modalResumeText = state.lastVisited
            ? ('▶ המשך: ' + lvInfo.shortLoc)
            : '▶ התחל למידה בפרק 1';
        const r1 = document.getElementById('cp-modal-resume-btn');
        const r2 = document.getElementById('cp-modal-resume-btn-exams');
        if (r1) { r1.textContent = modalResumeText; r1.title = lvInfo.title; }
        if (r2) { r2.textContent = modalResumeText; r2.title = lvInfo.title; }
    }

    function handleResumeClick() {
        const state = loadState();
        if (state.lastVisited && state.lastVisited.file) {
            const target = state.lastVisited.file + (state.lastVisited.tabId ? '#' + state.lastVisited.tabId : '');
            window.location.href = target;
        } else {
            window.location.href = COURSE_CONFIG.units[0].file;
        }
    }

    function polarToCartesian(cx, cy, r, angleDeg) {
        const rad = ((angleDeg - 90) * Math.PI) / 180.0;
        return {
            x: cx + r * Math.cos(rad),
            y: cy + r * Math.sin(rad)
        };
    }

    function describeArc(cx, cy, r, startAngle, endAngle) {
        const start = polarToCartesian(cx, cy, r, startAngle);
        const end = polarToCartesian(cx, cy, r, endAngle);
        const largeArc = endAngle - startAngle <= 180 ? '0' : '1';
        return ['M', start.x.toFixed(2), start.y.toFixed(2), 'A', r, r, 0, largeArc, 1, end.x.toFixed(2), end.y.toFixed(2)].join(' ');
    }

    function ensureProgressModal() {
        if (document.getElementById('cp-progress-modal-backdrop')) return;

        const backdrop = document.createElement('div');
        backdrop.id = 'cp-progress-modal-backdrop';
        backdrop.innerHTML = `
            <div id="cp-progress-modal-card" role="dialog" aria-modal="true" aria-labelledby="cp-modal-heading">
                <div class="cp-modal-header">
                    <div style="min-width:0; flex:1 1 220px;">
                        <h2 id="cp-modal-heading" style="margin:0; font-size:1.15rem; font-weight:900; color:#0f172a;">
                            🎯 מפת ההתקדמות שלי — ${COURSE_CONFIG.courseTitle}
                        </h2>
                        <p id="cp-modal-subtitle" style="margin:2px 0 0; font-size:0.76rem; color:#475569; font-weight:600;">
                            העבירו עכבר או לחצו על כל פרק במעגל כדי לראות מה נלמד, מה לחזרה, ומה ממתין לכם
                        </p>
                    </div>
                    <div class="cp-mode-toggle" id="cp-mode-toggle" role="tablist" aria-label="מעבר בין מפת התקדמות יחידות הלימוד ומבחנים">
                        <button type="button" class="cp-mode-btn active" data-mode="units" role="tab" aria-selected="true">
                            <span>📚 יחידות הלימוד</span>
                            <span class="cp-mode-count" id="cp-mode-count-units">0%</span>
                        </button>
                        <button type="button" class="cp-mode-btn" data-mode="exams" role="tab" aria-selected="false">
                            <span>📝 מבחנים</span>
                            <span class="cp-mode-count" id="cp-mode-count-exams">0%</span>
                        </button>
                    </div>
                    <button id="cp-modal-close-btn" type="button" aria-label="סגירה"
                        style="width:36px; height:36px; border-radius:12px; border:1px solid #cbd5e1; background:#fff; color:#334155; font-size:1.1rem; font-weight:900; cursor:pointer; display:flex; align-items:center; justify-content:center; flex-shrink:0;">
                        ✕
                    </button>
                </div>

                <div class="cp-modal-body" id="cp-modal-units-view">
                    <!-- Continuous 7-Unit Radial Circle Stage -->
                    <div style="display:flex; flex-direction:column; align-items:center; gap:12px;">
                        <div class="cp-ring-stage" id="cp-ring-stage">
                            <svg class="cp-ring-svg" id="cp-ring-svg" viewBox="0 0 360 360"></svg>
                            <div class="cp-ring-center" id="cp-ring-center">
                                <div class="cp-center-wave-fill" id="cp-center-wave-fill" style="--cp-center-pct: 0%;">
                                    <svg class="cp-liquid-wave-back" style="top:-7px; height:10px;" viewBox="0 0 240 20" preserveAspectRatio="none">
                                        <path d="M0,10 C30,2 60,18 90,10 C120,2 150,18 180,10 C210,2 225,14 240,10 L240,20 L0,20 Z" fill="rgba(52, 211, 153, 0.55)"></path>
                                    </svg>
                                    <svg class="cp-liquid-wave" style="top:-9px; height:11px;" viewBox="0 0 240 20" preserveAspectRatio="none">
                                        <path d="M0,10 C30,18 60,2 90,10 C120,18 150,2 180,10 C210,18 225,6 240,10 L240,20 L0,20 Z" fill="rgba(16, 185, 129, 0.65)"></path>
                                    </svg>
                                </div>
                                <div class="cp-center-content" id="cp-center-content"></div>
                            </div>
                        </div>

                        <!-- Legend + Quick Stats -->
                        <div style="display:flex; flex-wrap:wrap; justify-content:center; gap:8px; font-size:0.72rem; font-weight:800;">
                            <span style="display:inline-flex; align-items:center; gap:5px; padding:4px 10px; border-radius:9999px; background:#ecfdf5; color:#047857; border:1px solid #6ee7b7;">
                                <span style="width:9px; height:9px; border-radius:9999px; background:#10b981;"></span>
                                <span id="cp-legend-learned">נלמד: 0</span>
                            </span>
                            <span style="display:inline-flex; align-items:center; gap:5px; padding:4px 10px; border-radius:9999px; background:#fffbeb; color:#b45309; border:1px solid #fcd34d;">
                                <span style="width:9px; height:9px; border-radius:9999px; background:#f59e0b;"></span>
                                <span id="cp-legend-review">לחזרה: 0</span>
                            </span>
                            <span style="display:inline-flex; align-items:center; gap:5px; padding:4px 10px; border-radius:9999px; background:#f1f5f9; color:#475569; border:1px solid #cbd5e1;">
                                <span style="width:9px; height:9px; border-radius:9999px; background:#94a3b8;"></span>
                                <span id="cp-legend-unlearned">לא נלמד: 0</span>
                            </span>
                        </div>
                    </div>

                    <!-- Unit & Sub-Chapter Inspector Panel -->
                    <div style="display:flex; flex-direction:column; gap:10px; min-width:0;">
                        <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:8px;">
                            <div id="cp-inspector-title" style="font-size:0.95rem; font-weight:900; color:#0c4a6e;"></div>
                            <div style="display:flex; gap:4px;" id="cp-filter-pills">
                                <button type="button" data-filter="all" class="cp-filter-btn" style="padding:4px 9px; border-radius:9999px; font-size:0.7rem; font-weight:800; cursor:pointer; border:1px solid #cbd5e1;">הכל</button>
                                <button type="button" data-filter="learned" class="cp-filter-btn" style="padding:4px 9px; border-radius:9999px; font-size:0.7rem; font-weight:800; cursor:pointer; border:1px solid #6ee7b7;">נלמד</button>
                                <button type="button" data-filter="review" class="cp-filter-btn" style="padding:4px 9px; border-radius:9999px; font-size:0.7rem; font-weight:800; cursor:pointer; border:1px solid #fcd34d;">לחזרה</button>
                                <button type="button" data-filter="unlearned" class="cp-filter-btn" style="padding:4px 9px; border-radius:9999px; font-size:0.7rem; font-weight:800; cursor:pointer; border:1px solid #cbd5e1;">נותר</button>
                            </div>
                        </div>

                        <div id="cp-unit-pills" style="display:flex; flex-wrap:wrap; gap:5px;"></div>
                        <div id="cp-subtabs-list" style="display:flex; flex-direction:column; gap:6px; max-height:300px; overflow-y:auto; padding-left:4px;"></div>

                        <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; padding-top:8px; border-top:1px solid rgba(186,230,253,0.75); margin-top:auto;">
                            <button id="cp-modal-resume-btn" type="button"
                                style="padding:7px 14px; border-radius:12px; border:none; background:linear-gradient(135deg,#0284c7,#2563eb); color:#fff; font-size:0.78rem; font-weight:900; cursor:pointer; box-shadow:0 4px 12px rgba(2,132,199,0.28);">
                                ▶ המשך מאיפה שהפסקתי
                            </button>
                            <button id="cp-modal-reset-btn" type="button"
                                style="padding:6px 11px; border-radius:10px; border:1px solid #fecaca; background:#fff5f5; color:#b91c1c; font-size:0.72rem; font-weight:800; cursor:pointer;">
                                איפוס סימונים
                            </button>
                        </div>
                    </div>
                </div>

                <!-- Separate Exams Progress Map View -->
                <div class="cp-modal-body cp-hidden-view" id="cp-modal-exams-view">
                    <div style="display:flex; flex-direction:column; align-items:center; gap:12px;">
                        <div class="cp-ring-stage" id="cp-exam-ring-stage">
                            <svg class="cp-ring-svg" id="cp-exam-ring-svg" viewBox="0 0 360 360"></svg>
                            <div class="cp-ring-center" id="cp-exam-ring-center">
                                <div class="cp-center-wave-fill" id="cp-exam-center-wave-fill" style="--cp-center-pct: 0%;">
                                    <svg class="cp-liquid-wave-back" style="top:-7px; height:10px;" viewBox="0 0 240 20" preserveAspectRatio="none">
                                        <path d="M0,10 C30,2 60,18 90,10 C120,2 150,18 180,10 C210,2 225,14 240,10 L240,20 L0,20 Z" fill="rgba(52, 211, 153, 0.55)"></path>
                                    </svg>
                                    <svg class="cp-liquid-wave" style="top:-9px; height:11px;" viewBox="0 0 240 20" preserveAspectRatio="none">
                                        <path d="M0,10 C30,18 60,2 90,10 C120,18 150,2 180,10 C210,18 225,6 240,10 L240,20 L0,20 Z" fill="rgba(16, 185, 129, 0.65)"></path>
                                    </svg>
                                </div>
                                <div class="cp-center-content" id="cp-exam-center-content"></div>
                            </div>
                        </div>

                        <div style="display:flex; flex-wrap:wrap; justify-content:center; gap:8px; font-size:0.72rem; font-weight:800;">
                            <span style="display:inline-flex; align-items:center; gap:5px; padding:4px 10px; border-radius:9999px; background:#ecfdf5; color:#047857; border:1px solid #6ee7b7;">
                                <span style="width:9px; height:9px; border-radius:9999px; background:#10b981;"></span>
                                <span id="cp-exam-legend-learned">נלמד: 0</span>
                            </span>
                            <span style="display:inline-flex; align-items:center; gap:5px; padding:4px 10px; border-radius:9999px; background:#fffbeb; color:#b45309; border:1px solid #fcd34d;">
                                <span style="width:9px; height:9px; border-radius:9999px; background:#f59e0b;"></span>
                                <span id="cp-exam-legend-review">לחזרה: 0</span>
                            </span>
                            <span style="display:inline-flex; align-items:center; gap:5px; padding:4px 10px; border-radius:9999px; background:#f1f5f9; color:#475569; border:1px solid #cbd5e1;">
                                <span style="width:9px; height:9px; border-radius:9999px; background:#94a3b8;"></span>
                                <span id="cp-exam-legend-unlearned">לא נלמד: 0</span>
                            </span>
                        </div>
                    </div>

                    <div style="display:flex; flex-direction:column; gap:9px; min-width:0;">
                        <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:8px;">
                            <div id="cp-exam-inspector-title" style="font-size:0.95rem; font-weight:900; color:#065f46;"></div>
                            <div style="display:flex; gap:4px;" id="cp-exam-filter-pills">
                                <button type="button" data-exam-filter="all" class="cp-exam-filter-btn" style="padding:4px 9px; border-radius:9999px; font-size:0.7rem; font-weight:800; cursor:pointer; border:1px solid #cbd5e1;">הכל</button>
                                <button type="button" data-exam-filter="learned" class="cp-exam-filter-btn" style="padding:4px 9px; border-radius:9999px; font-size:0.7rem; font-weight:800; cursor:pointer; border:1px solid #6ee7b7;">נלמד</button>
                                <button type="button" data-exam-filter="review" class="cp-exam-filter-btn" style="padding:4px 9px; border-radius:9999px; font-size:0.7rem; font-weight:800; cursor:pointer; border:1px solid #fcd34d;">לחזרה</button>
                                <button type="button" data-exam-filter="unlearned" class="cp-exam-filter-btn" style="padding:4px 9px; border-radius:9999px; font-size:0.7rem; font-weight:800; cursor:pointer; border:1px solid #cbd5e1;">נותר</button>
                            </div>
                        </div>
                        
                        <input type="search" id="cp-exam-search-input" class="cp-exam-search-input" placeholder="חיפוש מועד, שנה או שם מבחן..." />
                        <div id="cp-exam-year-pills" style="display:flex; flex-wrap:wrap; gap:4px;"></div>
                        <div id="cp-exams-list" style="display:flex; flex-direction:column; gap:6px; max-height:260px; overflow-y:auto; padding-left:4px;"></div>

                        <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:8px; padding-top:8px; border-top:1px solid rgba(167,243,208,0.85); margin-top:auto;">
                            <div style="display:flex; flex-wrap:wrap; gap:6px; align-items:center;">
                                <button id="cp-modal-resume-btn-exams" type="button"
                                    style="padding:7px 14px; border-radius:12px; border:none; background:linear-gradient(135deg,#0284c7,#2563eb); color:#fff; font-size:0.76rem; font-weight:900; cursor:pointer; box-shadow:0 4px 12px rgba(2,132,199,0.28);">
                                    ▶ המשך מאיפה שהפסקתי
                                </button>
                                <a href="${EXAMS_CONFIG.examsUrl}"
                                    style="padding:7px 12px; border-radius:12px; border:1px solid #6ee7b7; background:#ecfdf5; color:#047857; font-size:0.74rem; font-weight:900; text-decoration:none;">
                                    📂 פתח מאגר מבחנים
                                </a>
                            </div>
                            <button id="cp-exam-reset-btn" type="button"
                                style="padding:6px 11px; border-radius:10px; border:1px solid #fecaca; background:#fff5f5; color:#b91c1c; font-size:0.72rem; font-weight:800; cursor:pointer;">
                                איפוס סימוני מבחנים
                            </button>
                        </div>
                    </div>
                </div>

                <!-- Settings Strip: Auto-Mark as Learned on Next -->
                <div class="cp-settings-strip">
                    <div style="display:flex; flex-direction:column; gap:1px;">
                        <span style="font-weight:900; color:#0f172a;">⚙️ סימון אוטומטי כ"נלמד" במעבר ל"הבא"</span>
                        <span style="font-size:0.68rem; color:#475569; font-weight:600;">
                            לחיצה על כפתור "הבא" תסמן אוטומטית את הפרק הנוכחי כנלמד (אלא אם כבר סימנת לו סטטוס אחר)
                        </span>
                    </div>
                    <label class="cp-switch" title="הפעלה/כיבוי של סימון אוטומטי במעבר לפרק הבא">
                        <input type="checkbox" id="cp-setting-automark" checked />
                        <span class="cp-switch-slider"></span>
                    </label>
                </div>

                <!-- 100% Local & Private Browser Cache Notice -->
                <div class="cp-privacy-strip">
                    <span aria-hidden="true" style="font-size:0.9rem;">🔒</span>
                    <span>
                        פרטיות מלאה: כל סימוני ההתקדמות והמיקום האחרון נשמרים באופן מקומי בלבד בזיכרון הדפדפן שלך (localStorage) — ללא שרתים, ללא צורך בהרשאות וללא העברת מידע לשום גורם חיצוני.
                    </span>
                </div>
            </div>
        `;

        document.body.appendChild(backdrop);

        backdrop.addEventListener('click', function (e) {
            if (e.target === backdrop) closeProgressModal();
        });
        document.getElementById('cp-modal-close-btn').addEventListener('click', closeProgressModal);
        document.getElementById('cp-modal-resume-btn').addEventListener('click', handleResumeClick);
        const autoMarkToggle = document.getElementById('cp-setting-automark');
        if (autoMarkToggle) {
            autoMarkToggle.checked = loadState().settings.autoMarkOnNext;
            autoMarkToggle.addEventListener('change', function () {
                setAutoMarkOnNext(autoMarkToggle.checked);
            });
        }
        document.getElementById('cp-modal-reset-btn').addEventListener('click', function () {
            if (window.confirm('לאפס את כל סימוני ההתקדמות בקורס זה?')) {
                const prevSettings = loadState().settings;
                const fresh = createEmptyState();
                fresh.settings = prevSettings;
                saveState(fresh);
                updateControlHub();
                renderProgressModalContent(true);
            }
        });

        backdrop.querySelectorAll('.cp-filter-btn').forEach(btn => {
            btn.addEventListener('click', function () {
                modalFilter = btn.getAttribute('data-filter') || 'all';
                renderProgressModalContent(false);
            });
        });

        backdrop.querySelectorAll('.cp-mode-btn').forEach(btn => {
            btn.addEventListener('click', function () {
                switchModalMode(btn.getAttribute('data-mode') || 'units', true);
            });
        });

        const examResumeBtn = document.getElementById('cp-modal-resume-btn-exams');
        if (examResumeBtn) examResumeBtn.addEventListener('click', handleResumeClick);

        backdrop.querySelectorAll('.cp-exam-filter-btn').forEach(btn => {
            btn.addEventListener('click', function () {
                modalExamFilter = btn.getAttribute('data-exam-filter') || 'all';
                renderExamsModalContent(false);
            });
        });

        const examSearchEl = document.getElementById('cp-exam-search-input');
        if (examSearchEl) {
            examSearchEl.addEventListener('input', function () {
                modalExamSearch = examSearchEl.value || '';
                renderExamsListOnly();
            });
        }

        const examResetBtn = document.getElementById('cp-exam-reset-btn');
        if (examResetBtn) {
            examResetBtn.addEventListener('click', function () {
                if (window.confirm('לאפס את כל סימוני ההתקדמות במבחנים בלבד? (סימוני יחידות הלימוד לא יושפעו)')) {
                    const keysToClear = modalSelectedPool === 'all'
                        ? EXAMS_STATUS_KEYS
                        : EXAMS_CONFIG.pools.filter(p => p.id === modalSelectedPool).map(p => p.statusKey);
                    keysToClear.forEach(k => { try { localStorage.removeItem(k); } catch (e) {} });
                    renderExamsModalContent(true);
                    updateModeToggleCounts();
                }
            });
        }

        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && backdrop.classList.contains('open')) {
                closeProgressModal();
            }
        });
    }

    function updateModeToggleCounts() {
        const uStats = computeStats(loadState());
        const eStats = computeExamStats();
        const uBadge = document.getElementById('cp-mode-count-units');
        const eBadge = document.getElementById('cp-mode-count-exams');
        if (uBadge) uBadge.textContent = uStats.overallPercent + '%';
        if (eBadge) eBadge.textContent = eStats.allOverallPercent + '%';
    }

    function switchModalMode(mode, animate) {
        modalMode = mode === 'exams' ? 'exams' : 'units';
        const backdrop = document.getElementById('cp-progress-modal-backdrop');
        if (!backdrop) return;
        backdrop.querySelectorAll('.cp-mode-btn').forEach(btn => {
            const isAct = btn.getAttribute('data-mode') === modalMode;
            btn.classList.toggle('active', isAct);
            btn.setAttribute('aria-selected', isAct ? 'true' : 'false');
        });
        const unitsView = document.getElementById('cp-modal-units-view');
        const examsView = document.getElementById('cp-modal-exams-view');
        const subtitle = document.getElementById('cp-modal-subtitle');
        const settingsStrip = backdrop.querySelector('.cp-settings-strip');
        if (modalMode === 'exams') {
            if (unitsView) unitsView.classList.add('cp-hidden-view');
            if (examsView) examsView.classList.remove('cp-hidden-view');
            if (settingsStrip) settingsStrip.classList.add('cp-hidden-view');
            if (subtitle) subtitle.textContent = 'מעקב נפרד אחר ' + EXAMS_CONFIG.exams.length + ' המבחנים — סמנו או לחצו לפתיחת בחינה';
            renderExamsModalContent(!!animate);
        } else {
            if (examsView) examsView.classList.add('cp-hidden-view');
            if (unitsView) unitsView.classList.remove('cp-hidden-view');
            if (settingsStrip) settingsStrip.classList.remove('cp-hidden-view');
            if (subtitle) subtitle.textContent = 'העבירו עכבר או לחצו על כל פרק במעגל כדי לראות מה נלמד, מה לחזרה, ומה ממתין לכם';
            renderProgressModalContent(!!animate);
        }
        updateModeToggleCounts();
        updateControlHub();
    }

    function renderExamCenterHub(eStats, focusedYear) {
        const waveFill = document.getElementById('cp-exam-center-wave-fill');
        const centerContent = document.getElementById('cp-exam-center-content');
        if (!waveFill || !centerContent) return;

        if (focusedYear) {
            const yStat = eStats.yearStats.find(s => s.year === focusedYear);
            if (yStat) {
                const visualPct = yStat.percent === 0 ? 0 : Math.max(12, yStat.percent);
                waveFill.style.setProperty('--cp-center-pct', visualPct + '%');
                centerContent.innerHTML = `
                    <span style="font-size:0.72rem; font-weight:900; color:#0f766e; background:rgba(204,251,241,0.92); padding:2px 9px; border-radius:9999px;">
                        ${yStat.label}
                    </span>
                    <span style="font-size:2rem; font-weight:900; color:#065f46; line-height:1.05; margin-top:2px; text-shadow:0 1px 6px rgba(255,255,255,0.9);">
                        ${yStat.percent}%
                    </span>
                    <span style="font-size:0.7rem; font-weight:800; color:#334155; line-height:1.2; max-width:144px; text-shadow:0 1px 4px rgba(255,255,255,0.9);">
                        <span dir="ltr">${yStat.learned} / ${yStat.total}</span> מועדים
                    </span>
                    ${yStat.review > 0 ? `<span style="font-size:0.65rem; font-weight:800; color:#b45309;">🔖 ${yStat.review} לחזרה</span>` : ''}
                `;
                return;
            }
        }

        const overallVisual = eStats.overallPercent === 0 ? 0 : Math.max(12, eStats.overallPercent);
        waveFill.style.setProperty('--cp-center-pct', overallVisual + '%');
        centerContent.innerHTML = `
            <span style="font-size:0.68rem; font-weight:900; color:#0f766e;">התקדמות במבחנים</span>
            <span style="font-size:2.1rem; font-weight:900; color:#065f46; line-height:1.05; text-shadow:0 1px 6px rgba(255,255,255,0.9);">
                ${eStats.overallPercent}%
            </span>
            <span style="font-size:0.72rem; font-weight:800; color:#334155; text-shadow:0 1px 4px rgba(255,255,255,0.9);">
                <span dir="ltr">${eStats.totalLearned} / ${eStats.totalExams}</span> נלמדו
            </span>
        `;
    }

    function updateExamRingClasses(activeYear) {
        const svg = document.getElementById('cp-exam-ring-svg');
        if (!svg) return;
        svg.querySelectorAll('.cp-seg-group').forEach(g => {
            g.classList.toggle('active', g.getAttribute('data-year') === activeYear);
        });
    }

    function renderExamsListOnly() {
        const eStats = computeExamStats();
        const activeYear = modalHoveredYear || modalSelectedYear;
        const listEl = document.getElementById('cp-exams-list');
        const titleEl = document.getElementById('cp-exam-inspector-title');
        if (!listEl || !titleEl) return;

        let pool = [];
        if (activeYear) {
            const ys = eStats.yearStats.find(s => s.year === activeYear);
            pool = ys ? ys.exams : [];
            titleEl.textContent = (ys ? ys.label : activeYear) + ' (' + pool.length + ' מועדים)';
        } else {
            eStats.yearStats.forEach(s => { pool = pool.concat(s.exams); });
            titleEl.textContent = (modalSelectedPool === 'all' ? 'כל המבחנים' : ((EXAMS_CONFIG.pools.find(p => p.id === modalSelectedPool) || {}).label || 'מבחנים')) + ' (' + eStats.totalExams + ' מועדים)';
        }

        const q = (modalExamSearch || '').trim().toLowerCase();
        const filtered = pool.filter(ex => {
            if (modalExamFilter !== 'all' && ex.status !== modalExamFilter) return false;
            if (q) {
                const hay = (ex.title + ' ' + ex.short + ' ' + ex.id + ' ' + ex.year).toLowerCase();
                if (!hay.includes(q)) return false;
            }
            return true;
        });

        if (filtered.length === 0) {
            listEl.innerHTML = '<div style="padding:18px; text-align:center; font-size:0.78rem; color:#64748b; font-weight:700; background:rgba(248,250,252,0.85); border-radius:12px; border:1px dashed #cbd5e1;">לא נמצאו מבחנים תואמים לסינון</div>';
            return;
        }

        listEl.innerHTML = filtered.map(ex => {
            const rowCls = ex.status === 'learned' ? 'st-learned' : (ex.status === 'review' ? 'st-review' : 'st-unlearned');
            const badge = ex.status === 'learned'
                ? '<span class="cp-exam-mood-badge st-learned">✓ נלמד</span>'
                : (ex.status === 'review'
                    ? '<span class="cp-exam-mood-badge st-review">★ לחזרה</span>'
                    : '<span class="cp-exam-mood-badge st-unlearned">✕ לא נלמד</span>');
            const poolTag = EXAMS_CONFIG.pools.length > 1
                ? `<span style="font-size:0.62rem; font-weight:800; color:#0f766e; background:#ccfbf1; padding:1px 6px; border-radius:9999px;">${ex.poolId}</span>`
                : '';
            const exHref = getExamHref(ex);
            return `
                <div class="cp-subtab-row ${rowCls}" data-exam-row="${ex.id}">
                    <a href="${exHref}" style="flex:1; min-width:0; text-decoration:none; color:#0f172a; display:flex; flex-direction:column; gap:2px;">
                        <span style="font-size:0.78rem; font-weight:800; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${ex.title}</span>
                        <span style="display:flex; align-items:center; gap:6px; font-size:0.66rem; color:#475569; font-weight:700;">
                            ${poolTag}
                            <span>${ex.qCount} שאלות</span>
                        </span>
                    </a>
                    <div class="cp-exam-seg" data-cur="${ex.status}">
                        <span class="cp-exam-seg-thumb" aria-hidden="true"></span>
                        <button type="button" class="cp-exam-st-btn" data-exam-key="${ex.statusKey}" data-exam-id="${ex.id}" data-status="not_learned" title="לא נלמד">✕</button>
                        <button type="button" class="cp-exam-st-btn" data-exam-key="${ex.statusKey}" data-exam-id="${ex.id}" data-status="review" title="לחזרה בהמשך">★</button>
                        <button type="button" class="cp-exam-st-btn" data-exam-key="${ex.statusKey}" data-exam-id="${ex.id}" data-status="learned" title="נלמד">✓</button>
                    </div>
                </div>
            `;
        }).join('');

        listEl.querySelectorAll('.cp-exam-st-btn').forEach(btn => {
            btn.addEventListener('click', function (ev) {
                ev.preventDefault();
                ev.stopPropagation();
                const exId = btn.getAttribute('data-exam-id');
                const nextRaw = btn.getAttribute('data-status');
                const nextNorm = nextRaw === 'learned' ? 'learned' : (nextRaw === 'review' ? 'review' : 'unlearned');
                saveExamStatusForKey(btn.getAttribute('data-exam-key'), exId, nextRaw);
                // Animate sliding pill + row atmospheric mood shift immediately before updating stats!
                const seg = btn.closest('.cp-exam-seg');
                const row = btn.closest('.cp-subtab-row');
                triggerStatusFX(btn, nextNorm);
                if (seg) {
                    seg.setAttribute('data-cur', nextNorm);
                    seg.classList.remove('just-changed');
                    void seg.offsetWidth;
                    seg.classList.add('just-changed');
                }
                if (row) {
                    row.classList.remove('st-unlearned', 'st-review', 'st-learned', 'cp-mood-anim');
                    row.classList.add('st-' + nextNorm, 'cp-mood-anim');
                    const badgeEl = row.querySelector('.cp-exam-mood-badge');
                    if (badgeEl) {
                        badgeEl.className = 'cp-exam-mood-badge st-' + nextNorm;
                        badgeEl.textContent = nextNorm === 'learned' ? '✓ נלמד' : (nextNorm === 'review' ? '★ לחזרה' : '✕ לא נלמד');
                    }
                }
                setTimeout(() => {
                    renderExamsModalContent(false);
                    updateModeToggleCounts();
                }, 310);
            });
        });
    }

    function renderExamsModalContent(animateFromZero) {
        const eStats = computeExamStats();
        const svg = document.getElementById('cp-exam-ring-svg');
        if (!svg) return;

        const legL = document.getElementById('cp-exam-legend-learned');
        const legR = document.getElementById('cp-exam-legend-review');
        const legU = document.getElementById('cp-exam-legend-unlearned');
        if (legL) legL.textContent = 'נלמד: ' + eStats.totalLearned;
        if (legR) legR.textContent = 'לחזרה: ' + eStats.totalReview;
        if (legU) legU.textContent = 'לא נלמד: ' + eStats.totalUnlearned;

        // Multi-pool pills (e.g., 20604)
        const poolPillsEl = document.getElementById('cp-exam-pool-pills');
        if (poolPillsEl && EXAMS_CONFIG.pools.length > 1) {
            poolPillsEl.innerHTML =
                `<button type="button" class="cp-pool-pill ${modalSelectedPool === 'all' ? 'active' : ''}" data-pool="all">הכל <span dir="ltr">(${EXAMS_CONFIG.exams.length})</span></button>` +
                EXAMS_CONFIG.pools.map(p => {
                    const cnt = EXAMS_CONFIG.exams.filter(x => x.poolId === p.id).length;
                    return `<button type="button" class="cp-pool-pill ${modalSelectedPool === p.id ? 'active' : ''}" data-pool="${p.id}">${p.label} <span dir="ltr">(${cnt})</span></button>`;
                }).join('');
            poolPillsEl.querySelectorAll('.cp-pool-pill').forEach(pill => {
                pill.addEventListener('click', function () {
                    modalSelectedPool = pill.getAttribute('data-pool') || 'all';
                    modalSelectedYear = null;
                    modalHoveredYear = null;
                    renderExamsModalContent(true);
                });
            });
        }

        document.querySelectorAll('.cp-exam-filter-btn').forEach(btn => {
            const f = btn.getAttribute('data-exam-filter');
            const isSel = f === modalExamFilter;
            btn.style.background = isSel ? '#0f766e' : '#ffffff';
            btn.style.color = isSel ? '#ffffff' : '#334155';
            btn.style.borderColor = isSel ? '#0f766e' : '#cbd5e1';
        });

        const yearPillsEl = document.getElementById('cp-exam-year-pills');
        if (yearPillsEl) {
            yearPillsEl.innerHTML =
                `<button type="button" class="cp-exam-year-pill ${!modalSelectedYear ? 'active' : ''}" data-year="">הכל <span dir="ltr">(${eStats.totalExams})</span></button>` +
                eStats.yearStats.map(ys =>
                    `<button type="button" class="cp-exam-year-pill ${modalSelectedYear === ys.year ? 'active' : ''}" data-year="${ys.year}">${ys.label} <span dir="ltr">(${ys.learned}/${ys.total})</span></button>`
                ).join('');
            yearPillsEl.querySelectorAll('.cp-exam-year-pill').forEach(pill => {
                pill.addEventListener('click', function () {
                    const y = pill.getAttribute('data-year');
                    modalSelectedYear = y ? y : null;
                    renderExamsModalContent(false);
                });
            });
        }

        const cx = 180, cy = 180, r = 132, labelR = 166;
        const count = eStats.yearStats.length || 1;
        const spanDeg = 360 / count;
        const microGap = count === 1 ? 0 : 1.2;
        const drawSpan = Math.max(1, spanDeg - microGap);
        const arcLen = (drawSpan / 360) * (2 * Math.PI * r);

        let defsHtml = `
            <defs>
                <linearGradient id="cp-exam-teal-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stop-color="#2dd4bf"/>
                    <stop offset="50%" stop-color="#10b981"/>
                    <stop offset="100%" stop-color="#047857"/>
                </linearGradient>
            </defs>
            <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#e2e8f0" stroke-width="24"></circle>
        `;

        let segsHtml = '';
        let dividersHtml = '';
        eStats.yearStats.forEach((yStat, idx) => {
            const rawStart = idx * spanDeg;
            const startAngle = rawStart + microGap / 2;
            const endAngle = startAngle + Math.min(359.5, drawSpan);
            const midAngle = rawStart + spanDeg / 2;

            const d = describeArc(cx, cy, r, startAngle, endAngle);
            const hitD = describeArc(cx, cy, r, rawStart + 0.1, rawStart + Math.min(359.5, spanDeg - 0.1));
            const labelPos = polarToCartesian(cx, cy, labelR, midAngle);
            if (count > 1) {
                const innerTick = polarToCartesian(cx, cy, r - 12.5, rawStart);
                const outerTick = polarToCartesian(cx, cy, r + 12.5, rawStart);
                dividersHtml += `<line x1="${innerTick.x.toFixed(1)}" y1="${innerTick.y.toFixed(1)}" x2="${outerTick.x.toFixed(1)}" y2="${outerTick.y.toFixed(1)}" stroke="rgba(255,255,255,0.88)" stroke-width="1.8" pointer-events="none"></line>`;
            }

            const targetOffset = arcLen * (1 - yStat.percent / 100);
            const reviewRatio = yStat.total ? Math.min(1, ((yStat.learned || 0) + yStat.review) / yStat.total) : 0;
            const reviewTargetOffset = arcLen * (1 - reviewRatio);
            const isActive = (modalHoveredYear || modalSelectedYear) === yStat.year;
            const shortLbl = yStat.label.length > 10 ? yStat.label.split(' ')[0] : yStat.label;

            segsHtml += `
                <g class="cp-seg-group ${isActive ? 'active' : ''}" data-year="${yStat.year}">
                    <path class="cp-seg-hover-halo" d="${d}"></path>
                    <path class="cp-seg-track-tint" d="${d}"></path>
                    ${yStat.review > 0 ? `
                        <path class="cp-seg-review" d="${d}"
                            stroke-dasharray="${arcLen.toFixed(2)}"
                            stroke-dashoffset="${animateFromZero ? arcLen.toFixed(2) : reviewTargetOffset.toFixed(2)}"
                            data-target-offset="${reviewTargetOffset.toFixed(2)}"></path>
                    ` : ''}
                    <path class="cp-seg-fill" d="${d}"
                        stroke="url(#cp-exam-teal-grad)"
                        stroke-dasharray="${arcLen.toFixed(2)}"
                        stroke-dashoffset="${animateFromZero ? arcLen.toFixed(2) : targetOffset.toFixed(2)}"
                        data-target-offset="${targetOffset.toFixed(2)}"
                        data-arc-len="${arcLen.toFixed(2)}"
                        style="${yStat.percent === 0 ? 'opacity:0;' : ''}"></path>
                    <path class="cp-seg-hit" d="${hitD}"></path>
                    <text class="cp-seg-label" style="font-size:${count > 16 ? '8.5' : '10'}px;" x="${labelPos.x.toFixed(1)}" y="${labelPos.y.toFixed(1)}">
                        ${shortLbl}
                    </text>
                </g>
            `;
        });

        svg.innerHTML = defsHtml + segsHtml + dividersHtml;

        if (animateFromZero) {
            requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                    svg.querySelectorAll('.cp-seg-fill, .cp-seg-review').forEach((pathEl, i) => {
                        const target = pathEl.getAttribute('data-target-offset');
                        setTimeout(() => { pathEl.style.strokeDashoffset = target; }, i * 30);
                    });
                });
            });
        }

        svg.querySelectorAll('.cp-seg-group').forEach(group => {
            const yr = group.getAttribute('data-year');
            group.addEventListener('mouseenter', function () {
                if (modalHoveredYear === yr) return;
                modalHoveredYear = yr;
                renderExamCenterHub(eStats, yr);
                renderExamsListOnly();
                updateExamRingClasses(yr);
            });
            group.addEventListener('click', function () {
                modalSelectedYear = (modalSelectedYear === yr) ? null : yr;
                renderExamsModalContent(false);
            });
        });

        const stage = document.getElementById('cp-exam-ring-stage');
        if (stage) {
            stage.onmouseleave = function () {
                modalHoveredYear = null;
                renderExamCenterHub(eStats, modalSelectedYear);
                renderExamsListOnly();
                updateExamRingClasses(modalSelectedYear);
            };
        }

        renderExamCenterHub(eStats, modalHoveredYear || modalSelectedYear);
        renderExamsListOnly();
    }

    function openProgressModal() {
        ensureProgressModal();
        const state = loadState();
        if (!modalSelectedUnitId && state.lastVisited && state.lastVisited.type !== 'exam' && state.lastVisited.unitId) {
            modalSelectedUnitId = state.lastVisited.unitId;
        }
        const backdrop = document.getElementById('cp-progress-modal-backdrop');
        backdrop.classList.add('open');
        updateModeToggleCounts();
        switchModalMode(modalMode, true);
    }

    function closeProgressModal() {
        const backdrop = document.getElementById('cp-progress-modal-backdrop');
        if (backdrop) backdrop.classList.remove('open');
        modalHoveredUnitId = null;
        modalHoveredYear = null;
    }

    function renderCenterHub(stats, focusedUnitId) {
        const waveFill = document.getElementById('cp-center-wave-fill');
        const centerContent = document.getElementById('cp-center-content');
        if (!waveFill || !centerContent) return;

        if (focusedUnitId) {
            const uStat = stats.unitStats.find(s => s.unit.id === focusedUnitId);
            if (uStat) {
                const visualPct = uStat.percent === 0 ? 0 : Math.max(12, uStat.percent);
                waveFill.style.setProperty('--cp-center-pct', visualPct + '%');
                centerContent.innerHTML = `
                    <span style="font-size:0.72rem; font-weight:900; color:#0284c7; background:rgba(224,242,254,0.92); padding:2px 9px; border-radius:9999px;">
                        ${uStat.unit.shortLabel}
                    </span>
                    <span style="font-size:2rem; font-weight:900; color:#065f46; line-height:1.05; margin-top:2px; text-shadow:0 1px 6px rgba(255,255,255,0.9);">
                        ${uStat.percent}%
                    </span>
                    <span style="font-size:0.7rem; font-weight:800; color:#334155; line-height:1.2; max-width:144px; text-shadow:0 1px 4px rgba(255,255,255,0.9);">
                        ${uStat.learned} מתוך ${uStat.total} תתי-פרקים
                    </span>
                    ${uStat.review > 0 ? `<span style="font-size:0.65rem; font-weight:800; color:#b45309;">🔖 ${uStat.review} לחזרה</span>` : ''}
                `;
                return;
            }
        }

        const overallVisual = stats.overallPercent === 0 ? 0 : Math.max(12, stats.overallPercent);
        waveFill.style.setProperty('--cp-center-pct', overallVisual + '%');
        centerContent.innerHTML = `
            <span style="font-size:0.68rem; font-weight:900; color:#0f766e;">התקדמות כוללת</span>
            <span style="font-size:2.1rem; font-weight:900; color:#065f46; line-height:1.05; text-shadow:0 1px 6px rgba(255,255,255,0.9);">
                ${stats.overallPercent}%
            </span>
            <span style="font-size:0.72rem; font-weight:800; color:#334155; text-shadow:0 1px 4px rgba(255,255,255,0.9);">
                ${stats.totalLearned} / ${stats.totalTabs} הושלמו
            </span>
        `;
    }

    function renderProgressModalContent(animateFromZero) {
        const state = loadState();
        const stats = computeStats(state);
        const autoMarkToggle = document.getElementById('cp-setting-automark');
        if (autoMarkToggle) autoMarkToggle.checked = state.settings.autoMarkOnNext;
        const svg = document.getElementById('cp-ring-svg');
        if (!svg) return;

        const legL = document.getElementById('cp-legend-learned');
        const legR = document.getElementById('cp-legend-review');
        const legU = document.getElementById('cp-legend-unlearned');
        if (legL) legL.textContent = 'נלמד: ' + stats.totalLearned;
        if (legR) legR.textContent = 'לחזרה: ' + stats.totalReview;
        if (legU) legU.textContent = 'לא נלמד: ' + stats.totalUnlearned;

        const cx = 180, cy = 180, r = 132, labelR = 166;
        const count = stats.unitStats.length;
        const spanDeg = 360 / count;
        const microGap = 1.2;
        const drawSpan = spanDeg - microGap;
        const arcLen = (drawSpan / 360) * (2 * Math.PI * r);

        let defsHtml = `
            <defs>
                <linearGradient id="cp-emerald-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stop-color="#34d399"/>
                    <stop offset="50%" stop-color="#10b981"/>
                    <stop offset="100%" stop-color="#059669"/>
                </linearGradient>
            </defs>
            <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#e2e8f0" stroke-width="24"></circle>
        `;

        let segsHtml = '';
        let dividersHtml = '';

        stats.unitStats.forEach((uStat, idx) => {
            const rawStart = idx * spanDeg;
            const startAngle = rawStart + microGap / 2;
            const endAngle = startAngle + drawSpan;
            const midAngle = rawStart + spanDeg / 2;

            const d = describeArc(cx, cy, r, startAngle, endAngle);
            const hitD = describeArc(cx, cy, r, rawStart + 0.1, rawStart + spanDeg - 0.1);
            const labelPos = polarToCartesian(cx, cy, labelR, midAngle);

            const innerTick = polarToCartesian(cx, cy, r - 12.5, rawStart);
            const outerTick = polarToCartesian(cx, cy, r + 12.5, rawStart);
            dividersHtml += `<line x1="${innerTick.x.toFixed(1)}" y1="${innerTick.y.toFixed(1)}" x2="${outerTick.x.toFixed(1)}" y2="${outerTick.y.toFixed(1)}" stroke="rgba(255,255,255,0.88)" stroke-width="1.8" pointer-events="none"></line>`;

            const targetOffset = arcLen * (1 - uStat.percent / 100);
            const reviewRatio = uStat.total ? Math.min(1, ((uStat.learned || 0) + uStat.review) / uStat.total) : 0;
            const reviewTargetOffset = arcLen * (1 - reviewRatio);
            const isActive = (modalHoveredUnitId || modalSelectedUnitId) === uStat.unit.id;

            segsHtml += `
                <g class="cp-seg-group ${isActive ? 'active' : ''}" data-unit-id="${uStat.unit.id}">
                    <path class="cp-seg-hover-halo" d="${d}"></path>
                    <path class="cp-seg-track-tint" d="${d}"></path>
                    ${uStat.review > 0 ? `
                        <path class="cp-seg-review" d="${d}"
                            stroke-dasharray="${arcLen.toFixed(2)}"
                            stroke-dashoffset="${animateFromZero ? arcLen.toFixed(2) : reviewTargetOffset.toFixed(2)}"
                            data-target-offset="${reviewTargetOffset.toFixed(2)}"></path>
                    ` : ''}
                    <path class="cp-seg-fill" d="${d}"
                        stroke="url(#cp-emerald-grad)"
                        stroke-dasharray="${arcLen.toFixed(2)}"
                        stroke-dashoffset="${animateFromZero ? arcLen.toFixed(2) : targetOffset.toFixed(2)}"
                        data-target-offset="${targetOffset.toFixed(2)}"
                        data-arc-len="${arcLen.toFixed(2)}"
                        style="${uStat.percent === 0 ? 'opacity:0;' : ''}"></path>
                    <path class="cp-seg-hit" d="${hitD}"></path>
                    <text class="cp-seg-label" x="${labelPos.x.toFixed(1)}" y="${labelPos.y.toFixed(1)}">
                        ${uStat.unit.shortLabel}
                    </text>
                </g>
            `;
        });

        svg.innerHTML = defsHtml + segsHtml + dividersHtml;

        if (animateFromZero) {
            requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                    svg.querySelectorAll('.cp-seg-fill, .cp-seg-review').forEach((pathEl, i) => {
                        const target = pathEl.getAttribute('data-target-offset');
                        setTimeout(() => {
                            pathEl.style.strokeDashoffset = target;
                        }, i * 50);
                    });
                });
            });
        }

        svg.querySelectorAll('.cp-seg-group').forEach(group => {
            const uid = group.getAttribute('data-unit-id');
            group.addEventListener('mouseenter', function () {
                if (modalHoveredUnitId === uid) return;
                modalHoveredUnitId = uid;
                renderCenterHub(stats, uid);
                renderInspectorPanel(state, stats, uid);
                updateActiveRingClasses(uid);
            });
            group.addEventListener('click', function () {
                modalSelectedUnitId = (modalSelectedUnitId === uid) ? null : uid;
                renderCenterHub(stats, modalSelectedUnitId);
                renderInspectorPanel(state, stats, modalSelectedUnitId);
                updateActiveRingClasses(modalSelectedUnitId);
            });
        });

        svg.onmouseleave = function () {
            modalHoveredUnitId = null;
            renderCenterHub(stats, modalSelectedUnitId);
            renderInspectorPanel(state, stats, modalSelectedUnitId);
            updateActiveRingClasses(modalSelectedUnitId);
        };

        renderCenterHub(stats, modalHoveredUnitId || modalSelectedUnitId);
        renderInspectorPanel(state, stats, modalHoveredUnitId || modalSelectedUnitId);
    }

    function updateActiveRingClasses(activeUnitId) {
        const svg = document.getElementById('cp-ring-svg');
        if (!svg) return;
        svg.querySelectorAll('.cp-seg-group').forEach(g => {
            const uid = g.getAttribute('data-unit-id');
            g.classList.toggle('active', uid === activeUnitId);
        });
    }


    function triggerStatusFX(_anchorEl, status) {
        try {
            if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
            if (window.__cpFxRaf) { cancelAnimationFrame(window.__cpFxRaf); window.__cpFxRaf = 0; }
            document.querySelectorAll('.cp-fx-layer').forEach(el => el.remove());

            const layer = document.createElement('div');
            layer.className = 'cp-fx-layer';
            document.body.appendChild(layer);

            const W = window.innerWidth;
            const H = window.innerHeight;
            const backdrop = document.getElementById('cp-progress-modal-backdrop');
            const card = document.getElementById('cp-progress-modal-card');
            let leftMin = 22, leftMax = Math.max(70, Math.round(W * 0.13));
            let rightMin = Math.min(W - 70, Math.round(W * 0.87)), rightMax = W - 22;
            if (backdrop && backdrop.classList.contains('open') && card) {
                const cr = card.getBoundingClientRect();
                if (cr.left > 76) leftMax = Math.round(cr.left - 24);
                if (W - cr.right > 76) rightMin = Math.round(cr.right + 24);
            }

            const palettes = {
                learned:   ['🥳', '🏆', '🚀', '😎', '🌟', '🎉', '👑', '💯'],
                review:    ['⭐', '🤓', '💡', '🧐', '📌', '🔔', '✨', '🧠'],
                unlearned: ['🥲', '💧', '😅', '🙈', '🫠', '🫣', '😬', '🤷']
            };
            const slogans = {
          "learned": [
                    "אלוף! עוד צעד ל-100! 🏆",
                    "נלמד ונקלט! 💪",
                    "יאללה, בכיס! 🚀",
                    "עבודה מושלמת! ✨",
                    "פשוט מדהים! ממשיכים ככה! 🌟",
                    "בואנה, אתה טס! ✈️",
                    "ככה נראית שליטה בחומר! 👑",
                    "V אחד קטן לסטודנט, קפיצה גדולה לציון! 💯",
                    "נקלט במערכת! הלאה! 😎",
                    "איזה כיף לסמן את זה! 🎯",
                    "חומר זה? כבר לא מאיים עליך! 🔥",
                    "המרצה היה גאה בך! 👏",
                    "מוח משודרג לגרסה הבאה! 🧠",
                    "הקפה של היום השתלם רשמית! ☕",
                    "ממ\"ן? בחינה? שיביאו! 🥊",
                    "לא רק למדת — הבנת כמו גדול! 🎓",
                    "אמא שלך התקשרה, אמרה שהיא גאה! 📞",
                    "חתיכת נחת! שגר עוד אחד! 🎉",
                    "תגיד לחומר שיארוז, הוא סיים כאן! 🧳",
                    "עברת את זה כמו חמאה חמה! 🧈",
                    "יש לך כוח-על חדש: שקט נפשי! 😌",
                    "אלגנטי, נקי, ושייך לך! 💎",
                    "סטטוס: מחשבון אנושי בפעולה! ⚡",
                    "בום! הוכחת שהחומר כן נכנע! 💥",
                    "שיא עולם חדש בלגבור על דחיינות! 🥇",
                    "הדף הירוק הזה עושה חיוך לכולם! 💚",
                    "סיכום, הבנה, ניצחון. נקסט! 🏁",
                    "לפנתאון! עוד יחידה מאחוריך! 🏛️",
                    "אין דבר העומד בפני כוח הרצון (וקצת קפאין)! ☕",
                    "וואו, אפילו המחשב התרשם! 💻",
                    "ננעל ב-RAM וב-SSD לצמיתות! 💾",
                    "אם היו מחלקים מדליה על התמדה — היא שלך! 🎖️",
                    "פחות דאגה אחת לפני המבחן! 🍃",
                    "הולך חלק כמו קוד שמתקמפל בפעם הראשונה! 🙌",
                    "מוכנות למבחן +1! תמשיך לדהור! 📈",
                    "הגרף שלך נראה כמו ביטקוין ב-2021! 📊",
                    "לא נפל כאן פירור של אי-הבנה! 🍰",
                    "הזיעה הפכה לירוק. רגע מרגש! 🥲",
                    "היי, אתה ממש טוב בזה! 🌈",
                    "עוד לבנה בחומה של התואר! 🧱",
                    "כשהבחינה תראה את הנושא הזה, היא תתחרט! 😈",
                    "בראבו! עבר את מבחן ההיגיון והנפש! 🥳",
                    "העתיד שלך חייך עכשיו בקטנה! 😊",
                    "מחקת את סימן השאלה והפכת לסימן קריאה! ❗",
                    "אין קיצורי דרך — רק אתה מפרק שלב-שלב! 🛠️",
                    "תפס מקום של כבוד ב\"אני יודע את זה\"! 🛋️",
                    "יש ירוק ברמזור — סע בזהירות לאקסלנסי! 🚦",
                    "נשבע שזה נראה הרבה יותר מפחיד לפני שעה! 😂",
                    "ניצחון קטן שמצטבר לציון ענק! 🏆",
                    "אתה על גל — אל תרד מהגלשן! 🏄",
                    "מ.ש.ל.! (מה שהסטודנט למד!) 📜",
                    "אין מה להגיד, הראש עובד שעות נוספות! ⚙️"
          ],
          "review": [
                    "מסומן לחזרה — חשוב! ⭐",
                    "נחזור לזה ונפצח! 💡",
                    "פוקוס על זה בהמשך! 🤓",
                    "סומן במעודפים של המוח! 🧠",
                    "כדאי להעיף עוד מבט לפני המבחן! 👀",
                    "שומר מקום של כבוד לחזרה! 📌",
                    "רגע לפני הבחינה — יושבים על זה! ⏰",
                    "נקודה חשובה ששווה עוד סיבוב! 🔁",
                    "פצצה מתקתקת של נקודות — לחזור! 💎",
                    "לא שוכחים, חוזרים ומדייקים! 🎯",
                    "חשוד מרכזי להופיע במבחן! 🕵️",
                    "סימן זהב לנושא ששווה זהב! 🏅",
                    "מומלץ בחום: לחזור עם מוח רענן! 🌅",
                    "כמעט סגור — צריך רק ליטוש אחרון! ✨",
                    "המרצים אוהבים לשאול על זה. עין פקוחה! 👁️",
                    "תן לזה להתבשל קצת במוח, ותחזור! 🍲",
                    "הסימון של החכמים: אני יודע שחשוב לחזור! 🦉",
                    "כוכב למען עתיד רגוע יותר באולם הבחינה! 🌟",
                    "כמו קליף-האנגר בנטפליקס — יש המשך! 🍿",
                    "יושב טוב בתור ל\"ניגוב קצוות\"! 🧹",
                    "מלכודת קלאסית בדרך — שומר מרחק! ⚠️",
                    "לא לגמרי זר, לא לגמרי חבר. נעבוד על זה! 🤝",
                    "סיבוב שני יפיל כאן את האסימון! 🪙",
                    "שם סימנייה, כי החומר הזה לא יפתיע אותי! 🔖",
                    "אינטואיציה של סטודנט ותיק: לחזור לכאן! 🧭",
                    "עדיף לחזור פעמיים מלהתבאס פעם אחת! 📝",
                    "טעון חיזוק — שומר ב\"ליגת העל\" של החזרה! 🏆",
                    "חצי הדרך כבר שלך, את החצי השני נטרוף! 🍕",
                    "החלקים הקטנים הם שמביאים את ה-90+! 🔍",
                    "מוכנס רשמית לרשימת ה-VIP למבחן! 🎟️",
                    "זכור: מה שמסומן בצהוב — נשלף ראשון במבחן! 💛",
                    "קריצה קטנה למוח של יום לפני הבחינה! 😉",
                    "בפעם הבאה זה יהיה קל פי שניים! 📈",
                    "לא מתביישים לשמן עוד קצת את הגלגלים! 🔧",
                    "אם היית מציץ בזה עכשיו והיית אומר \"חצי מבין\" — מדויק! 🧐",
                    "שמור בהולד. כשתחזור זה ילחץ קליק! 🖱️",
                    "אזור עתיר ניקוד — לא משאירים סיכוי! 🎰",
                    "תכלס? 80% מהלחץ נעלם כשיש לך רשימת חזרה! 😌",
                    "מעגל החזרה מודה לך על הכנות! 🫶",
                    "זה מסוג הדברים ש\"אני זוכר שבדקתי את זה\"! 🗂️",
                    "פינת המחשבה הטובה: חזור לכאן אחרי הפסקה! ☕",
                    "נקודת תצפית אסטרטגית לקראת מועד א! 🔭",
                    "לא לרוץ הלאה בלי תזכורת — מעולה שסימנת! 🔔",
                    "קח נשימה, סמן כוכב, וחזור כמו נמר! 🐯",
                    "הזהב הכי טוב נמצא כשחופרים עוד פעם! ⛏️",
                    "ממתין לך בחום לסיבוב הניצחון! ☀️",
                    "שים על זה אצבע — זה מה שמפריד בין 80 ל-95! 🚀",
                    "לא מוותרים, רק מארגנים את הקרב! ♟️",
                    "קטע טריקי? אנחנו טריקיים יותר! 🦊",
                    "סימון של מקצוען שיודע איפה לשים את הזמן! ⏳",
                    "חלק ב׳ של הסרט הזה יהיה הרבה יותר טוב! 🎬",
                    "שמח שראית את זה עכשיו ולא במבחן! 🙏"
          ],
          "unlearned": [
                    "אופס... עוד נחזור! 🥲",
                    "לא נורא, זה הבא בתור! 😅",
                    "בקטנה, נכבוש את זה! 💧",
                    "שמור לרגע של השראה! 🫣",
                    "כולנו מתחילים מאיפשהו! 🌱",
                    "אוקיי, הסטטוס הכי כנה שיש! 🙈",
                    "רק שלא יראו המרצים... 😬",
                    "יש לזה את כל הסמסטר! ⏳",
                    "טיפת סבלנות — גם זה ייעלם בירוק! 💧",
                    "מותר לפתוח דף חדש! 🤷",
                    "לא בוכים על חלב שנשפך... רק קצת! 🥲",
                    "המרצה אמר \"זה אינטואיטיבי\" — אני עדיין ממתין! 🪑",
                    "נלמד את זה אחרי הפרק הבא... ב-Netflix! 🍿",
                    "סטטוס רשמי: מכחיש את קיומו בינתיים! 🕶️",
                    "אל תדאג, החומר הזה לא בורח לשום מקום! 🐢",
                    "יש כאן X אדום ואפס שיפוטיות! ❤️",
                    "מודים על האמת: עוד לא נגעתי! ✋",
                    "כל גאון התחיל מאיקס אדום אחד קטן! 🧬",
                    "דמעות קומיות קלות — ויאללה, מחר יום חדש! 🌧️",
                    "גם רומא לא נבנתה בסמסטר אחד! 🏛️",
                    "אם הייתי יכול להפוך את זה למם — הייתי! 🎭",
                    "מסמך זה נשלח ל\"אני של מחר\". בהצלחה לו! 📬",
                    "כנות זו תכונה של אנשים חזקים! 💪",
                    "רשמתי לעצמי: להתמודד עם זה אחרי השינה! 😴",
                    "אל תגיד \"לא למדתי\", תגיד \"ממתין לשלב הפתיחה\"! 🎬",
                    "אפילו ויקיפדיה הייתה לוקחת שנייה לעכל את זה! 🌐",
                    "צעד ראשון להצלחה: לדעת מה עוד לא יודעים! 🗺️",
                    "הטיימר לא התחיל — עדיין חימום! 🏃",
                    "זה פשוט שומר אנרגיה לרגע שתתפוצץ על זה! 🔋",
                    "אם תבהה בזה מספיק זמן, זה ימצמץ ראשון! 👀",
                    "X אחד, אפס דרמה, המון פוטנציאל! ✨",
                    "במבחן? לא, לפני המבחן נמחץ את זה! 🔨",
                    "מוזיקה של כינור קטן ברקע... טוב, די! 🎻",
                    "הפוך אותו לירוק בקרוב ותחגוג כפליים! 🥳",
                    "לפחות זה לא מסומן בטעות כ\"יודע\"! 👌",
                    "הבטיחו שקל. לא אמרו קל למי! 🤔",
                    "עוד דף שמחכה לרגע התהילה שלו! 📖",
                    "בינתיים אני ונושא זה ב\"סטטוס מורכב\"! 💔",
                    "שים קומקום, עשה הפסקה, תן לזה עוד צ׳אנס! 🫖",
                    "היי, העיקר שהמפה אמינה! 🧭",
                    "אין בושה ב-X. יש בושה בלפחד לפתוח! 🚪",
                    "מי שמודה שהוא עוד לא יודע — בדיוק בדרך לדעת! 💡",
                    "נושא בענן ה\"עוד מעט\". תחזית: יתבהר! ⛅",
                    "בוא נגיד שאנחנו עדיין בשלב ההיכרות! 👋",
                    "דילוג טקטי למטרת צבירת תאוצה! 🦘",
                    "אם לא היום, אז מחר. אם לא מחר, אז בשבוע מרתון! 📅",
                    "אלוהי המתמטיקה/מדמ\"ח מבין. אנחנו בעבודה! 🙏",
                    "קצת דמעה בצד, אבל החיוך כבר בדרך! 😢",
                    "עוד משימה אחת שתהיה מספקת בטירוף לסמן V! 🎯",
                    "אל תשפוט את הפרק לפני שסיימת את הקורס! 📚",
                    "מסמך זה שמור במקרר ליום רעב לידע! 🧊",
                    "מצב סוללה: נטען... בקרוב 100%! 🔌"
          ]
            };

            const pool = palettes[status] || palettes.unlearned;
            const pickShuffled = n => {
                const copy = pool.slice().sort(() => Math.random() - 0.5);
                return copy.slice(0, n);
            };
            const sloganList = slogans[status] || slogans.unlearned;
            let chosenSlogan = sloganList[Math.floor(Math.random() * sloganList.length)];
            if (sloganList.length > 1 && chosenSlogan === window.__cpLastSlogan) {
                chosenSlogan = sloganList[(sloganList.indexOf(chosenSlogan) + 1 + Math.floor(Math.random() * (sloganList.length - 1))) % sloganList.length];
            }
            window.__cpLastSlogan = chosenSlogan;

            // Calm WinXP / DVD screensaver physics: ONLY 2-3 gentle emojis per side!
            const perSide = (leftMax - leftMin) < 95 ? 2 : 3;
            const picks = pickShuffled(perSide * 2);
            const sprites = [];

            function spawnLane(minX, maxX, startIdx, count, dirHint) {
                const laneW = Math.max(24, maxX - minX);
                for (let i = 0; i < count; i++) {
                    const el = document.createElement('span');
                    el.className = 'cp-fx-dvd';
                    el.textContent = picks[startIdx + i] || pool[i % pool.length];
                    el.style.opacity = '0';
                    el.style.fontSize = (laneW < 95 ? 26 : 34) + 'px';
                    layer.appendChild(el);
                    const y = H * (0.2 + (0.6 * i) / Math.max(1, count - 1)) + (Math.random() - 0.5) * 40;
                    const x = minX + laneW * (0.25 + Math.random() * 0.5);
                    const speed = 1.05 + Math.random() * 0.75; // gentle & calm!
                    const vx = (dirHint * (0.75 + Math.random() * 0.45)) * speed;
                    const vy = ((Math.random() > 0.5 ? 1 : -1) * (0.65 + Math.random() * 0.55)) * speed;
                    sprites.push({ el, x, y, vx, vy, minX, maxX, minY: 36, maxY: H - 36, rot: 0, spin: (Math.random() - 0.5) * 0.35, pop: 1 });
                }
            }

            spawnLane(leftMin, leftMax, 0, perSide, 1);
            spawnLane(rightMin, rightMax, perSide, perSide, -1);

            // Fade in gently
            requestAnimationFrame(() => { sprites.forEach(s => { s.el.style.opacity = '0.92'; }); });

            // Tasteful mini-slogan pill in the left lane (if there's room)
            const leftW = leftMax - leftMin;
            if (leftW >= 100) {
                const sl = document.createElement('div');
                sl.className = 'cp-fx-slogan st-' + status;
                sl.textContent = chosenSlogan;
                sl.style.left = Math.round(leftMin + leftW / 2) + 'px';
                sl.style.top = Math.round(H * 0.5) + 'px';
                sl.style.setProperty('--cp-slogan-max', Math.min(215, Math.max(115, leftW - 10)) + 'px');
                sl.style.animationDuration = '3600ms';
                layer.appendChild(sl);
            }

            const startTime = performance.now();
            const duration = 3600;
            let fading = false;

            function tick(now) {
                const elapsed = now - startTime;
                sprites.forEach(s => {
                    s.x += s.vx;
                    s.y += s.vy;
                    let bounced = false;
                    if (s.x <= s.minX) { s.x = s.minX; s.vx = Math.abs(s.vx); bounced = true; }
                    else if (s.x >= s.maxX) { s.x = s.maxX; s.vx = -Math.abs(s.vx); bounced = true; }
                    if (s.y <= s.minY) { s.y = s.minY; s.vy = Math.abs(s.vy); bounced = true; }
                    else if (s.y >= s.maxY) { s.y = s.maxY; s.vy = -Math.abs(s.vy); bounced = true; }
                    if (bounced) { s.pop = 1.18; s.spin = -s.spin; }
                    s.pop += (1 - s.pop) * 0.12;
                    s.rot += s.spin;
                    s.el.style.transform = 'translate(' + s.x.toFixed(1) + 'px, ' + s.y.toFixed(1) + 'px) translate(-50%, -50%) rotate(' + s.rot.toFixed(1) + 'deg) scale(' + s.pop.toFixed(2) + ')';
                });

                if (elapsed > duration - 700 && !fading) {
                    fading = true;
                    sprites.forEach(s => { s.el.style.opacity = '0'; });
                }
                if (elapsed < duration && document.body.contains(layer)) {
                    window.__cpFxRaf = requestAnimationFrame(tick);
                } else {
                    window.__cpFxRaf = 0;
                    layer.remove();
                }
            }
            window.__cpFxRaf = requestAnimationFrame(tick);
        } catch (_e) {}
    }

    function renderInspectorPanel(state, stats, activeUnitId) {
        const titleEl = document.getElementById('cp-inspector-title');
        const unitPillsEl = document.getElementById('cp-unit-pills');
        const listEl = document.getElementById('cp-subtabs-list');
        if (!titleEl || !unitPillsEl || !listEl) return;

        document.querySelectorAll('.cp-filter-btn').forEach(btn => {
            const f = btn.getAttribute('data-filter');
            const isSel = f === modalFilter;
            btn.style.background = isSel ? '#0284c7' : '#ffffff';
            btn.style.color = isSel ? '#ffffff' : '#334155';
        });

        unitPillsEl.innerHTML = '';
        const allBtn = document.createElement('button');
        allBtn.type = 'button';
        allBtn.textContent = 'כל הפרקים';
        allBtn.style.cssText = `padding:4px 10px; border-radius:9999px; font-size:0.7rem; font-weight:800; cursor:pointer; border:1px solid ${!activeUnitId ? '#0284c7' : '#cbd5e1'}; background:${!activeUnitId ? '#e0f2fe' : '#fff'}; color:${!activeUnitId ? '#0369a1' : '#475569'};`;
        allBtn.addEventListener('click', () => {
            modalSelectedUnitId = null;
            renderCenterHub(stats, null);
            renderInspectorPanel(state, stats, null);
            updateActiveRingClasses(null);
        });
        unitPillsEl.appendChild(allBtn);

        stats.unitStats.forEach(uStat => {
            const btn = document.createElement('button');
            btn.type = 'button';
            const isSel = activeUnitId === uStat.unit.id;
            btn.textContent = `${uStat.unit.shortLabel} (${uStat.percent}%)`;
            btn.style.cssText = `padding:4px 9px; border-radius:9999px; font-size:0.7rem; font-weight:800; cursor:pointer; border:1px solid ${isSel ? '#10b981' : (uStat.percent === 100 ? '#6ee7b7' : '#cbd5e1')}; background:${isSel ? '#059669' : (uStat.percent === 100 ? '#ecfdf5' : '#fff')}; color:${isSel ? '#fff' : (uStat.percent === 100 ? '#047857' : '#334155')};`;
            btn.addEventListener('click', () => {
                modalSelectedUnitId = uStat.unit.id;
                renderCenterHub(stats, uStat.unit.id);
                renderInspectorPanel(state, stats, uStat.unit.id);
                updateActiveRingClasses(uStat.unit.id);
            });
            unitPillsEl.appendChild(btn);
        });

        const unitsToShow = activeUnitId
            ? stats.unitStats.filter(s => s.unit.id === activeUnitId)
            : stats.unitStats;

        if (activeUnitId && unitsToShow[0]) {
            titleEl.textContent = unitsToShow[0].unit.title;
        } else {
            titleEl.textContent = 'כל פרקי הקורס (' + stats.totalLearned + '/' + stats.totalTabs + ' הושלמו)';
        }

        listEl.innerHTML = '';
        let shownCount = 0;

        unitsToShow.forEach(uStat => {
            const matchingTabs = uStat.unit.tabs.filter(tab => {
                const st = getTabStatus(state, uStat.unit.id, tab.id);
                if (modalFilter === 'all') return true;
                return st === modalFilter;
            });

            if (matchingTabs.length === 0) return;

            if (!activeUnitId) {
                const groupHeader = document.createElement('div');
                groupHeader.style.cssText = 'font-size:0.72rem; font-weight:900; color:#0369a1; margin-top:6px; padding:2px 4px; display:flex; justify-content:space-between;';
                groupHeader.innerHTML = `<span>${uStat.unit.title}</span><span>${uStat.learned}/${uStat.total}</span>`;
                listEl.appendChild(groupHeader);
            }

            matchingTabs.forEach(tab => {
                shownCount++;
                const st = getTabStatus(state, uStat.unit.id, tab.id);
                const row = document.createElement('div');
                row.className = 'cp-subtab-row ' + (st === 'learned' ? 'st-learned' : (st === 'review' ? 'st-review' : 'st-unlearned'));
                row.setAttribute('data-unit-row', uStat.unit.id + ':' + tab.id);

                const statusBadge = st === 'learned'
                    ? '<span class="cp-exam-mood-badge st-learned">✓ נלמד</span>'
                    : st === 'review'
                        ? '<span class="cp-exam-mood-badge st-review">★ לחזרה</span>'
                        : '<span class="cp-exam-mood-badge st-unlearned">✕ לא נלמד</span>';

                row.innerHTML = `
                    <a href="${uStat.unit.file}#${tab.id}" style="flex:1; min-width:0; text-decoration:none; color:#0f172a; display:flex; flex-direction:column; gap:3px;" title="מעבר אל ${tab.label}">
                        <span style="font-size:0.78rem; font-weight:800; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${tab.label}</span>
                    </a>
                    <div class="cp-exam-seg" data-cur="${st}">
                        <span class="cp-exam-seg-thumb" aria-hidden="true"></span>
                        <button type="button" class="cp-unit-st-btn" data-status="unlearned" title="לא נלמד">✕</button>
                        <button type="button" class="cp-unit-st-btn" data-status="review" title="לחזרה בהמשך">★</button>
                        <button type="button" class="cp-unit-st-btn" data-status="learned" title="נלמד">✓</button>
                    </div>
                `;

                row.querySelectorAll('.cp-unit-st-btn').forEach(btn => {
                    btn.addEventListener('click', function (ev) {
                        ev.preventDefault();
                        ev.stopPropagation();
                        const next = btn.getAttribute('data-status') || 'unlearned';
                        setTabStatus(uStat.unit.id, tab.id, next);
                        triggerStatusFX(btn, next);
                        const seg = row.querySelector('.cp-exam-seg');
                        if (seg) {
                            seg.setAttribute('data-cur', next);
                            seg.classList.remove('just-changed');
                            void seg.offsetWidth;
                            seg.classList.add('just-changed');
                        }
                        row.classList.remove('st-unlearned', 'st-review', 'st-learned', 'cp-mood-anim');
                        row.classList.add('st-' + next, 'cp-mood-anim');
                        const badgeEl = row.querySelector('.cp-exam-mood-badge');
                        if (badgeEl) {
                            badgeEl.className = 'cp-exam-mood-badge st-' + next;
                            badgeEl.textContent = next === 'learned' ? '✓ נלמד' : (next === 'review' ? '★ לחזרה' : '✕ לא נלמד');
                        }
                        setTimeout(() => {
                            updateControlHub();
                            renderProgressModalContent(false);
                        }, 310);
                    });
                });

                listEl.appendChild(row);
            });
        });

        if (shownCount === 0) {
            listEl.innerHTML = `
                <div style="text-align:center; padding:1.75rem 1rem; color:#64748b; font-size:0.8rem; font-weight:700; background:rgba(255,255,255,0.7); border-radius:14px; border:1px dashed #cbd5e1;">
                    אין תתי-פרקים תחת סינון זה כרגע.
                </div>
            `;
        }
    }

    // -------------------------------------------------------------------------
    // Chapter Pages (1.html - 7.html): Sidebar Tints + Footer 3-State Bar
    // -------------------------------------------------------------------------
    function refreshChapterUI(unit) {
        const state = loadState();

        let unitLearned = 0;
        let unitReview = 0;
        unit.tabs.forEach(tab => {
            const st = getTabStatus(state, unit.id, tab.id);
            if (st === 'learned') unitLearned++;
            else if (st === 'review') unitReview++;

            const btn = document.getElementById('btn-' + tab.id)
                || document.getElementById('nav-' + tab.id)
                || document.querySelector('aside button[onclick*="showTab(\'' + tab.id + '\')"], aside button[onclick*="switchTab(\'' + tab.id + '\')"], aside button[data-tab="' + tab.id + '"]');
            if (!btn) return;

            btn.classList.remove('cp-nav-learned', 'cp-nav-review');
            let badge = btn.querySelector('.cp-nav-badge');
            if (badge) badge.remove();

            if (st === 'learned') {
                btn.classList.add('cp-nav-learned');
                badge = document.createElement('span');
                badge.className = 'cp-nav-badge cp-nav-badge-learned';
                badge.textContent = '✓';
                badge.title = 'פרק זה סומן כנלמד';
                btn.appendChild(badge);
            } else if (st === 'review') {
                btn.classList.add('cp-nav-review');
                badge = document.createElement('span');
                badge.className = 'cp-nav-badge cp-nav-badge-review';
                badge.textContent = '★';
                badge.title = 'פרק זה סומן לחזרה בהמשך';
                btn.appendChild(badge);
            }
        });

        const barFill = document.getElementById('cp-sidebar-progress-fill');
        const barText = document.getElementById('cp-sidebar-progress-text');
        if (barFill && barText) {
            const pct = unit.tabs.length ? Math.round((unitLearned / unit.tabs.length) * 100) : 0;
            barFill.style.width = pct + '%';
            barText.textContent = `${unitLearned}/${unit.tabs.length} נלמדו (${pct}%)` + (unitReview > 0 ? ` • ${unitReview} לחזרה` : '');
        }

        document.querySelectorAll('.cp-status-bar[data-tab-id]').forEach(bar => {
            const tabId = bar.getAttribute('data-tab-id');
            const st = getTabStatus(state, unit.id, tabId);
            bar.setAttribute('data-cur', st);
            bar.querySelectorAll('.cp-status-btn').forEach(btn => {
                const val = btn.getAttribute('data-status');
                btn.classList.remove('active-learned', 'active-review', 'active-unlearned');
                if (val === st) {
                    btn.classList.add('active-' + st);
                    btn.setAttribute('aria-pressed', 'true');
                } else {
                    btn.setAttribute('aria-pressed', 'false');
                }
            });
        });
    }

    function createStatusBarElement(unit, tabId) {
        const bar = document.createElement('div');
        bar.className = 'cp-status-bar';
        bar.setAttribute('data-tab-id', tabId);
        bar.setAttribute('role', 'group');
        bar.setAttribute('aria-label', 'סטטוס למידת הפרק');

        const options = [
            { value: 'learned', icon: '✓', label: 'נלמד' },
            { value: 'review', icon: '★', label: 'לחזרה בהמשך' },
            { value: 'unlearned', icon: '✕', label: 'לא נלמד' }
        ];

        options.forEach(opt => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'cp-status-btn';
            btn.setAttribute('data-status', opt.value);
            btn.innerHTML = `<span>${opt.icon}</span><span>${opt.label}</span>`;
            btn.addEventListener('click', function (e) {
                e.stopPropagation();
                setTabStatus(unit.id, tabId, opt.value);
                bar.setAttribute('data-cur', opt.value);
                triggerStatusFX(btn, opt.value);
                // Unconditionally hide any redundant outer prevTab()/nextTab() bar sitting outside sections in <main>
        // (e.g. Linear 1 ch.9 / Infi 1 ch.6) when per-section standardized footers are present!
        const mainForOuter = document.querySelector('main');
        if (mainForOuter && mainForOuter.querySelector('.cp-status-bar')) {
            mainForOuter.querySelectorAll('button[onclick*="prevTab("], button[onclick*="nextTab("]').forEach(gBtn => {
                if (!gBtn.closest('section, .tab-content, aside')) {
                    const gBar = gBtn.parentElement;
                    if (gBar && !gBar.classList.contains('cp-fallback-nav-footer') && !gBar.querySelector('.cp-status-bar')) {
                        gBar.style.setProperty('display', 'none', 'important');
                    }
                }
            });
        }
        // Also hook the sidebar "לפרק הבא" link to auto-mark the currently active tab if untouched
        const nextChapterLink = document.getElementById('next-chapter');
        if (nextChapterLink && !nextChapterLink.dataset.cpNextHooked) {
            nextChapterLink.dataset.cpNextHooked = '1';
            nextChapterLink.addEventListener('click', function () {
                const activeSec = document.querySelector('section.tab-content.active, .tab-content.active');
                if (activeSec && activeSec.id) {
                    autoMarkTabIfUntouched(unit.id, activeSec.id);
                }
            }, true);
        }

        refreshChapterUI(unit);
            });
            bar.appendChild(btn);
        });

        return bar;
    }

    function injectChapterControls(unit) {
        const navGroup = document.getElementById('sidebar-group-part-1')
            || document.querySelector('aside .nav-group-header')
            || (document.querySelector('aside .nav-btn') ? document.querySelector('aside .nav-btn').closest('div') : null);
        if (navGroup && !document.getElementById('cp-sidebar-unit-progress')) {
            const card = document.createElement('div');
            card.id = 'cp-sidebar-unit-progress';
            card.innerHTML = `
                <div style="display:flex; align-items:center; justify-content:space-between; gap:6px; margin-bottom:5px;">
                    <span style="font-size:0.68rem; font-weight:900; color:#065f46;">📈 התקדמות ביחידה</span>
                    <span id="cp-sidebar-progress-text" style="font-size:0.66rem; font-weight:800; color:#0f766e;">0/${unit.tabs.length} נלמדו</span>
                </div>
                <div style="width:100%; height:6px; border-radius:9999px; background:#e2e8f0; overflow:hidden;">
                    <div id="cp-sidebar-progress-fill" style="height:100%; width:0%; border-radius:9999px; background:linear-gradient(90deg,#10b981,#34d399); transition:width 0.45s cubic-bezier(0.22,1,0.36,1);"></div>
                </div>
            `;
            navGroup.parentNode.insertBefore(card, navGroup);
        }

        const currentUnitIdx = COURSE_CONFIG.units.findIndex(u => u.id === unit.id);

        function extractTabShortNum(tabObj, fallbackIdx) {
            if (!tabObj) return '';
            const lbl = String(tabObj.label || '');
            const decMatch = lbl.match(/(?:^|[^\d.])(\d{1,2}\.\d{1,2})(?!\d)/);
            if (decMatch) return decMatch[1];
            const simpleMatch = lbl.match(/(?:^|[^\d.])(\d{1,2})\.(?:\s|$)/);
            if (simpleMatch) {
                return /^\d+$/.test(String(unit.id)) ? (unit.id + '.' + simpleMatch[1]) : simpleMatch[1];
            }
            if (/^\d+$/.test(String(unit.id))) {
                return unit.id + '.' + (fallbackIdx + 1);
            }
            return String(fallbackIdx + 1);
        }

        function resolveTargetInfo(ctrl, tabIdx) {
            if (!ctrl) return { dir: null, num: '' };
            const oc = ctrl.getAttribute('onclick') || '';
            const href = ctrl.getAttribute('href') || '';
            const txt = (ctrl.textContent || '').replace(/\s+/g, ' ').trim();

            let dir = null;
            let num = '';

            // 1. Explicit text / arrow / relative handler cues
            const txtNext = ctrl.classList.contains('nav-btn-next') || /הבא|להבא|לחלק הבא|לפרק הבא|המשך ל|למעבר ל|קדימה/.test(txt) || /nextTab\(|stepSubChapter\(\s*1\s*\)/.test(oc);
            const txtPrev = ctrl.classList.contains('nav-btn-prev') || /הקודם|קודם|חזרה ל|לחזרה ל|תחילת הפרק|אחורה/.test(txt) || /prevTab\(|stepSubChapter\(\s*-1\s*\)/.test(oc);

            if (txtNext && !txtPrev) dir = 'next';
            else if (txtPrev && !txtNext) dir = 'prev';

            // 2. Direct tab jump via showTab('id') or switchTab('id')
            const tabCall = oc.match(/(?:showTab|switchTab)\(\s*['"]([^'"]+)['"]\s*\)/);
            if (tabCall) {
                const targetId = tabCall[1];
                const idx = unit.tabs.findIndex(t => t.id === targetId);
                if (idx !== -1) {
                    num = extractTabShortNum(unit.tabs[idx], idx);
                    if (!dir && idx !== tabIdx) {
                        dir = idx > tabIdx ? 'next' : 'prev';
                    }
                }
            }

            // 3. Relative tab handlers
            if (!num && /prevTab\(|stepSubChapter\(\s*-1\s*\)/.test(oc)) {
                const prevIdx = tabIdx > 0 ? tabIdx - 1 : -1;
                num = prevIdx >= 0 ? extractTabShortNum(unit.tabs[prevIdx], prevIdx) : '';
                dir = 'prev';
            }
            if (!num && /nextTab\(|stepSubChapter\(\s*1\s*\)/.test(oc)) {
                const nextIdx = tabIdx < unit.tabs.length - 1 ? tabIdx + 1 : -1;
                num = nextIdx >= 0 ? extractTabShortNum(unit.tabs[nextIdx], nextIdx) : '';
                dir = 'next';
            }

            // 4. Cross-unit link (e.g. href="2.html" or onclick="...('chapter_2.html')")
            if (!num) {
                const fileMatch = (href || oc).match(/([a-zA-Z0-9_\-]+\.html)/i);
                if (fileMatch) {
                    const fname = fileMatch[1].toLowerCase();
                    if (fname !== 'index.html') {
                        const targetUnitIdx = COURSE_CONFIG.units.findIndex(u => u.file.toLowerCase() === fname);
                        if (targetUnitIdx !== -1) {
                            num = String(COURSE_CONFIG.units[targetUnitIdx].id);
                            if (!dir && currentUnitIdx !== -1 && targetUnitIdx !== currentUnitIdx) {
                                dir = targetUnitIdx > currentUnitIdx ? 'next' : 'prev';
                            }
                        }
                    }
                }
            }

            // 5. Arrow character fallback (RTL: ← is Next, → is Prev)
            if (!dir) {
                if (/←/.test(txt) && !/→/.test(txt)) dir = 'next';
                else if (/→/.test(txt) && !/←/.test(txt)) dir = 'prev';
            }

            if (ctrl.disabled) num = '';
            return { dir, num };
        }

        function standardizeButtonText(ctrl, isNext, numStr) {
            if (!ctrl || ctrl.dataset.cpLabelStd) return;
            ctrl.dataset.cpLabelStd = '1';

            const origText = (ctrl.textContent || '').replace(/\s+/g, ' ').trim();
            if (!ctrl.getAttribute('title') && origText) {
                ctrl.setAttribute('title', origText);
            }

            const bgOverlay = ctrl.querySelector('.silver-blue-waves-bg, .silver-waves-bg');
            const bgHtml = bgOverlay ? bgOverlay.outerHTML : '';

            const label = (isNext ? 'לפרק הבא' : 'לפרק הקודם') + (numStr ? (' (' + numStr + ')') : '');
            if (isNext) {
                ctrl.innerHTML = bgHtml + '<span class="relative z-10">' + label + '</span><span class="relative z-10 font-mono" style="margin-right:4px;">←</span>';
            } else {
                ctrl.innerHTML = bgHtml + '<span class="relative z-10 font-mono" style="margin-left:4px;">→</span><span class="relative z-10">' + label + '</span>';
            }
            ctrl.style.whiteSpace = 'nowrap';
            ctrl.style.flexShrink = '0';
        }

        unit.tabs.forEach((tab, tabIdx) => {
            const section = (tab.id === 'main') ? (document.querySelector('main') || document.body) : (document.getElementById(tab.id) || document.getElementById('tab-' + tab.id));
            if (!section) return;

            const candidateFooters = new Set();
            // 1. Explicit semantic footer classes/attributes used across Open University courses
            section.querySelectorAll('[data-nav-footer], .subchapter-nav-bar, .subchapter-nav-row, .sub-nav-footer, .chapter-sub-nav').forEach(el => candidateFooters.add(el));

            // 2. Flex/grid containers holding Prev/Next navigation buttons (not inside top header cards)
            const navBtnSelector = 'button[onclick*="showTab("], button[onclick*="switchTab("], button[onclick*="prevTab("], button[onclick*="nextTab("], button[onclick*="stepSubChapter("], button.nav-btn-prev, button.nav-btn-next, a.nav-btn-prev, a.nav-btn-next, a[href$=".html"]';
            section.querySelectorAll(navBtnSelector).forEach(btn => {
                const txt = (btn.textContent || '').trim();
                const oc = (btn.getAttribute('onclick') || '');
                const isPrevNextBtn = btn.classList.contains('nav-btn-prev') || btn.classList.contains('nav-btn-next') || /הקודם|קודם|הבא|להבא|לחלק הבא|לפרק הבא|תחילת הפרק|ראשית הפרק|ליחידה|המשך ל|למעבר ל|חזרה ל|לחזרה ל|←|→/.test(txt)
                    || /prevTab\(|nextTab\(|stepSubChapter\(/.test(oc);
                if (!isPrevNextBtn) return;

                const parent = btn.parentElement;
                if (!parent || parent === section) return;
                // Skip top header cards that contain headings (h1/h2/h3)
                if (parent.querySelector('h1, h2, h3')) return;

                const cls = parent.className || '';
                const computedDisp = window.getComputedStyle ? window.getComputedStyle(parent).display : '';
                const isLayoutBar = cls.includes('flex') || cls.includes('grid') || cls.includes('subchapter-nav') || cls.includes('sub-nav-footer') || computedDisp === 'flex' || computedDisp === 'grid';
                const hasFooterCue = cls.includes('justify-between') || cls.includes('justify-end') || cls.includes('mt-4') || cls.includes('mt-6') || cls.includes('mt-8') || cls.includes('mt-10') || cls.includes('mt-12') || cls.includes('pt-4') || cls.includes('pt-5') || cls.includes('pt-6') || cls.includes('subchapter-nav') || cls.includes('sub-nav-footer') || cls.includes('border-t');
                if (isLayoutBar && hasFooterCue) {
                    candidateFooters.add(parent);
                }
            });

            // Remove nested inner button-group divs if their parent footer is already in candidateFooters
            const filteredFooters = Array.from(candidateFooters).filter(el => {
                let p = el.parentElement;
                while (p && p !== section) {
                    if (candidateFooters.has(p)) return false;
                    p = p.parentElement;
                }
                return true;
            });

            if (filteredFooters.length > 0) {
                filteredFooters.forEach(footer => {
                    if (footer.querySelector('.cp-status-bar')) return;

                    const rawControls = Array.from(footer.querySelectorAll('button, a')).filter(el => {
                        if (el.classList.contains('cp-status-btn')) return false;
                        const txt = (el.textContent || '').trim();
                        const href = (el.getAttribute('href') || '').toLowerCase();
                        // Keep home/index buttons untouched
                        if (/תפריט ראשי|אינדקס הקורס/.test(txt) || (href === 'index.html' && /🏠/.test(txt))) return false;
                        return true;
                    });

                    let prevCtrl = null, prevNum = '';
                    let nextCtrl = null, nextNum = '';
                    const unclassified = [];

                    rawControls.forEach(ctrl => {
                        const info = resolveTargetInfo(ctrl, tabIdx);
                        if (info.dir === 'next' && !nextCtrl) {
                            nextCtrl = ctrl;
                            nextNum = info.num;
                        } else if (info.dir === 'prev' && !prevCtrl) {
                            prevCtrl = ctrl;
                            prevNum = info.num;
                        } else {
                            unclassified.push({ ctrl, info });
                        }
                    });

                    // 2-button deduction: if one direction was identified and 1 control remains, assign it the opposite direction
                    if (unclassified.length === 1) {
                        const rem = unclassified[0];
                        if (prevCtrl && !nextCtrl) {
                            nextCtrl = rem.ctrl;
                            nextNum = rem.info.num || (tabIdx < unit.tabs.length - 1 ? extractTabShortNum(unit.tabs[tabIdx + 1], tabIdx + 1) : '');
                        } else if (nextCtrl && !prevCtrl) {
                            prevCtrl = rem.ctrl;
                            prevNum = rem.info.num || (tabIdx > 0 ? extractTabShortNum(unit.tabs[tabIdx - 1], tabIdx - 1) : '');
                        }
                    }

                    // Fallback adjacent numbers if enabled control still had empty num
                    if (prevCtrl && !prevCtrl.disabled && !prevNum && tabIdx > 0) {
                        const href = (prevCtrl.getAttribute('href') || '').toLowerCase();
                        if (href !== 'index.html') prevNum = extractTabShortNum(unit.tabs[tabIdx - 1], tabIdx - 1);
                    }
                    if (nextCtrl && !nextCtrl.disabled && !nextNum && tabIdx < unit.tabs.length - 1) {
                        const href = (nextCtrl.getAttribute('href') || '').toLowerCase();
                        if (href !== 'index.html') nextNum = extractTabShortNum(unit.tabs[tabIdx + 1], tabIdx + 1);
                    }

                    // Clean up static span children (keep disabled "תחילת הפרק", hide redundant verbose middle spans)
                    Array.from(footer.children).forEach(child => {
                        if (child.tagName === 'SPAN') {
                            const sTxt = (child.textContent || '').trim();
                            if (/תחילת הפרק/.test(sTxt)) {
                                child.textContent = '→ לפרק הקודם';
                                child.style.whiteSpace = 'nowrap';
                            } else {
                                child.style.display = 'none';
                            }
                        }
                    });

                    if (prevCtrl) {
                        standardizeButtonText(prevCtrl, false, prevNum);
                    }
                    if (nextCtrl) {
                        standardizeButtonText(nextCtrl, true, nextNum);
                        if (!nextCtrl.dataset.cpNextHooked) {
                            nextCtrl.dataset.cpNextHooked = '1';
                            nextCtrl.addEventListener('click', function () {
                                if (autoMarkTabIfUntouched(unit.id, tab.id)) {
                                    refreshChapterUI(unit);
                                }
                            }, true);
                        }
                    }

                    // Build mathematically centered 3-column grid: [Prev] | [Status Bar] | [Next]
                    const prevSlot = document.createElement('div');
                    prevSlot.className = 'cp-footer-slot-prev';
                    const centerSlot = document.createElement('div');
                    centerSlot.className = 'cp-footer-slot-center';
                    const nextSlot = document.createElement('div');
                    nextSlot.className = 'cp-footer-slot-next';

                    let prevTopChild = null;
                    if (prevCtrl) {
                        let cur = prevCtrl;
                        while (cur && cur.parentElement !== footer) cur = cur.parentElement;
                        prevTopChild = cur;
                    }
                    let nextTopChild = null;
                    if (nextCtrl) {
                        let cur = nextCtrl;
                        while (cur && cur.parentElement !== footer) cur = cur.parentElement;
                        nextTopChild = cur;
                    }

                    // Move original Prev/Next controls into their symmetric slots (preserving exact styling & events!)
                    if (prevTopChild && prevTopChild !== nextTopChild) {
                        prevSlot.appendChild(prevTopChild);
                    } else if (prevCtrl) {
                        prevSlot.appendChild(prevCtrl);
                    } else {
                        const phPrev = document.createElement('button');
                        phPrev.type = 'button';
                        phPrev.disabled = true;
                        phPrev.className = 'cp-nav-placeholder';
                        phPrev.innerHTML = '<span style="font-family:monospace;">→</span><span>לפרק הקודם</span>';
                        prevSlot.appendChild(phPrev);
                    }

                    centerSlot.appendChild(createStatusBarElement(unit, tab.id));

                    if (nextTopChild && nextTopChild !== prevTopChild) {
                        nextSlot.appendChild(nextTopChild);
                    } else if (nextCtrl) {
                        nextSlot.appendChild(nextCtrl);
                    } else {
                        const phNext = document.createElement('button');
                        phNext.type = 'button';
                        phNext.disabled = true;
                        phNext.className = 'cp-nav-placeholder';
                        phNext.innerHTML = '<span>לפרק הבא</span><span style="font-family:monospace;">←</span>';
                        nextSlot.appendChild(phNext);
                    }

                    // Hide any leftover empty spacer divs / redundant text spans so only the 3 grid slots participate
                    Array.from(footer.children).forEach(ch => {
                        if (ch !== prevSlot && ch !== centerSlot && ch !== nextSlot) {
                            ch.style.setProperty('display', 'none', 'important');
                        }
                    });

                    footer.classList.add('cp-footer-grid');
                    footer.appendChild(prevSlot);
                    footer.appendChild(centerSlot);
                    footer.appendChild(nextSlot);
                });
            } else {
                // Chapter section genuinely has NO bottom nav bar (e.g. Infi 1 chapter 6):
                // Build a complete single-row bar!
                if (!section.querySelector('.cp-status-bar')) {
                    const tabFn = typeof window.showTab === 'function' ? window.showTab : (typeof window.switchTab === 'function' ? window.switchTab : null);
                    const prevTabObj = tabIdx > 0 ? unit.tabs[tabIdx - 1] : null;
                    const nextTabObj = tabIdx < unit.tabs.length - 1 ? unit.tabs[tabIdx + 1] : null;

                    const wrapper = document.createElement('div');
                    wrapper.className = 'cp-fallback-nav-footer cp-footer-grid';
                    wrapper.style.cssText = 'margin-top:1.5rem; margin-bottom:1.5rem; padding:0.8rem 1.1rem; border-radius:1.15rem; background:linear-gradient(135deg, rgba(224,242,254,0.85) 0%, rgba(240,249,255,0.95) 100%); border:1.5px solid rgba(125,211,252,0.85); box-shadow:0 3px 12px rgba(2,132,199,0.08); display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:0.75rem;';

                    if (unit.tabs.length > 1 && tabFn) {
                        const prevNum = prevTabObj ? extractTabShortNum(prevTabObj, tabIdx - 1) : '';
                        const nextNum = nextTabObj ? extractTabShortNum(nextTabObj, tabIdx + 1) : '';

                        const prevBtn = document.createElement('button');
                        prevBtn.type = 'button';
                        prevBtn.innerHTML = '<span style="font-family:monospace;">→</span><span>לפרק הקודם' + (prevNum ? (' (' + prevNum + ')') : '') + '</span>';
                        prevBtn.style.cssText = 'display:inline-flex; align-items:center; gap:6px; padding:7px 14px; border-radius:9999px; border:1.5px solid #7dd3fc; background:#ffffff; color:#0c4a6e; font-size:0.78rem; font-weight:800; white-space:nowrap; cursor:' + (prevTabObj ? 'pointer' : 'not-allowed') + '; opacity:' + (prevTabObj ? '1' : '0.4') + ';';
                        if (prevTabObj) {
                            prevBtn.title = prevTabObj.label;
                            prevBtn.addEventListener('click', () => tabFn(prevTabObj.id));
                        } else {
                            prevBtn.disabled = true;
                        }

                        const nextBtn = document.createElement('button');
                        nextBtn.type = 'button';
                        nextBtn.innerHTML = '<span>לפרק הבא' + (nextNum ? (' (' + nextNum + ')') : '') + '</span><span style="font-family:monospace;">←</span>';
                        nextBtn.style.cssText = 'display:inline-flex; align-items:center; gap:6px; padding:7px 16px; border-radius:9999px; border:1.5px solid #0284c7; background:linear-gradient(135deg,#0284c7,#2563eb); color:#ffffff; font-size:0.78rem; font-weight:900; white-space:nowrap; box-shadow:0 3px 10px rgba(2,132,199,0.28); cursor:' + (nextTabObj ? 'pointer' : 'not-allowed') + '; opacity:' + (nextTabObj ? '1' : '0.4') + ';';
                        if (nextTabObj) {
                            nextBtn.title = nextTabObj.label;
                            nextBtn.addEventListener('click', () => {
                                if (autoMarkTabIfUntouched(unit.id, tab.id)) {
                                    refreshChapterUI(unit);
                                }
                                tabFn(nextTabObj.id);
                            });
                        } else {
                            nextBtn.disabled = true;
                        }

                        prevBtn.style.justifySelf = 'start';
                        const cBar = createStatusBarElement(unit, tab.id); cBar.style.justifySelf = 'center';
                        nextBtn.style.justifySelf = 'end';
                        wrapper.appendChild(prevBtn);
                        wrapper.appendChild(cBar);
                        wrapper.appendChild(nextBtn);
                    } else {
                        wrapper.style.justifyContent = 'center';
                        wrapper.appendChild(createStatusBarElement(unit, tab.id));
                    }

                    section.appendChild(wrapper);
                    // Hide any redundant shared outer prevTab/nextTab footer bar sitting outside sections in <main>
                    const mainEl = document.querySelector('main');
                    if (mainEl) {
                        mainEl.querySelectorAll('button[onclick*="prevTab("], button[onclick*="nextTab("]').forEach(gBtn => {
                            if (!gBtn.closest('section, .tab-content, aside')) {
                                const gBar = gBtn.parentElement;
                                if (gBar && !gBar.classList.contains('cp-fallback-nav-footer') && !gBar.querySelector('.cp-status-bar')) {
                                    gBar.style.display = 'none';
                                }
                            }
                        });
                    }
                }
            }
        });

        // Unconditionally hide any redundant outer prevTab()/nextTab() bar sitting outside sections in <main>
        // (e.g. Linear 1 ch.9 / Infi 1 ch.6) when per-section standardized footers are present!
        const mainForOuter = document.querySelector('main');
        if (mainForOuter && mainForOuter.querySelector('.cp-status-bar')) {
            mainForOuter.querySelectorAll('button[onclick*="prevTab("], button[onclick*="nextTab("]').forEach(gBtn => {
                if (!gBtn.closest('section, .tab-content, aside')) {
                    const gBar = gBtn.parentElement;
                    if (gBar && !gBar.classList.contains('cp-fallback-nav-footer') && !gBar.querySelector('.cp-status-bar')) {
                        gBar.style.setProperty('display', 'none', 'important');
                    }
                }
            });
        }
        // Also hook the sidebar "לפרק הבא" link to auto-mark the currently active tab if untouched
        const nextChapterLink = document.getElementById('next-chapter');
        if (nextChapterLink && !nextChapterLink.dataset.cpNextHooked) {
            nextChapterLink.dataset.cpNextHooked = '1';
            nextChapterLink.addEventListener('click', function () {
                const activeSec = document.querySelector('section.tab-content.active, .tab-content.active');
                if (activeSec && activeSec.id) {
                    autoMarkTabIfUntouched(unit.id, activeSec.id);
                }
            }, true);
        }

        refreshChapterUI(unit);
    }

    function hookChapterNavigation(unit) {
        ['showTab', 'switchTab'].forEach(fnName => {
            if (typeof window[fnName] === 'function' && !window[fnName].__cpWrapped) {
                const origFn = window[fnName];
                const wrapped = function (tabId) {
                    const res = origFn.apply(this, arguments);
                    if (tabId) {
                        recordLastVisited(unit.id, tabId);
                        try {
                            if (window.history && window.history.replaceState) {
                                window.history.replaceState(null, '', '#' + tabId);
                            }
                        } catch (e) { }
                    }
                    return res;
                };
                wrapped.__cpWrapped = true;
                window[fnName] = wrapped;
            }
        });

        const tabFn = typeof window.showTab === 'function' ? window.showTab : (typeof window.switchTab === 'function' ? window.switchTab : null);
        const hash = (window.location.hash || '').replace(/^#/, '');
        if (hash && unit.tabs.some(t => t.id === hash) && tabFn) {
            setTimeout(() => {
                tabFn(hash);
            }, 30);
        } else {
            const activeSection = document.querySelector('section.tab-content.active, .tab-content.active');
            const initialTabId = (activeSection && activeSection.id && unit.tabs.some(t => t.id === activeSection.id)) ? activeSection.id : unit.tabs[0].id;
            recordLastVisited(unit.id, initialTabId);
        }
    }

    // -------------------------------------------------------------------------
    // Initialization & Cross-Tab Synchronization
    // -------------------------------------------------------------------------
    function initSidebarFlapAlignment() {
        const btn = document.getElementById('sidebar-toggle-btn');
        const aside = document.querySelector('aside');
        if (!btn || !aside) return;

        function sync() {
            const collapsed = document.body.classList.contains('sidebar-collapsed') || aside.classList.contains('collapsed');
            if (collapsed) {
                btn.style.setProperty('right', '0px', 'important');
                return;
            }
            const rect = aside.getBoundingClientRect();
            const w = Math.round(rect.width);
            if (w > 40) {
                btn.style.setProperty('right', w + 'px', 'important');
            }
        }

        sync();
        setTimeout(sync, 120);
        window.addEventListener('resize', sync);

        try {
            const mo = new MutationObserver(sync);
            mo.observe(document.body, { attributes: true, attributeFilter: ['class'] });
            mo.observe(aside, { attributes: true, attributeFilter: ['class', 'style'] });
        } catch (e) { }

        try {
            if (typeof ResizeObserver === 'function') {
                const ro = new ResizeObserver(sync);
                ro.observe(aside);
            }
        } catch (e) { }
    }
    function initDOM() {
        updateThemeIcon();
        injectStyles();

        const currentUnit = getCurrentUnit();
        if (currentUnit) {
            hookChapterNavigation(currentUnit);
            // Defer footer & sidebar flap alignment by one tick so body-end scripts (chapter-nav.js, PL toggleBtn) finish first!
            setTimeout(function () {
                initSidebarFlapAlignment();
                injectChapterControls(currentUnit);
            }, 0);
        } else if (isIndexPage()) {
            renderControlHub();
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initDOM);
    } else {
        initDOM();
    }

    window.addEventListener('storage', function (e) {
        if (e.key === 'site-theme') {
            currentTheme = e.newValue || 'normal';
            applyTheme();
        } else if (e.key === STORAGE_KEY) {
            const currentUnit = getCurrentUnit();
            if (currentUnit) {
                refreshChapterUI(currentUnit);
            } else if (isIndexPage()) {
                updateControlHub();
                updateModeToggleCounts();
                const backdrop = document.getElementById('cp-progress-modal-backdrop');
                if (backdrop && backdrop.classList.contains('open')) {
                    if (modalMode === 'exams') renderExamsModalContent(false);
                    else renderProgressModalContent(false);
                }
            }
        } else if (EXAMS_STATUS_KEYS.includes(e.key) && isIndexPage()) {
            updateModeToggleCounts();
            const backdrop = document.getElementById('cp-progress-modal-backdrop');
            if (backdrop && backdrop.classList.contains('open') && modalMode === 'exams') {
                renderExamsModalContent(false);
            }
        }
    });

    window.CourseProgressTracker = {
        config: COURSE_CONFIG,
        getState: loadState,
        getStats: () => computeStats(loadState()),
        setTabStatus,
        openProgressModal,
        openExamsProgressModal: function () { modalMode = 'exams'; openProgressModal(); },
        getExamStats: computeExamStats
    };
})();
