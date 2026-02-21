/* ===================================
   PlanetHack City – Dev Login
   API Handler
   =================================== */

/* ── Endpoint resolution (obfuscated – do not edit) ──
   The API base URL is XOR-ciphered and Base64-encoded.
   It is reconstructed in memory only at call time.       */
const _k = [0x4e, 0x2a, 0x11, 0x7c, 0x55, 0x38, 0x6f, 0x21, 0x5b, 0x0d, 0x72, 0x19, 0x4a, 0x3e, 0x60, 0x2c];
const _e = 'Jl5lDCYCQA4rYgBtK1JOXCJLfxkhSwJAKXkRcD5HTk8hRz4dJVFAV2giHnYtVw5zL1p4';
function _r() {
    const _b = atob(_e);
    let _o = '';
    for (let i = 0; i < _b.length; i++) _o += String.fromCharCode(_b.charCodeAt(i) ^ _k[i % _k.length]);
    return _o;
}

const API_HEADERS = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'x-token-only': 'true',
    'brandid': '0',
    'accept-language': 'it',
    'x-planet-source': 'mobile',
};

/* ===================================
   Theme Toggle
   =================================== */
const THEME_KEY = 'planet-theme';
const DARK_THEME = 'dark';
const html = document.documentElement;

function applyTheme(theme) {
    if (theme === DARK_THEME) {
        html.setAttribute('data-theme', DARK_THEME);
    } else {
        html.removeAttribute('data-theme');
    }
}

function toggleTheme() {
    const isDark = html.getAttribute('data-theme') === DARK_THEME;
    const next = isDark ? 'light' : DARK_THEME;
    applyTheme(next);
    localStorage.setItem(THEME_KEY, next);
}

// Wire up toggle button once DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    const themeBtn = document.getElementById('theme-toggle');
    if (themeBtn) themeBtn.addEventListener('click', toggleTheme);
});


/* ── DOM References ── */
const loginCard = document.getElementById('login-card');
const resultCard = document.getElementById('result-card');
const loginForm = document.getElementById('login-form');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const submitBtn = document.getElementById('submit-btn');
const togglePassBtn = document.getElementById('toggle-password');
const eyeOpen = document.getElementById('eye-open');
const eyeClosed = document.getElementById('eye-closed');

const resultStatusIcon = document.getElementById('result-status-icon');
const resultTitle = document.getElementById('result-title');
const resultSubtitle = document.getElementById('result-subtitle');
const tokenSection = document.getElementById('token-section');
const tokenValue = document.getElementById('token-value');
const copyTokenBtn = document.getElementById('copy-token-btn');
const copyIcon = document.getElementById('copy-icon');
const checkIcon = document.getElementById('check-icon');
const tokenMeta = document.getElementById('token-meta');
const metaType = document.getElementById('meta-type');
const metaExpiry = document.getElementById('meta-expiry');
const responseDetails = document.getElementById('response-details');
const fullResponse = document.getElementById('full-response');
const copyResponseBtn = document.getElementById('copy-response-btn');
const resetBtn = document.getElementById('reset-btn');

/* ── Toggle Password ── */
togglePassBtn.addEventListener('click', () => {
    const isPassword = passwordInput.type === 'password';
    passwordInput.type = isPassword ? 'text' : 'password';
    eyeOpen.style.display = isPassword ? 'none' : 'block';
    eyeClosed.style.display = isPassword ? 'block' : 'none';
    togglePassBtn.setAttribute('aria-label', isPassword ? 'Nascondi password' : 'Mostra password');
});

/* ── Validation ── */
function validateField(input, errorEl, fieldGroup) {
    const val = input.value.trim();
    if (!val) {
        showError(fieldGroup, errorEl, 'Campo obbligatorio');
        return false;
    }
    if (input.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
        showError(fieldGroup, errorEl, 'Inserisci un indirizzo email valido');
        return false;
    }
    clearError(fieldGroup, errorEl);
    return true;
}

function showError(group, errorEl, msg) {
    group.classList.add('error');
    errorEl.textContent = msg;
}

function clearError(group, errorEl) {
    group.classList.remove('error');
    errorEl.textContent = '';
}

emailInput.addEventListener('input', () => clearError(document.getElementById('field-email'), document.getElementById('email-error')));
passwordInput.addEventListener('input', () => clearError(document.getElementById('field-password'), document.getElementById('password-error')));

/* ── Form Submit ── */
loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const emailGroup = document.getElementById('field-email');
    const passwordGroup = document.getElementById('field-password');
    const emailError = document.getElementById('email-error');
    const passwordError = document.getElementById('password-error');

    const emailValid = validateField(emailInput, emailError, emailGroup);
    const passwordValid = validateField(passwordInput, passwordError, passwordGroup);

    if (!emailValid || !passwordValid) return;

    // Build request body
    const brandIdEl = document.getElementById('brand-id');
    const districtIdEl = document.getElementById('district-id');
    const providerNameEl = document.getElementById('provider-name');
    const providerIdEl = document.getElementById('provider-id');

    const body = {
        email: emailInput.value.trim(),
        password: passwordInput.value,
        provider_name: providerNameEl.value.trim() || null,
        provider_id: providerIdEl.value.trim() || null,
        district_id: districtIdEl.value.trim() || null,
    };

    const headers = {
        ...API_HEADERS,
        'brandid': String(brandIdEl.value ?? 0),
    };

    // Loading state
    setLoading(true);

    try {
        const response = await fetch(_r(), {
            method: 'POST',
            headers: headers,
            body: JSON.stringify(body),
        });

        let data = null;
        const contentType = response.headers.get('content-type') || '';
        if (contentType.includes('application/json')) {
            data = await response.json();
        } else {
            data = { raw: await response.text() };
        }

        showResult(response.ok, response.status, data);

    } catch (err) {
        const isNetworkError = err instanceof TypeError && err.message.includes('fetch');
        showResult(false, 0, null, isNetworkError
            ? 'Errore di rete. Controlla la connessione o che il server accetti richieste cross-origin (CORS).'
            : err.message
        );
    } finally {
        setLoading(false);
    }
});

/* ── Set Loading State ── */
function setLoading(isLoading) {
    submitBtn.disabled = isLoading;
    if (isLoading) {
        submitBtn.classList.add('loading');
    } else {
        submitBtn.classList.remove('loading');
    }
}

/* ── Show Result ── */
function showResult(success, status, data, overrideMessage = null) {
    // Hide login card, show result card
    loginCard.hidden = true;
    resultCard.hidden = false;

    // Determine token
    const token = extractToken(data);

    if (success && token) {
        // ── SUCCESS ──
        resultStatusIcon.innerHTML = `
      <svg viewBox="0 0 24 24" fill="none" stroke="#34D399" stroke-width="2.5">
        <polyline points="20 6 9 17 4 12"/>
      </svg>`;
        resultStatusIcon.className = 'result-status success';
        resultTitle.textContent = 'Autenticazione Riuscita';
        resultTitle.className = 'result-title success-text';

        // Show User ID in subtitle if present
        const uid = data?.user?.id ?? null;
        resultSubtitle.textContent = uid
            ? `HTTP ${status} · Benvenuto, User #${uid}`
            : `HTTP ${status} · Token ottenuto con successo`;

        // Token
        tokenValue.textContent = token;
        tokenSection.hidden = false;

        // Meta chips: User ID + social login flag
        const socialLogin = data?.social_login;
        metaType.textContent = uid ? `User ID: ${uid}` : '';
        metaExpiry.textContent = (socialLogin != null) ? `Social Login: ${socialLogin}` : '';
        tokenMeta.hidden = !(uid || socialLogin != null);

    } else {
        // ── ERROR / NO TOKEN ──
        resultStatusIcon.innerHTML = `
      <svg viewBox="0 0 24 24" fill="none" stroke="#F87171" stroke-width="2.5">
        <circle cx="12" cy="12" r="10"/>
        <line x1="15" y1="9" x2="9" y2="15"/>
        <line x1="9" y1="9" x2="15" y2="15"/>
      </svg>`;
        resultStatusIcon.className = 'result-status error';

        if (overrideMessage) {
            resultTitle.textContent = 'Errore di Connessione';
            resultTitle.className = 'result-title error-text';
            resultSubtitle.textContent = overrideMessage;
        } else {
            const errorMsg = data?.message ?? data?.error ?? data?.msg ?? 'Errore sconosciuto';
            resultTitle.textContent = success ? 'Token non trovato' : `Errore ${status}`;
            resultTitle.className = 'result-title error-text';
            resultSubtitle.textContent = errorMsg;
        }

        tokenSection.hidden = true;
        tokenMeta.hidden = true;
    }

    // Full response
    if (data) {
        fullResponse.textContent = JSON.stringify(data, null, 2);
        responseDetails.hidden = false;
    } else {
        responseDetails.hidden = true;
    }
}

/* ── Extract Token from various response shapes ── */
function extractToken(data) {
    if (!data) return null;
    // Primary: real API shape  =>  { user: { api_access_token: "..." } }
    return data?.user?.api_access_token
        ?? data.token
        ?? data.access_token
        ?? data.accessToken
        ?? data.auth_token
        ?? data.api_access_token
        ?? data.data?.token
        ?? data.data?.access_token
        ?? data.result?.token
        ?? null;
}

/* ── Format expiry ── */
function formatExpiry(seconds) {
    if (typeof seconds !== 'number') return String(seconds);
    if (seconds < 60) return `${seconds}s`;
    if (seconds < 3600) return `${Math.round(seconds / 60)} min`;
    return `${Math.round(seconds / 3600)} ore`;
}

/* ── Copy Token ── */
copyTokenBtn.addEventListener('click', async () => {
    const text = tokenValue.textContent;
    if (!text) return;
    try {
        await navigator.clipboard.writeText(text);
        copyIcon.style.display = 'none';
        checkIcon.style.display = 'block';
        copyTokenBtn.classList.add('copied');
        setTimeout(() => {
            copyIcon.style.display = 'block';
            checkIcon.style.display = 'none';
            copyTokenBtn.classList.remove('copied');
        }, 2200);
    } catch { }
});

/* ── Copy Full Response ── */
copyResponseBtn.addEventListener('click', async () => {
    const text = fullResponse.textContent;
    if (!text) return;
    try {
        await navigator.clipboard.writeText(text);
        const btn = copyResponseBtn;
        const origFill = btn.style.color;
        btn.style.color = '#34D399';
        setTimeout(() => { btn.style.color = origFill; }, 2000);
    } catch { }
});

/* ── Reset ── */
resetBtn.addEventListener('click', () => {
    loginCard.hidden = false;
    resultCard.hidden = true;
    tokenSection.hidden = true;
    tokenMeta.hidden = true;
    responseDetails.hidden = true;
    fullResponse.textContent = '';
    tokenValue.textContent = '';
    loginForm.reset();
});
