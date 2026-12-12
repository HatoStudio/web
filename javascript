<!DOCTYPE html>
<html lang="ja">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>javascriptブラウザ</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            margin: 0;
            padding: 0;
            display: flex;
            flex-direction: column;
            height: 100vh;
            background: #ffffff;
        }
        /* ツールバー */
        .toolbar {
            background: linear-gradient(to right, #a6c0fe, #f68084);
            padding: 8px;
            display: flex;
            align-items: center;
            gap: 8px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
            z-index: 10;
        }
        .btn {
            background: #ffffff;
            border: none;
            padding: 8px 12px;
            border-radius: 4px;
            cursor: pointer;
            font-size: 14px;
        }
        .btn:hover { background: #ffffff; }
        .address-bar {
            flex-grow: 1;
            padding: 8px;
            border: 1px solid #ccd0d5;
            border-radius: 20px;
            font-size: 14px;
            outline: none;
        }
        .address-bar:focus { border-color: #e9c1f5; }

        /* コンテンツ表示エリア */
        .content-area {
            flex-grow: 1;
            position: relative;
        }
        iframe {
            width: 100%;
            height: 100%;
            border: none;
            background: white;
        }
        iframe.hidden { display: none; }

        /* 履歴サイドバー */
        .history-panel {
            position: absolute;
            top: 0;
            left: -250px;
            width: 250px;
            height: 100%;
            background: white;
            box-shadow: 2px 0 5px rgba(0,0,0,0.1);
            transition: left 0.3s ease;
            padding: 15px;
            box-sizing: border-box;
            overflow-y: auto;
            z-index: 5;
        }
        .history-panel.open { left: 0; }
        .history-item {
            padding: 6px;
            cursor: pointer;
            font-size: 13px;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
            border-bottom: 1px solid #eee;
        }
        .history-item:hover { background: #e9c1f5; }

        /* 内部ページ共通 (b://newtab, b://settings) */
        .internal-page {
            display: none;
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: #ffffff;
            box-sizing: border-box;
            overflow-y: auto;
            z-index: 4;
        }
        .internal-page.show { display: block; }

        /* 新しいタブ (b://newtab) */
        #newtab-page.show {
            display: flex;
            flex-direction: column;
            align-items: center;
            padding-top: 120px;
        }
        .newtab-logo {
            font-size: 44px;
            font-weight: bold;
            letter-spacing: -1px;
            margin: 0 0 28px;
        }
        .newtab-logo span:nth-child(1) { color: #4285f4; }
        .newtab-logo span:nth-child(2) { color: #ea4335; }
        .newtab-logo span:nth-child(3) { color: #fbbc05; }
        .newtab-logo span:nth-child(4) { color: #4285f4; }
        .newtab-logo span:nth-child(5) { color: #34a853; }
        .newtab-logo span:nth-child(6) { color: #ea4335; }
        .newtab-search {
            width: 100%;
            max-width: 580px;
            padding: 14px 20px;
            border: 1px solid #dfe1e5;
            border-radius: 24px;
            font-size: 16px;
            outline: none;
            box-shadow: 0 1px 6px rgba(32,33,36,0.18);
            box-sizing: border-box;
        }
        .newtab-search:hover,
        .newtab-search:focus { box-shadow: 0 1px 8px rgba(32,33,36,0.35); }
        .shortcut-grid {
            display: grid;
            grid-template-columns: repeat(auto-fill, 96px);
            gap: 16px;
            justify-content: center;
            justify-items: center;
            margin-top: 40px;
            max-width: 720px;
        }
        .shortcut {
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 8px;
            width: 96px;
            padding: 12px 4px;
            border: none;
            border-radius: 8px;
            background: transparent;
            cursor: pointer;
            font-size: 12px;
            color: #202124;
            text-align: center;
        }
        .shortcut:hover { background: #f1f3f4; }
        .shortcut-icon {
            width: 48px;
            height: 48px;
            border-radius: 50%;
            background: #f1f3f4;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 20px;
            font-weight: bold;
            color: #5f6368;
        }

        /* 設定ページ (b://settings) */
        #settings-page { padding: 24px; }
        #settings-page h2 { margin-top: 0; }
        .settings-row {
            display: flex;
            flex-direction: column;
            gap: 6px;
            margin-bottom: 16px;
            max-width: 480px;
        }
        .settings-row label { font-size: 14px; font-weight: bold; }
        .settings-row select,
        .settings-row input {
            padding: 8px;
            border: 1px solid #ccd0d5;
            border-radius: 6px;
            font-size: 14px;
        }
        .settings-actions { display: flex; gap: 8px; }
        .settings-actions .btn { border: 1px solid #ccd0d5; }
        #settings-msg { font-size: 13px; color: #6a1b9a; min-height: 1em; }
        .settings-version {
            font-size: 13px;
            color: #5f6368;
            margin-top: 32px;
        }
    </style>
</head>
<body>

    <!-- ツールバー -->
    <div class="toolbar">
        <button class="btn" id="back-btn" title="戻る">←</button>
        <button class="btn" id="forward-btn" title="進む">→</button>
        <button class="btn" id="reload-btn" title="更新">↺</button>
        <button class="btn" id="home-btn" title="ホーム">🏠</button>
        <input type="text" class="address-bar" id="address-input" placeholder="URLまたは検索ワードを入力">
        <button class="btn" id="go-btn">🔍️</button>
        <button class="btn" id="external-btn" title="open for newtab">↗</button>
        <button class="btn" id="extensions-btn" title="セキュリティー">🛡️</button>
        <button class="btn" id="history-btn">︙</button>
    </div>

    <!-- メインコンテンツ領域 -->
    <div class="content-area">
        <!-- 履歴パネル -->
        <div class="history-panel" id="history-panel">
            <h3>最近閲覧したサイト</h3>
            <div id="history-list"></div>
        </div>

        <!-- Webページ埋め込み用 iframe -->
        <iframe id="browser-frame"></iframe>

        <!-- 新しいタブ (b://newtab) -->
        <div class="internal-page" id="newtab-page">
            <h1 class="newtab-logo">
                <span>N</span><span>e</span><span>w</span><span>T</span><span>a</span><span>b</span>
            </h1>
            <input type="text" class="newtab-search" id="newtab-search" placeholder="検索ワードまたはURLを入力">
            <div class="shortcut-grid" id="shortcut-grid"></div>
        </div>

        <!-- 設定ページ (b://settings) -->
        <div class="internal-page" id="settings-page">
            <h2>設定</h2>
            <div class="settings-row">
                <label for="engine-select">検索エンジンの設定</label>
                <select id="engine-select">
                    <option value="bing">Bing</option>
                    <option value="google">Google</option>
                    <option value="duckduckgo">DuckDuckGo</option>
                </select>
            </div>
            <div class="settings-row">
                <label for="home-input">ホームページ</label>
                <input type="text" id="home-input" placeholder="https://example.com">
            </div>
            <div class="settings-actions">
                <button class="btn" id="save-settings">保存</button>
                <button class="btn" id="reset-settings">初期化</button>
            </div>
            <p id="settings-msg"></p>
            <p class="settings-version">バージョン:188</p>
            <p class="Browser-help">拡張機能</p>
            <p class="Browser-help"> </p>
            <p class="Browser-help">↗️Open the Newtab🧩　　　　　                アンインストール</p>
            <p class="Browser-help">This extension allows you to open sites that cannot be loaded within an iframe in a new tab. Version 2.</p>
            <p class="Browser-help">セキュリティ拡張機能🛡️ ☑HatoStudio　　　　　アンインストール</p>
            <p class="Browser-help">個人情報を盗もうとする悪質なサイトをブロックします。また、不審なメールなどもブロックします。</p>
            <p class="Browser-help">Chat GPT ☑OpenAI　　　　　                　 アンインストール</p>
            <p class="Browser-help">GPT6を利用して作業を高速化＆効率化しましょう。🤖</p>
            <p class="Browser-help">インストールされている拡張機能:3</p>
        </div>
    </div>

    <script>
        // ===== 要素の取得 =====
        const iframe = document.getElementById('browser-frame');
        const addressInput = document.getElementById('address-input');
        const goBtn = document.getElementById('go-btn');
        const externalBtn = document.getElementById('external-btn');
        const backBtn = document.getElementById('back-btn');
        const forwardBtn = document.getElementById('forward-btn');
        const reloadBtn = document.getElementById('reload-btn');
        const homeBtn = document.getElementById('home-btn');
        const historyBtn = document.getElementById('history-btn');
        const historyPanel = document.getElementById('history-panel');
        const historyList = document.getElementById('history-list');

        const newtabPage = document.getElementById('newtab-page');
        const newtabSearch = document.getElementById('newtab-search');
        const shortcutGrid = document.getElementById('shortcut-grid');

        const settingsPage = document.getElementById('settings-page');
        const engineSelect = document.getElementById('engine-select');
        const homeInput = document.getElementById('home-input');
        const saveSettingsBtn = document.getElementById('save-settings');
        const resetSettingsBtn = document.getElementById('reset-settings');
        const settingsMsg = document.getElementById('settings-msg');

        // ===== 定数 =====
        const SETTINGS_KEY = 'b-settings';
        const DEFAULT_SETTINGS = {
            engine: 'bing',
            homepage: 'b://newtab'
        };
        const SEARCH_ENGINES = {
            bing: 'https://www.bing.com/search?q=',
            google: 'https://www.google.com/search?q=',
            duckduckgo: 'https://duckduckgo.com/?q='
        };
        const SHORTCUTS = [
            { name: 'Google', url: 'https://www.google.com', icon: 'G' },
            { name: 'YouTube', url: 'https://www.youtube.com', icon: 'Y' },
            { name: 'Wikipedia', url: 'https://ja.wikipedia.org', icon: 'W' },
            { name: 'Yahoo!', url: 'https://www.yahoo.co.jp', icon: 'Y!' }
        ];

        // ===== 設定の読み込みと保存 =====
        function loadSettings() {
            try {
                return { ...DEFAULT_SETTINGS, ...JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}') };
            } catch (e) {
                return { ...DEFAULT_SETTINGS };
            }
        }

        function saveSettings() {
            try {
                localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
                return true;
            } catch (e) {
                settingsMsg.textContent = '保存に失敗しました（オフラインです）';
                return false;
            }
        }

        let settings = loadSettings();

        // ===== 状態 =====
        let historyStack = [];
        let currentIndex = 0;
        let currentUrl = '';

        // ===== 入力を URL または検索ワードに変換する =====
        function toUrl(input) {
            const text = input.trim();
            if (!text) return null;

            // 内部ページ
            if (/^b:\/\//i.test(text)) return text.toLowerCase();

            const hasProtocol = /^https?:\/\//i.test(text);
            // スペースを含まず、ドットを含むものはURLとして扱う
            const looksLikeUrl = hasProtocol || (!/\s/.test(text) && text.includes('.'));
            if (looksLikeUrl) {
                return hasProtocol ? text : 'https://' + text;
            }
            const engineBase = SEARCH_ENGINES[settings.engine] || SEARCH_ENGINES.bing;
            return engineBase + encodeURIComponent(text);
        }

        // ===== 内部ページの表示切り替え =====
        function showInternal(name) {
            iframe.classList.toggle('hidden', name !== null);
            newtabPage.classList.toggle('show', name === 'newtab');
            settingsPage.classList.toggle('show', name === 'settings');
        }

        // ===== 新しいタブの描画 =====
        function renderShortcuts() {
            shortcutGrid.innerHTML = '';
            SHORTCUTS.forEach((site) => {
                const btn = document.createElement('button');
                btn.className = 'shortcut';

                const icon = document.createElement('div');
                icon.className = 'shortcut-icon';
                icon.textContent = site.icon;

                const label = document.createElement('span');
                label.textContent = site.name;

                btn.appendChild(icon);
                btn.appendChild(label);
                btn.onclick = () => navigateTo(site.url);
                shortcutGrid.appendChild(btn);
            });
        }

        // ===== 設定ページの描画 =====
        function openSettingsUI() {
            engineSelect.value = settings.engine;
            homeInput.value = settings.homepage;
            settingsMsg.textContent = '';
        }

        // ===== ページの読み込み（履歴には追加しない） =====
        function loadPage(url) {
            currentUrl = url;
            addressInput.value = url;

            if (url === 'b://settings') {
                openSettingsUI();
                showInternal('settings');
            } else if (url.startsWith('b://')) {
                // b://newtab、および未知の b:// ページは新しいタブとして扱う
                showInternal('newtab');
            } else {
                iframe.src = url;
                showInternal(null);
            }
        }

        // ===== 履歴に追加して移動 =====
        function navigateTo(input) {
            const url = toUrl(input);
            if (!url) return;

            loadPage(url);

            if (historyStack[currentIndex] !== url) {
                historyStack = historyStack.slice(0, currentIndex + 1);
                historyStack.push(url);
                currentIndex++;
                updateHistoryDOM();
            }
        }

        // ===== 履歴リストの描画 =====
        function updateHistoryDOM() {
            historyList.innerHTML = '';
            historyStack.forEach((url, index) => {
                const item = document.createElement('div');
                item.className = 'history-item';
                item.textContent = url;
                if (index === currentIndex) item.style.fontWeight = 'bold';
                item.onclick = () => {
                    currentIndex = index;
                    loadPage(url);
                    updateHistoryDOM();
                    historyPanel.classList.remove('open');
                };
                historyList.appendChild(item);
            });
        }

        // ===== イベントリスナー =====
        goBtn.onclick = () => navigateTo(addressInput.value);

        // 変換中のEnterは無視する
        addressInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.isComposing) {
                navigateTo(addressInput.value);
            }
        });

        // 新しいタブの検索欄
        newtabSearch.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.isComposing) {
                navigateTo(newtabSearch.value);
            }
        });

        // 現在のページを新しいタブで開く（内部ページは対象外）
        externalBtn.onclick = () => {
            if (!currentUrl || currentUrl.startsWith('b://')) return;
            window.open(currentUrl, '_blank', 'noopener,noreferrer');
        };

        reloadBtn.onclick = () => {
            if (currentUrl.startsWith('b://')) {
                loadPage(currentUrl);
            } else {
                iframe.src = iframe.src;
            }
        };

        homeBtn.onclick = () => navigateTo(settings.homepage);

        backBtn.onclick = () => {
            if (currentIndex > 0) {
                currentIndex--;
                loadPage(historyStack[currentIndex]);
                updateHistoryDOM();
            }
        };

        forwardBtn.onclick = () => {
            if (currentIndex < historyStack.length - 1) {
                currentIndex++;
                loadPage(historyStack[currentIndex]);
                updateHistoryDOM();
            }
        };

        historyBtn.onclick = () => historyPanel.classList.toggle('open');

        // 設定ページのボタン
        saveSettingsBtn.onclick = () => {
            settings.engine = engineSelect.value;
            const home = homeInput.value.trim();
            settings.homepage = home || DEFAULT_SETTINGS.homepage;
            if (saveSettings()) {
                homeInput.value = settings.homepage;
                settingsMsg.textContent = '保存が完了しました';
            }
        };

        resetSettingsBtn.onclick = () => {
            settings = { ...DEFAULT_SETTINGS };
            if (saveSettings()) {
                openSettingsUI();
                settingsMsg.textContent = '初期化が完了しました';
            }
        };

        // ===== 初期化 =====
        renderShortcuts();
        navigateTo(settings.homepage);
    </script>
</body>
</html>
