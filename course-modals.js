/**
 * ==============================================================================
 * course-modals.js — מנוע ההדרכה והפצת הקורס
 * חשבון אינפיניטסימלי 1 (20474) • האוניברסיטה הפתוחה
 * ==============================================================================
 * 1. חלון מדריך ומפת האתר (מוצג אוטומטית בכניסה ראשונה אי-פעם לעמוד הראשי בלבד)
 * 2. חלון שיתוף ומאגר הקורסים (מוצג בעמוד הראשי בלבד החל מ-24 שעות לאחר כניסה ראשונה וכל 5 ימים)
 * מנוהל במלואו באמצעות localStorage ללא איסוף מידע וללא שרת.
 * ==============================================================================
 */

(function () {
    'use strict';

    if (window.__INFI_MODALS_INITIALIZED__) return;
    window.__INFI_MODALS_INITIALIZED__ = true;

    const COURSE_URL = 'https://infi-1.pages.dev/';
    const PORTAL_URL = 'https://all-the-courses.pages.dev/';

    const STORAGE_KEYS = {
        FIRST_VISIT: 'infi_first_visit_timestamp',
        WELCOME_SHOWN: 'infi_welcome_modal_shown',
        SHARE_LAST_SHOWN: 'infi_share_modal_last_shown_timestamp',
        VISIT_COUNT: 'infi_visit_count'
    };

    const ONE_DAY_MS = 24 * 60 * 60 * 1000;
    const FIVE_DAYS_MS = 5 * ONE_DAY_MS;

    let activeWelcomeEscHandler = null;
    let activeShareEscHandler = null;

    function isMainPage() {
        try {
            const pathname = (window.location.pathname || '').toLowerCase().replace(/\\/g, '/');
            if (pathname === '' || pathname === '/' || pathname.endsWith('/')) return true;
            const segments = pathname.split('/').filter(Boolean);
            if (segments.length === 0) return true;
            const lastSegment = segments[segments.length - 1];
            return lastSegment === 'index.html' || lastSegment === 'index.htm' || lastSegment === 'index';
        } catch (e) {
            return false;
        }
    }

    function isStorageAvailable() {
        try {
            const testKey = '__infi_ls_test__';
            localStorage.setItem(testKey, '1');
            localStorage.removeItem(testKey);
            return true;
        } catch (e) {
            return false;
        }
    }

    function injectStyles() {
        if (document.getElementById('infi-modals-styles')) return;

        const styleEl = document.createElement('style');
        styleEl.id = 'infi-modals-styles';
        styleEl.textContent = `
            @keyframes infiFadeInBackdrop {
                from { opacity: 0; }
                to { opacity: 1; }
            }
            @keyframes infiScaleInModal {
                from { opacity: 0; transform: scale(0.94) translateY(16px); }
                to { opacity: 1; transform: scale(1) translateY(0); }
            }
            @keyframes infiToastSlide {
                from { opacity: 0; transform: translate(-50%, -20px); }
                to { opacity: 1; transform: translate(-50%, 0); }
            }

            .infi-backdrop {
                position: fixed;
                inset: 0;
                background: rgba(15, 23, 42, 0.72);
                backdrop-filter: blur(4px);
                -webkit-backdrop-filter: blur(4px);
                z-index: 99999;
                display: flex;
                align-items: center;
                justify-content: center;
                padding: 16px;
                opacity: 0;
                animation: infiFadeInBackdrop 0.25s ease-out forwards;
                font-family: 'Heebo', 'Rubik', system-ui, -apple-system, sans-serif;
                direction: rtl;
                text-align: right;
                box-sizing: border-box;
                -webkit-font-smoothing: antialiased;
                -moz-osx-font-smoothing: grayscale;
            }
            .infi-backdrop * {
                box-sizing: border-box;
            }

            .infi-modal-card {
                position: relative;
                width: 100%;
                background: #ffffff;
                color: #0f172a;
                border: 1.5px solid #bae6fd;
                border-radius: 22px;
                box-shadow: 0 24px 54px -12px rgba(15, 23, 42, 0.42), 0 0 28px rgba(2, 132, 199, 0.22);
                display: flex;
                flex-direction: column;
                max-height: 88vh;
                opacity: 0;
                animation: infiScaleInModal 0.28s cubic-bezier(0.16, 1, 0.3, 1) forwards;
                overflow: hidden;
            }
            .infi-modal-card.welcome-size {
                max-width: 800px;
            }
            .infi-modal-card.share-size {
                max-width: 560px;
            }

            .infi-close-btn {
                position: absolute;
                top: 14px;
                left: 14px;
                width: 36px;
                height: 36px;
                border-radius: 50%;
                background: #f1f5f9;
                border: 1px solid #cbd5e1;
                color: #334155;
                font-size: 17px;
                font-weight: 700;
                line-height: 1;
                cursor: pointer;
                display: flex;
                align-items: center;
                justify-content: center;
                transition: all 0.2s ease;
                z-index: 10;
            }
            .infi-close-btn:hover {
                background: #ef4444;
                color: #ffffff;
                border-color: #ef4444;
                transform: rotate(90deg);
            }

            .infi-header {
                padding: 20px 26px 14px 56px;
                border-bottom: 1px solid #bae6fd;
                background: linear-gradient(180deg, #f0f9ff 0%, #ffffff 100%);
                position: relative;
                flex-shrink: 0;
            }
            .infi-badge {
                display: inline-flex;
                align-items: center;
                gap: 6px;
                padding: 4px 12px;
                border-radius: 9999px;
                font-size: 12.5px;
                font-weight: 800;
                background: #f0f9ff;
                color: #0369a1;
                border: 1px solid #bae6fd;
                margin-bottom: 8px;
            }
            .infi-title {
                margin: 0 0 4px 0;
                font-size: 20px;
                font-weight: 900;
                color: #0369a1;
                line-height: 1.3;
            }
            .infi-subtitle {
                margin: 0;
                font-size: 13.5px;
                color: #475569;
                line-height: 1.45;
            }

            .infi-body {
                padding: 18px 26px;
                overflow-y: auto;
                -webkit-overflow-scrolling: touch;
                flex-grow: 1;
            }

            .infi-guide-card {
                background: linear-gradient(135deg, #f0f9ff 0%, #ffffff 100%);
                border: 1px solid #bae6fd;
                border-radius: 14px;
                padding: 14px 16px;
                margin-bottom: 16px;
            }
            .infi-guide-title {
                font-size: 14.5px;
                font-weight: 800;
                color: #0369a1;
                margin-bottom: 4px;
                display: flex;
                align-items: center;
                gap: 8px;
            }
            .infi-guide-text {
                font-size: 13.5px;
                color: #334155;
                line-height: 1.55;
                margin: 0;
            }

            .infi-acc-container {
                display: flex;
                flex-direction: column;
                gap: 10px;
                margin-bottom: 10px;
            }
            .infi-acc-item {
                border: 1.5px solid #e2e8f0;
                background: #ffffff;
                border-radius: 14px;
                transition: border-color 0.2s ease, box-shadow 0.2s ease, background-color 0.2s ease;
                overflow: hidden;
                flex-shrink: 0;
            }
            .infi-acc-item:hover {
                border-color: #bae6fd;
                background: #f0f9ff;
                box-shadow: 0 4px 14px rgba(2, 132, 199, 0.16);
            }
            .infi-acc-item.open {
                border-color: #0284c7;
                box-shadow: 0 4px 18px rgba(2, 132, 199, 0.18);
                background: #ffffff;
            }
            .infi-acc-header {
                width: 100%;
                background: none;
                border: none;
                padding: 13px 16px;
                display: flex;
                align-items: center;
                justify-content: space-between;
                cursor: pointer;
                text-align: right;
                gap: 12px;
                font-family: inherit;
            }
            .infi-acc-header-left {
                display: flex;
                align-items: center;
                gap: 12px;
                flex: 1;
                min-width: 0;
            }
            .infi-acc-icon {
                font-size: 20px;
                width: 38px;
                height: 38px;
                border-radius: 10px;
                background: #f0f9ff;
                border: 1px solid #bae6fd;
                display: flex;
                align-items: center;
                justify-content: center;
                flex-shrink: 0;
            }
            .infi-acc-header-text {
                flex: 1;
                min-width: 0;
            }
            .infi-acc-name {
                font-size: 14.5px;
                font-weight: 800;
                color: #0f172a;
                line-height: 1.35;
                margin-bottom: 2px;
            }
            .infi-acc-item.open .infi-acc-name {
                color: #0369a1;
            }
            .infi-acc-snippet {
                font-size: 12.5px;
                color: #64748b;
                line-height: 1.4;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
            }
            .infi-acc-chevron {
                font-size: 12px;
                color: #94a3b8;
                width: 28px;
                height: 28px;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                transition: transform 0.25s ease, color 0.2s ease, background 0.2s ease;
                flex-shrink: 0;
            }
            .infi-acc-item.open .infi-acc-chevron {
                transform: rotate(180deg);
                color: #0284c7;
                background: #f0f9ff;
            }

            .infi-acc-content {
                display: none;
                padding: 0 18px 16px 18px;
                animation: infiFadeInBackdrop 0.2s ease-out forwards;
            }
            .infi-acc-item.open .infi-acc-content {
                display: block;
            }
            .infi-acc-desc {
                font-size: 13.5px;
                color: #0f172a;
                line-height: 1.65;
                padding-top: 12px;
                border-top: 1px dashed #bae6fd;
            }
            .infi-acc-desc code {
                background: #f1f5f9;
                padding: 1px 5px;
                border-radius: 5px;
                font-size: 12px;
                color: #0f172a;
                direction: ltr;
                unicode-bidi: isolate;
            }
            .infi-acc-tags {
                display: flex;
                flex-wrap: wrap;
                gap: 6px;
                margin: 12px 0 8px 0;
            }
            .infi-tag {
                font-size: 11.5px;
                font-weight: 700;
                background: #f0f9ff;
                color: #0369a1;
                border: 1px solid #bae6fd;
                padding: 2px 10px;
                border-radius: 9999px;
            }
            .infi-acc-action-btn {
                display: inline-flex;
                align-items: center;
                gap: 6px;
                font-size: 12.5px;
                font-weight: 800;
                color: #ffffff;
                background: #0284c7;
                padding: 7px 14px;
                border-radius: 9px;
                text-decoration: none;
                margin-top: 6px;
                transition: background 0.15s ease, transform 0.15s ease;
            }
            .infi-acc-action-btn:hover {
                background: #0369a1;
                transform: translateX(-2px);
            }

            .infi-footer {
                padding: 14px 26px;
                border-top: 1px solid #e2e8f0;
                background: #f8fafc;
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 12px;
                flex-wrap: wrap;
                flex-shrink: 0;
            }
            .infi-footer-notice {
                font-size: 12.5px;
                color: #475569;
                font-weight: 600;
                line-height: 1.45;
                flex: 1;
                min-width: 200px;
            }
            .infi-btn-row {
                display: flex;
                gap: 8px;
                align-items: center;
            }
            .infi-btn-primary {
                background: #0284c7;
                color: #ffffff;
                border: none;
                padding: 8px 18px;
                border-radius: 10px;
                font-size: 13.5px;
                font-weight: 800;
                cursor: pointer;
                display: inline-flex;
                align-items: center;
                justify-content: center;
                gap: 6px;
                text-decoration: none;
                transition: background 0.15s ease, transform 0.15s ease;
            }
            .infi-btn-primary:hover {
                background: #0369a1;
                transform: translateY(-1px);
            }
            .infi-btn-secondary {
                background: #ffffff;
                border: 1.5px solid #cbd5e1;
                color: #334155;
                padding: 8px 14px;
                border-radius: 10px;
                font-size: 13px;
                font-weight: 700;
                cursor: pointer;
                display: inline-flex;
                align-items: center;
                justify-content: center;
                gap: 6px;
                text-decoration: none;
                transition: all 0.15s ease;
            }
            .infi-btn-secondary:hover {
                background: #f1f5f9;
                border-color: #94a3b8;
            }
            .infi-btn-success {
                background: #10b981 !important;
                border-color: #10b981 !important;
                color: #ffffff !important;
            }

            .infi-share-box {
                background: #f0f9ff;
                border: 1.5px solid #bae6fd;
                border-radius: 14px;
                padding: 14px 16px;
                margin-bottom: 14px;
            }
            .infi-share-text {
                margin: 0;
                font-size: 13.5px;
                color: #1e293b;
                line-height: 1.6;
                font-weight: 600;
            }
            .infi-share-hub-card {
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 14px;
                padding: 14px 16px;
                background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%);
                border: 1.5px solid #bbf7d0;
                border-radius: 14px;
                flex-wrap: wrap;
            }
            .infi-hub-btn {
                padding: 8px 16px;
                background: #16a34a;
                color: #ffffff;
                text-decoration: none;
                border-radius: 10px;
                font-weight: 800;
                font-size: 13px;
                display: inline-flex;
                align-items: center;
                gap: 6px;
                box-shadow: 0 4px 12px rgba(22, 163, 74, 0.25);
                white-space: nowrap;
                transition: background 0.15s ease, transform 0.15s ease;
            }
            .infi-hub-btn:hover {
                background: #15803d;
                transform: translateY(-1px);
            }

            .infi-toast {
                position: fixed;
                top: 24px;
                left: 50%;
                transform: translateX(-50%);
                background: #0f172a;
                color: #ffffff;
                padding: 11px 22px;
                border-radius: 9999px;
                font-size: 13.5px;
                font-weight: 700;
                display: flex;
                align-items: center;
                gap: 8px;
                box-shadow: 0 10px 30px rgba(0, 0, 0, 0.35);
                border: 1px solid #0284c7;
                z-index: 100000;
                animation: infiToastSlide 0.3s cubic-bezier(0.16, 1, 0.3, 1);
            }

            @media (max-width: 640px) {
                .infi-header {
                    padding: 18px 18px 12px 52px;
                }
                .infi-title {
                    font-size: 17.5px;
                }
                .infi-body {
                    padding: 14px 16px;
                }
                .infi-footer {
                    padding: 12px 16px 16px 16px;
                }
                .infi-btn-row {
                    flex-direction: column;
                    width: 100%;
                }
                .infi-btn-primary, .infi-btn-secondary {
                    width: 100%;
                }
            }
        `;
        document.head.appendChild(styleEl);
    }

    function showToast(message, emoji) {
        const existing = document.querySelector('.infi-toast');
        if (existing) existing.remove();

        const toast = document.createElement('div');
        toast.className = 'infi-toast no-invert';
        toast.innerHTML = `<span>${emoji || '✅'}</span><span>${message}</span>`;
        document.body.appendChild(toast);

        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transition = 'opacity 0.25s ease';
            setTimeout(() => toast.remove(), 260);
        }, 3000);
    }

    function copyCourseLink(btnElement) {
        const handleSuccess = () => {
            showToast('הקישור הועתק ללוח: ' + COURSE_URL, '📋');
            if (btnElement) {
                const origHtml = btnElement.innerHTML;
                btnElement.classList.add('infi-btn-success');
                btnElement.innerHTML = '<span>✓</span><span>הקישור הועתק!</span>';
                setTimeout(() => {
                    btnElement.classList.remove('infi-btn-success');
                    btnElement.innerHTML = origHtml;
                }, 2200);
            }
        };

        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(COURSE_URL).then(handleSuccess).catch(() => {
                fallbackCopy(COURSE_URL, handleSuccess);
            });
        } else {
            fallbackCopy(COURSE_URL, handleSuccess);
        }
    }

    function fallbackCopy(text, callback) {
        const textArea = document.createElement('textarea');
        textArea.value = text;
        textArea.style.position = 'fixed';
        textArea.style.top = '-9999px';
        textArea.style.left = '-9999px';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        try {
            document.execCommand('copy');
            if (callback) callback();
        } catch (e) {
            showToast('הקישור הישיר: ' + text, '🔗');
        }
        document.body.removeChild(textArea);
    }

    function removeWelcomeModal() {
        if (activeWelcomeEscHandler) {
            document.removeEventListener('keydown', activeWelcomeEscHandler);
            activeWelcomeEscHandler = null;
        }
        const existing = document.getElementById('infi-welcome-backdrop');
        if (existing) existing.remove();
    }

    function removeShareModal() {
        if (activeShareEscHandler) {
            document.removeEventListener('keydown', activeShareEscHandler);
            activeShareEscHandler = null;
        }
        const existing = document.getElementById('infi-share-backdrop');
        if (existing) existing.remove();
    }

    function createWelcomeModal() {
        try { localStorage.setItem(STORAGE_KEYS.WELCOME_SHOWN, 'true'); } catch (e) {}

        injectStyles();
        removeWelcomeModal();

        const backdrop = document.createElement('div');
        backdrop.id = 'infi-welcome-backdrop';
        backdrop.className = 'infi-backdrop no-invert';

        backdrop.innerHTML = `
            <div class="infi-modal-card welcome-size" role="dialog" aria-modal="true" aria-labelledby="infi-welcome-title">
                <button type="button" class="infi-close-btn" id="infi-welcome-close-x" aria-label="סגור חלון">✕</button>

                <div class="infi-header">
                    <div class="infi-badge">
                        <span>📐</span>
                        <span>מדריך התמצאות ולמידה בקורס</span>
                    </div>
                    <h2 class="infi-title" id="infi-welcome-title">חשבון אינפיניטסימלי 1 (20474)</h2>
                    <p class="infi-subtitle">מפת האתר העדכנית: פרקי הלימוד, סימולציות אינטראקטיביות, תרגול ומאגרי בחינות</p>
                </div>

                <div class="infi-body">
                    <div class="infi-guide-card">
                        <div class="infi-guide-title">
                            <span>🧭</span>
                            <span>ברוכים הבאים! איך מפיקים את המקסימום מהאתר:</span>
                        </div>
                        <p class="infi-guide-text">
                            כל אחד מ-5 הכלים והמרכזים מטה סגור ומסודר לנוחיותכם. לחצו על כל סעיף כדי לפתוח פירוט מלא ולקפוץ ישר לחלק הרלוונטי באתר:
                        </p>
                    </div>

                    <div class="infi-acc-container">
                        <!-- פריט 1 (סגור בהתחלה) -->
                        <div class="infi-acc-item" id="infi-acc-1">
                            <button type="button" class="infi-acc-header" onclick="window.__infiToggleAcc(1)">
                                <div class="infi-acc-header-left">
                                    <div class="infi-acc-icon">📚</div>
                                    <div class="infi-acc-header-text">
                                        <div class="infi-acc-name">1. פרקי הלימוד (8 יחידות) ו-3 מצבי התצוגה</div>
                                        <div class="infi-acc-snippet">כיסוי מלא של 8 יחידות הסילבוס עם מצבי תצוגה (פורמלי, בגובה העיניים, משפטים נטו)</div>
                                    </div>
                                </div>
                                <div class="infi-acc-chevron">▼</div>
                            </button>
                            <div class="infi-acc-content">
                                <div class="infi-acc-desc">
                                    כיסוי מתודי של <strong>8 יחידות הלימוד</strong>: (1) המספרים הממשיים, (2) סדרות וגבולות, (3) קבוצות וסדרות חסומות, (4) גבולות של פונקציות, (5) פונקציות רציפות, (6) פונקציות מעריכיות ולוגריתמיות, (7) הנגזרת, ו-(8) תכונות פונקציות גזירות, משפטי הערך הממוצע וחקירת פונקציות. בכל פרק מוטמעים מבנה 3 חלקים ושאלות הכוונה עצמית ❓.
                <div style="background: #f0f9ff; border: 1.5px solid #bae6fd; border-radius: 12px; padding: 12px 14px; margin: 10px 0;">
                    <strong style="color: #0369a1; font-size: 13.5px; display: block; margin-bottom: 6px;">🎚️ 3 מצבי התצוגה המובנים בראש כל פרק:</strong>
                    <ul style="margin: 0; padding-right: 18px; line-height: 1.65; font-size: 12.5px; color: #1e293b;">
                        <li><strong>🏛️ מצב פורמלי:</strong> הגדרות מתמטיות מדויקות, תנאי סף, ניסוחי משפטים והוכחות מלאות לניסוח תקני בבחינה.</li>
                        <li><strong>📖 בגובה העיניים:</strong> פירוק רעיונות מופשטים להסברים בהירים, אנלוגיות ותרשימים לבניית אינטואיציה מוצקה.</li>
                        <li><strong>⚡ משפטים נטו:</strong> תמצית ממוקדת של המשפטים, הטענות ותנאי הבדיקה ללא הוכחות ארוכות לחזרה מהירה.</li>
                    </ul>
                </div>
                                </div>
                                <div class="infi-acc-tags">
                                    <span class="infi-tag">8 יחידות מלאות</span>
                                    <span class="infi-tag">3 מצבי תצוגה</span>
                                    <span class="infi-tag">שאלות הכוונה ❓</span>
                                </div>
                                <a href="1.html" class="infi-acc-action-btn">
                                    <span>כניסה לפרק 1: המספרים הממשיים</span>
                                    <span>←</span>
                                </a>
                            </div>
                        </div>

                        <!-- פריט 2 (סגור בהתחלה) -->
                        <div class="infi-acc-item" id="infi-acc-2">
                            <button type="button" class="infi-acc-header" onclick="window.__infiToggleAcc(2)">
                                <div class="infi-acc-header-left">
                                    <div class="infi-acc-icon">🌊</div>
                                    <div class="infi-acc-header-text">
                                        <div class="infi-acc-name">2. הסימולציות והעזרים הגרפיים — איך לתרגל נכון</div>
                                        <div class="infi-acc-snippet">הדמיות חיות להגדרות ε–δ, התכנסות סדרות, רציפות, משיקים + 14 סימולציות במעבדה</div>
                                    </div>
                                </div>
                                <div class="infi-acc-chevron">▼</div>
                            </button>
                            <div class="infi-acc-content">
                                <div class="infi-acc-desc">
                                    העזרים הוויזואליים שזורים בתוך הפרקים ובמעבדה הגרפית כדי להפוך הגדרות מופשטות למוחשיות:
                <ul style="margin: 6px 0; padding-right: 18px; line-height: 1.6; font-size: 12.5px; color: #1e293b;">
                    <li><strong>🎯 מה מומחש בקורס:</strong> הגדרות ε–δ אינטראקטיביות, התכנסות וחסמים בסדרות, רציפות, שיפוע המשיק בנגזרת וחקירת פונקציות.</li>
                    <li><strong>💡 איך ללמוד נכון:</strong> הזיזו סליידרים של מרחקי ε ו-δ, שנו קלטים ובדקו מקרי קצה בזמן אמת כדי לראות מתי התנאי מתקיים ומתי הוא מופר.</li>
                    <li><strong>🎨 המעבדה הגרפית המורחבת:</strong> 14 סימולציות אינטראקטיביות נוספות זמינות גם בתוך זירת <a href="game.html" style="color: #0284c7; font-weight: 700; text-decoration: underline;">אליפות אינפי 1 (game.html)</a>.</li>
                </ul>
                                </div>
                                <div class="infi-acc-tags">
                                    <span class="infi-tag">הגדרות ε–δ חיות</span>
                                    <span class="infi-tag">שינוי פרמטרים</span>
                                    <span class="infi-tag">14 סימולציות במעבדה</span>
                                </div>
                                <a href="1.html" class="infi-acc-action-btn">
                                    <span>למעבדות בפרק הראשון</span>
                                    <span>←</span>
                                </a>
                            </div>
                        </div>

                        <!-- פריט 3 (סגור בהתחלה) -->
                        <div class="infi-acc-item" id="infi-acc-3">
                            <button type="button" class="infi-acc-header" onclick="window.__infiToggleAcc(3)">
                                <div class="infi-acc-header-left">
                                    <div class="infi-acc-icon">🎯</div>
                                    <div class="infi-acc-header-text">
                                        <div class="infi-acc-name">3. תרגול שאלות, מאגר 359 אמריקאיות וניתוח מסיחים</div>
                                        <div class="infi-acc-snippet">שאלות הכוונה ❓ בפרקים, 3 שכבות פתרון ו-359 שאלות אמריקאיות מ-74 מועדי בחינות</div>
                                    </div>
                                </div>
                                <div class="infi-acc-chevron">▼</div>
                            </button>
                            <div class="infi-acc-content">
                                <div class="infi-acc-desc">
                                    תרגול אקטיבי לבניית שליטה מלאה בבחינה:
                <ul style="margin: 6px 0; padding-right: 18px; line-height: 1.6; font-size: 12.5px; color: #1e293b;">
                    <li><strong>❓ שאלות הכוונה (Active Recall):</strong> לצד תתי-סעיפים מוטמע כפתור ❓ — נסו לשחזר ולנסח תשובה עצמאית לפני חשיפת הפתרון.</li>
                    <li><strong>🎚️ פתרונות ב-3 שכבות:</strong> רמז (כיוון מחשבה), שלד פתרון (שלבי מפתח), ופתרון פורמלי מלא שלב-אחר-שלב.</li>
                    <li><strong>🎯 מאגר שאלות אמריקאיות (american.html):</strong> <a href="american.html" style="color: #0284c7; font-weight: 700; text-decoration: underline;">359 שאלות אמריקאיות מ-74 מועדי בחינות</a>, סינון לפי נושא ומועד, 8 המודלים הקנוניים של טפסי מבחן, ספריית משפטים וניתוח מעמיק לכל מסיח שגוי.</li>
                </ul>
                                </div>
                                <div class="infi-acc-tags">
                                    <span class="infi-tag">359 שאלות אמריקאיות</span>
                                    <span class="infi-tag">3 שכבות פתרון</span>
                                    <span class="infi-tag">ניתוח מסיחים</span>
                                </div>
                                <a href="american.html" class="infi-acc-action-btn">
                                    <span>למאגר 359 השאלות האמריקאיות</span>
                                    <span>←</span>
                                </a>
                            </div>
                        </div>

                        <!-- פריט 4 (סגור בהתחלה) -->
                        <div class="infi-acc-item" id="infi-acc-4">
                            <button type="button" class="infi-acc-header" onclick="window.__infiToggleAcc(4)">
                                <div class="infi-acc-header-left">
                                    <div class="infi-acc-icon">📑</div>
                                    <div class="infi-acc-header-text">
                                        <div class="infi-acc-name">4. מאגר 88 הבחינות, 20 האלגוריתמים ו-Google Drive</div>
                                        <div class="infi-acc-snippet">88 בחינות (337 שאלות), 20 אלגוריתמים נפוצים, קישורי מקור בדרייב ומחברות 91–100</div>
                                    </div>
                                </div>
                                <div class="infi-acc-chevron">▼</div>
                            </button>
                            <div class="infi-acc-content">
                                <div class="infi-acc-desc">
                                    הכנה ממוקדת לבחינת הגמר של האוניברסיטה הפתוחה:
                <ul style="margin: 6px 0; padding-right: 18px; line-height: 1.6; font-size: 12.5px; color: #1e293b;">
                    <li><strong>📝 מאגר 88 בחינות (337 שאלות):</strong> תרגול שאלות מבחינות עבר לצד <strong>20 האלגוריתמים הנפוצים</strong> לפתרון בעיות באינפי 1.</li>
                    <li><strong>📁 קישורי מקור ב-Google Drive:</strong> שאלוני בחינה סרוקים מקוריים, פתרונות רשמיים ומחברות בחינה אמיתיות שקיבלו ציונים 91–100 להשוואת אופן הכתיבה והנימוק.</li>
                    <li><strong>🎯 מצב מיקוד לבחינה:</strong> תרגול נקי מהסחות דעת שאלה-אחר-שאלה.</li>
                </ul>
                                </div>
                                <div class="infi-acc-tags">
                                    <span class="infi-tag">88 בחינות • 337 שאלות</span>
                                    <span class="infi-tag">20 אלגוריתמים</span>
                                    <span class="infi-tag">Google Drive ומחברות 91–100</span>
                                </div>
                                <a href="exams.html" class="infi-acc-action-btn">
                                    <span>מאגר 88 הבחינות והדרייב</span>
                                    <span>←</span>
                                </a>
                            </div>
                        </div>

                        <!-- פריט 5 (סגור בהתחלה) -->
                        <div class="infi-acc-item" id="infi-acc-5">
                            <button type="button" class="infi-acc-header" onclick="window.__infiToggleAcc(5)">
                                <div class="infi-acc-header-left">
                                    <div class="infi-acc-icon">📝</div>
                                    <div class="infi-acc-header-text">
                                        <div class="infi-acc-name">5. סיכום הקורס, 44 משפטי ההוכחה, אליפות ועוזר AI</div>
                                        <div class="infi-acc-snippet">מחברת סיכום עם מרקרים, מרכז השליטה ב-44 משפטי ההוכחה, משחק אליפות ועוזר AI</div>
                                    </div>
                                </div>
                                <div class="infi-acc-chevron">▼</div>
                            </button>
                            <div class="infi-acc-content">
                                <div class="infi-acc-desc">
                                    עזרי החזרה והשליטה המשלימים באתר:
                <ul style="margin: 6px 0; padding-right: 18px; line-height: 1.6; font-size: 12.5px; color: #1e293b;">
                    <li><strong>📝 סיכום הקורס המקיף (<a href="summary.html" style="color: #0284c7; font-weight: 700; text-decoration: underline;">summary.html</a>):</strong> מחברת סיכום דיגיטלית עם מרקרים פסטליים וטבלאות השוואה לחזרה מרוכזת לפני הבחינה.</li>
                    <li><strong>⚖️ מרכז 44 משפטי ההוכחה (<a href="profs.html" style="color: #0284c7; font-weight: 700; text-decoration: underline;">profs.html</a>):</strong> שליטה מלאה ב-44 משפטי ההוכחה למבחן (2015א–2026ב), סימולטור שאלה 1 + שאלה 2א, מאמן Active Recall ובוחן "עיני הבודק".</li>
                    <li><strong>🎮 אליפות אינפי 1 (<a href="game.html" style="color: #0284c7; font-weight: 700; text-decoration: underline;">game.html</a>):</strong> מסע גיימיפיקציה עם XP, ספריית יחידות, 14 סימולציות גרפיות ומרתון 88 מבחנים.</li>
                    <li><strong>🤖 עוזר AI מובנה:</strong> זמין בכל עמוד באתר למענה מהיר על שאלות והבהרות בדרך.</li>
                </ul>
                                </div>
                                <div class="infi-acc-tags">
                                    <span class="infi-tag">מחברת סיכום</span>
                                    <span class="infi-tag">44 משפטי הוכחה</span>
                                    <span class="infi-tag">אליפות אינפי 1</span>
                                    <span class="infi-tag">עוזר AI</span>
                                </div>
                                <a href="summary.html" class="infi-acc-action-btn">
                                    <span>לסיכום הקורס המקיף</span>
                                    <span>←</span>
                                </a>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="infi-footer">
                    <div class="infi-footer-notice">
                        💬 מכירים חברים שלומדים את הקורס? נשמח שתשתפו אותם בקישור הישיר לאתר.
                    </div>
                    <div class="infi-btn-row">
                        <button type="button" class="infi-btn-secondary" id="infi-welcome-copy-btn">
                            📋 העתקת קישור לאתר
                        </button>
                        <button type="button" class="infi-btn-primary" id="infi-welcome-start-btn">
                            🚀 הבנתי, בואו נתחיל
                        </button>
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(backdrop);

        const closeBtnX = document.getElementById('infi-welcome-close-x');
        const startBtn = document.getElementById('infi-welcome-start-btn');
        const copyBtn = document.getElementById('infi-welcome-copy-btn');

        if (closeBtnX) closeBtnX.addEventListener('click', window.closeCourseWelcomeModal);
        if (startBtn) startBtn.addEventListener('click', window.closeCourseWelcomeModal);
        if (copyBtn) {
            copyBtn.addEventListener('click', function () {
                copyCourseLink(this);
            });
        }

        backdrop.addEventListener('click', (e) => {
            if (e.target === backdrop) window.closeCourseWelcomeModal();
        });

        activeWelcomeEscHandler = (e) => {
            if (e.key === 'Escape') window.closeCourseWelcomeModal();
        };
        document.addEventListener('keydown', activeWelcomeEscHandler);
    }

    function createShareModal() {
        injectStyles();
        removeShareModal();

        const backdrop = document.createElement('div');
        backdrop.id = 'infi-share-backdrop';
        backdrop.className = 'infi-backdrop no-invert';

        backdrop.innerHTML = `
            <div class="infi-modal-card share-size" role="dialog" aria-modal="true" aria-labelledby="infi-share-title">
                <button type="button" class="infi-close-btn" id="infi-share-close-x" aria-label="סגור חלון">✕</button>

                <div class="infi-header">
                    <div class="infi-badge">
                        <span>💙</span>
                        <span>לומדים ונהנים? עוזרים גם לחברים!</span>
                    </div>
                    <h2 class="infi-title" id="infi-share-title">נהנים מהלימוד באינפי 1? שתפו והמליצו! 😊</h2>
                    <p class="infi-subtitle">שיתוף קורס חשבון אינפיניטסימלי 1 ומאגר הקורסים החינמי</p>
                </div>

                <div class="infi-body">
                    <div class="infi-share-box">
                        <p class="infi-share-text">מאגר הקורסים והסיכומים שלנו מתעדכן באופן שוטף לרווחת הסטודנטים. אם האתר עוזר לכם להבין הוכחות ε–δ, גבולות, רציפות או להצליח במבחן — נשמח שתשתפו את הקישור הישיר בקבוצות הקורס ועם חברים שלומדים!</p>
                    </div>

                    <div style="background: #ffffff; border: 1.5px solid #cbd5e1; border-radius: 14px; padding: 12px 14px; margin-bottom: 14px;">
                        <label for="infi-share-link-input" style="display: block; font-size: 13px; font-weight: 800; color: #0f172a; margin-bottom: 8px;">
                            📋 קישור ישיר לאתר (נטו קישור):
                        </label>
                        <div style="display: flex; gap: 8px; align-items: center;">
                            <input id="infi-share-link-input" type="text" readonly value="https://infi-1.pages.dev/"
                                style="flex: 1; padding: 9px 12px; border: 1.5px solid #94a3b8; border-radius: 8px; font-size: 12.5px; background: #f8fafc; color: #0f172a; direction: ltr; text-align: left; font-family: monospace; font-weight: 600; outline: none;">
                            <button type="button" class="infi-btn-primary" id="infi-share-copy-btn" style="padding: 9px 15px; font-size: 13px; white-space: nowrap;">
                                <span>📋</span>
                                <span>העתק קישור</span>
                            </button>
                        </div>
                    </div>

                    <div class="infi-share-hub-card">
                        <div style="flex: 1; min-width: 210px;">
                            <h4 style="margin: 0; font-size: 14px; font-weight: 800; color: #166534;">
                                🌐 מחפשים קורסים נוספים במדעי המחשב ומתמטיקה?
                            </h4>
                            <p style="margin: 4px 0 0 0; font-size: 12.5px; color: #15803d; line-height: 1.45;">
                                כל 11 הקורסים בפורטל הראשי: מתמטיקה (אינפי 1–2, ליניארית 1–2), שפות תכנות, OOP, מודלים חישוביים, בינה מלאכותית, מערכות הפעלה, רשתות וסייבר!
                            </p>
                        </div>
                        <a href="https://all-the-courses.pages.dev/" target="_blank" rel="noopener noreferrer" class="infi-hub-btn">
                            <span>למאגר הקורסים הראשי</span>
                            <span>←</span>
                        </a>
                    </div>
                </div>

                <div class="infi-footer">
                    <div class="infi-footer-notice">
                        הכל פתוח וחינמי לחלוטין לטובת כל הסטודנטים באוניברסיטה הפתוחה.
                    </div>
                    <div class="infi-btn-row">
                        <button type="button" class="infi-btn-secondary" id="infi-share-dismiss-btn">
                            סגור חלון
                        </button>
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(backdrop);

        const closeBtnX = document.getElementById('infi-share-close-x');
        const dismissBtn = document.getElementById('infi-share-dismiss-btn');
        const copyBtn = document.getElementById('infi-share-copy-btn');

        if (closeBtnX) closeBtnX.addEventListener('click', window.closeCourseShareModal);
        if (dismissBtn) dismissBtn.addEventListener('click', window.closeCourseShareModal);
        if (copyBtn) {
            copyBtn.addEventListener('click', function () {
                const input = document.getElementById('infi-share-link-input');
                if (input) {
                    input.select();
                    if (input.setSelectionRange) input.setSelectionRange(0, 99999);
                }
                copyCourseLink(this);
            });
        }

        backdrop.addEventListener('click', (e) => {
            if (e.target === backdrop) window.closeCourseShareModal();
        });

        activeShareEscHandler = (e) => {
            if (e.key === 'Escape') window.closeCourseShareModal();
        };
        document.addEventListener('keydown', activeShareEscHandler);
    }

    window.__infiToggleAcc = function (index) {
        const item = document.getElementById(`infi-acc-${index}`);
        if (!item) return;
        const isOpen = item.classList.contains('open');

        document.querySelectorAll('.infi-acc-item').forEach(el => {
            if (el !== item) el.classList.remove('open');
        });

        if (isOpen) {
            item.classList.remove('open');
        } else {
            item.classList.add('open');
        }
    };

    window.showCourseWelcomeModal = function () {
        createWelcomeModal();
    };

    window.closeCourseWelcomeModal = function () {
        try { localStorage.setItem(STORAGE_KEYS.WELCOME_SHOWN, 'true'); } catch (e) {}
        if (activeWelcomeEscHandler) {
            document.removeEventListener('keydown', activeWelcomeEscHandler);
            activeWelcomeEscHandler = null;
        }
        const backdrop = document.getElementById('infi-welcome-backdrop');
        if (!backdrop) return;
        backdrop.style.opacity = '0';
        backdrop.style.transition = 'opacity 0.22s ease';
        setTimeout(() => {
            if (backdrop.parentNode) backdrop.remove();
        }, 220);
    };

    window.showCourseShareModal = function () {
        createShareModal();
    };

    window.closeCourseShareModal = function () {
        try { localStorage.setItem(STORAGE_KEYS.SHARE_LAST_SHOWN, Date.now().toString()); } catch (e) {}
        if (activeShareEscHandler) {
            document.removeEventListener('keydown', activeShareEscHandler);
            activeShareEscHandler = null;
        }
        const backdrop = document.getElementById('infi-share-backdrop');
        if (!backdrop) return;
        backdrop.style.opacity = '0';
        backdrop.style.transition = 'opacity 0.22s ease';
        setTimeout(() => {
            if (backdrop.parentNode) backdrop.remove();
        }, 220);
    };

    window.showInfiWelcomeModal = window.showCourseWelcomeModal;
    window.showInfiShareModal = window.showCourseShareModal;
    window.copyInfiCourseLink = function (btn) {
        copyCourseLink(btn);
    };
    window.resetInfiModalsState = function () {
        try {
            localStorage.removeItem(STORAGE_KEYS.FIRST_VISIT);
            localStorage.removeItem(STORAGE_KEYS.WELCOME_SHOWN);
            localStorage.removeItem(STORAGE_KEYS.SHARE_LAST_SHOWN);
            if (STORAGE_KEYS.VISIT_COUNT) localStorage.removeItem(STORAGE_KEYS.VISIT_COUNT);
        } catch (e) {}
        createWelcomeModal();
    };

    function isChromeExtPopupBlocking() {
        try {
            if (window.__chromeExtPopupShownThisLoad === true) return true;
            const extEl = document.getElementById('modal-chrome-extension');
            return !!(extEl && !extEl.classList.contains('hidden'));
        } catch (e) {
            return false;
        }
    }

    function evaluateTriggers() {
        try {
            if (!isMainPage()) return;
            if (!isStorageAvailable()) return;

            const now = Date.now();
            let firstVisitTs = parseInt(localStorage.getItem(STORAGE_KEYS.FIRST_VISIT) || '0', 10);
            if (!firstVisitTs || isNaN(firstVisitTs)) {
                firstVisitTs = now;
                localStorage.setItem(STORAGE_KEYS.FIRST_VISIT, firstVisitTs.toString());
            }

            // מניעת התנגשות: אם הודעת תוסף ה-Chrome מוצגת/מתוכננת בכניסה זו, דחה את המודאל לכניסה הבאה
            if (isChromeExtPopupBlocking()) return;

            const welcomeShown = localStorage.getItem(STORAGE_KEYS.WELCOME_SHOWN) === 'true';

            // תרחיש 1: כניסה ראשונה אי-פעם לעמוד הראשי של האתר בלבד
            if (!welcomeShown) {
                window.__courseModalScheduledThisLoad = true;
                setTimeout(() => {
                    if (isChromeExtPopupBlocking()) return;
                    try { localStorage.setItem(STORAGE_KEYS.WELCOME_SHOWN, 'true'); } catch (e) {}
                    createWelcomeModal();
                }, 800);
                return;
            }

            // תרחיש 2: משתמש חוזר (לאחר 24 שעות ומחזורי כל 5 ימים) - בעמוד הראשי בלבד
            const timeSinceFirstVisit = now - firstVisitTs;
            const lastShareTs = parseInt(localStorage.getItem(STORAGE_KEYS.SHARE_LAST_SHOWN) || '0', 10);

            if (timeSinceFirstVisit >= ONE_DAY_MS) {
                const timeSinceLastShare = now - lastShareTs;
                if (!lastShareTs || isNaN(lastShareTs) || timeSinceLastShare >= FIVE_DAYS_MS) {
                    window.__courseModalScheduledThisLoad = true;
                    setTimeout(() => {
                        if (isChromeExtPopupBlocking()) return;
                        try { localStorage.setItem(STORAGE_KEYS.SHARE_LAST_SHOWN, Date.now().toString()); } catch (e) {}
                        createShareModal();
                    }, 1200);
                }
            }
        } catch (e) {
            console.error('[infiModals] Error evaluating triggers:', e);
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', evaluateTriggers);
    } else {
        evaluateTriggers();
    }
})();
