(function () {
    // Configuration
    const WIDGET_ID = 'embuddy-root';
    const DEFAULT_WIDTH = 380;
    const DEFAULT_HEIGHT = 550;
    const MOBILE_BREAKPOINT = 768;

    // Find the script tag that loaded this widget
    function findScriptTag() {
        const scripts = document.getElementsByTagName('script');
        for (let i = 0; i < scripts.length; i++) {
            if (scripts[i].src && scripts[i].src.includes('embed.js')) {
                return scripts[i];
            }
        }
        return null;
    }

    // Parse configuration with priority: data attributes > config object > defaults
    function getConfig() {
        const scriptTag = findScriptTag();
        const config = {
            width: DEFAULT_WIDTH,
            height: DEFAULT_HEIGHT,
            apiBaseUrl: 'http://localhost:8000'
        };

        // Priority 1: Data attributes on script tag
        if (scriptTag) {
            if (scriptTag.dataset.width) {
                config.width = parseInt(scriptTag.dataset.width, 10) || DEFAULT_WIDTH;
            }
            if (scriptTag.dataset.height) {
                config.height = parseInt(scriptTag.dataset.height, 10) || DEFAULT_HEIGHT;
            }
            if (scriptTag.dataset.apiUrl) {
                config.apiBaseUrl = scriptTag.dataset.apiUrl;
            } else if (scriptTag.src) {
                // Try to extract base URL from script src
                try {
                    const url = new URL(scriptTag.src);
                    config.apiBaseUrl = `${url.protocol}//${url.host}`;
                } catch (e) {
                    // Fallback to default
                }
            }
        }

        // Priority 2: Global config object
        if (window.EmBuddyConfig) {
            if (window.EmBuddyConfig.width) {
                config.width = parseInt(window.EmBuddyConfig.width, 10) || config.width;
            }
            if (window.EmBuddyConfig.height) {
                config.height = parseInt(window.EmBuddyConfig.height, 10) || config.height;
            }
            if (window.EmBuddyConfig.apiBaseUrl) {
                config.apiBaseUrl = window.EmBuddyConfig.apiBaseUrl;
            }
        }

        return config;
    }

    // Detect device dimensions and apply responsive logic
    function getResponsiveDimensions(config) {
        const viewportWidth = window.innerWidth;
        const viewportHeight = window.innerHeight;
        const isMobile = viewportWidth < MOBILE_BREAKPOINT;

        if (isMobile) {
            // Mobile: Use adaptive sizing with max constraints
            const maxWidth = Math.min(config.width, viewportWidth * 0.9);
            const maxHeight = Math.min(config.height, viewportHeight * 0.9);
            return {
                width: maxWidth,
                height: maxHeight,
                isMobile: true
            };
        } else {
            // Desktop: Use configured or default fixed dimensions
            return {
                width: config.width,
                height: config.height,
                isMobile: false
            };
        }
    }

    // Get configuration
    const baseConfig = getConfig();
    const API_BASE_URL = baseConfig.apiBaseUrl;
    const dimensions = getResponsiveDimensions(baseConfig);

    // Icons (SVGs)
    const ICONS = {
        logo: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 01-1.043 3.296 3.745 3.745 0 01-3.296 1.043A3.745 3.745 0 0112 21c-1.268 0-2.39-.63-3.068-1.593a3.746 3.746 0 01-3.296-1.043 3.745 3.745 0 01-1.043-3.296A3.745 3.745 0 013 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 011.043-3.296 3.746 3.746 0 013.296-1.043A3.746 3.746 0 0112 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 013.296 1.043 3.746 3.746 0 011.043 3.296A3.745 3.745 0 0121 12z" /></svg>`,
        close: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>`,
        launcher: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.129.166 2.27.293 3.423.379.35.026.67.21.865.501L12 21l2.755-4.133a1.14 1.14 0 01.865-.501 48.172 48.172 0 003.423-.379c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0012 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018z" /></svg>`,
        analyze: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" style="width: 20px; height: 20px;"><path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" /></svg>`,
        check: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" style="width: 16px; height: 16px;"><path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.75l6 6 9-13.5" /></svg>`,
        warn: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" style="width: 16px; height: 16px;"><path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" /></svg>`,
        link: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" style="width: 14px; height: 14px;"><path stroke-linecap="round" stroke-linejoin="round" d="M13.19 8.688a4.5 4.5 0 011.242 7.244l-4.5 4.5a4.5 4.5 0 01-6.364-6.364l1.757-1.757m13.35-.622l1.757-1.757a4.5 4.5 0 00-6.364-6.364l-4.5 4.5a4.5 4.5 0 001.242 7.244" /></svg>`
    };

    if (document.getElementById(WIDGET_ID)) return;

    const host = document.createElement('div');
    host.id = WIDGET_ID;
    document.body.appendChild(host);

    const shadow = host.attachShadow({ mode: 'open' });

    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = `${API_BASE_URL}/widget/styles.css`;
    shadow.appendChild(link);

    const fontLink = document.createElement('link');
    fontLink.rel = 'stylesheet';
    fontLink.href = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap';
    document.head.appendChild(fontLink);

    const container = document.createElement('div');
    container.className = 'embuddy-container';
    shadow.appendChild(container);

    // Apply dimensions via CSS custom properties
    const style = document.createElement('style');
    style.textContent = `
        :host {
            --embuddy-card-width: ${dimensions.width}px;
            --embuddy-card-height: ${dimensions.height}px;
        }
    `;
    shadow.appendChild(style);

    container.innerHTML = `
        <div class="embuddy-card" id="card">
            <div class="embuddy-header">
                <div class="embuddy-title-wrap">
                    <div class="embuddy-logo">${ICONS.logo}</div>
                    <span class="embuddy-title">EmBuddy</span>
                </div>
                <button class="embuddy-close" id="close-btn">${ICONS.close}</button>
            </div>
            <div class="embuddy-content">
                <textarea class="embuddy-textarea" id="input-text" placeholder="Paste text here to analyze credibility, facts, and sources..."></textarea>
                <button class="embuddy-btn" id="analyze-btn">
                    ${ICONS.analyze} Analyze Text
                </button>
                
                <div class="embuddy-result" id="result-area">
                    <div class="embuddy-score-wrap">
                        <div class="embuddy-score" id="score"></div>
                        <div id="badges"></div>
                    </div>
                    <div class="embuddy-sources" id="sources">
                        <h4>Verified Sources</h4>
                        <ul id="source-list"></ul>
                    </div>
                </div>
            </div>
        </div>
        <button class="embuddy-launcher idle" id="launcher">
            ${ICONS.launcher}
        </button>
    `;

    const launcher = shadow.getElementById('launcher');
    const card = shadow.getElementById('card');
    const closeBtn = shadow.getElementById('close-btn');
    const analyzeBtn = shadow.getElementById('analyze-btn');
    const inputText = shadow.getElementById('input-text');
    const resultArea = shadow.getElementById('result-area');
    const scoreEl = shadow.getElementById('score');
    const badgesEl = shadow.getElementById('badges');
    const sourceList = shadow.getElementById('source-list');

    let isOpen = false;

    function toggleWidget() {
        isOpen = !isOpen;
        if (isOpen) {
            card.classList.add('open');
            launcher.style.display = 'none';
            launcher.classList.remove('idle');
            setTimeout(() => inputText.focus(), 100);
        } else {
            card.classList.remove('open');
            launcher.style.display = 'flex';
            // Re-enable pulse after a delay
            setTimeout(() => launcher.classList.add('idle'), 2000);
        }
    }

    launcher.addEventListener('click', toggleWidget);
    closeBtn.addEventListener('click', toggleWidget);

    // Handle window resize for responsive behavior
    function handleResize() {
        const newDimensions = getResponsiveDimensions(baseConfig);
        const styleElement = shadow.querySelector('style');
        if (styleElement) {
            styleElement.textContent = `
                :host {
                    --embuddy-card-width: ${newDimensions.width}px;
                    --embuddy-card-height: ${newDimensions.height}px;
                }
            `;
        }
    }

    // Throttle resize events
    let resizeTimeout;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(handleResize, 150);
    });

    analyzeBtn.addEventListener('click', async () => {
        const text = inputText.value.trim();
        if (!text) return;

        analyzeBtn.disabled = true;
        analyzeBtn.innerHTML = `<div class="spinner"></div> Analyzing...`;
        resultArea.classList.remove('visible');

        try {
            const response = await fetch(`${API_BASE_URL}/api/validate`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text })
            });

            const data = await response.json();

            if (data.status === 'success') {
                scoreEl.textContent = `${data.analysis.credibility_score}%`;

                const isFact = data.analysis.is_fact;
                const badgeClass = isFact ? 'badge-fact' : 'badge-fake';
                const badgeIcon = isFact ? ICONS.check : ICONS.warn;
                const badgeText = isFact ? 'Credible' : 'Suspicious';

                badgesEl.innerHTML = `<span class="embuddy-badge ${badgeClass}">${badgeIcon} ${badgeText}</span>`;

                sourceList.innerHTML = data.analysis.sources
                    .map(url => `<li><a href="${url}" target="_blank">${ICONS.link} ${new URL(url).hostname}</a></li>`)
                    .join('');

                resultArea.classList.add('visible');
            }
        } catch (error) {
            console.error('EmBuddy Error:', error);
        } finally {
            analyzeBtn.disabled = false;
            analyzeBtn.innerHTML = `${ICONS.analyze} Analyze Text`;
        }
    });

})();
