/**
 * JWT Interpreter — UI Controller
 */

(function () {
    'use strict';

    // --- DOM References ---
    const input = document.getElementById('jwt-input');
    const btnExample = document.getElementById('btn-example');
    const btnClear = document.getElementById('btn-clear');
    const tokenPreview = document.getElementById('token-preview');
    const errorSection = document.getElementById('error-section');
    const errorMessages = document.getElementById('error-messages');
    const statusBar = document.getElementById('status-bar');
    const statusBadge = document.getElementById('status-badge');
    const panels = document.getElementById('panels');
    const headerJson = document.getElementById('header-json');
    const payloadJson = document.getElementById('payload-json');
    const signatureRaw = document.getElementById('signature-raw');
    const algoInfo = document.getElementById('algo-info');
    const claimsSection = document.getElementById('claims-section');
    const claimsCount = document.getElementById('claims-count');
    const claimsTbody = document.getElementById('claims-tbody');
    const toast = document.getElementById('toast');

    let debounceTimer = null;

    // --- Initialize ---
    function init() {
        input.addEventListener('input', onInputChange);
        input.addEventListener('paste', onPaste);
        btnExample.addEventListener('click', loadExample);
        btnClear.addEventListener('click', clearAll);

        // Copy buttons
        document.querySelectorAll('.panel__copy-btn').forEach((btn) => {
            btn.addEventListener('click', onCopyClick);
        });

        // Check if there's a token in the URL hash
        const hashToken = decodeURIComponent(window.location.hash.slice(1));
        if (hashToken && hashToken.includes('.')) {
            input.value = hashToken;
            decode(hashToken);
        }
    }

    // --- Event Handlers ---
    function onInputChange() {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => {
            decode(input.value);
        }, 200);
    }

    function onPaste(e) {
        // Decode immediately on paste
        clearTimeout(debounceTimer);
        setTimeout(() => {
            decode(input.value);
        }, 10);
    }

    function loadExample() {
        input.value = EXAMPLE_JWT;
        input.focus();
        decode(EXAMPLE_JWT);
    }

    function clearAll() {
        input.value = '';
        hideResults();
        input.focus();
        window.location.hash = '';
    }

    // --- Decode & Render ---
    function decode(raw) {
        const token = raw.trim();

        if (!token) {
            hideResults();
            return;
        }

        const result = decodeJWT(token);

        if (result.errors.length > 0) {
            showErrors(result.errors);
            hideResults(true); // keep errors visible
            renderTokenPreview(result.segments, token);
            return;
        }

        hideErrors();
        renderTokenPreview(result.segments, token);
        renderStatus(result.status);
        renderPanels(result);
        renderClaims(result.claims);
    }

    // --- Token Preview (colored segments) ---
    function renderTokenPreview(segments, raw) {
        if (!segments.header && !segments.payload && !segments.signature) {
            tokenPreview.classList.remove('visible');
            return;
        }

        tokenPreview.innerHTML =
            `<span class="seg-header">${escapeHtml(segments.header)}</span>` +
            `<span class="seg-dot">.</span>` +
            `<span class="seg-payload">${escapeHtml(segments.payload)}</span>` +
            `<span class="seg-dot">.</span>` +
            `<span class="seg-signature">${escapeHtml(segments.signature)}</span>`;

        tokenPreview.classList.add('visible');
    }

    // --- Status Badge ---
    function renderStatus(status) {
        if (!status) {
            statusBar.classList.remove('visible');
            return;
        }

        statusBadge.className = `status-badge status-badge--${status.status}`;
        statusBadge.textContent = `${status.emoji} ${status.message}`;
        statusBar.classList.add('visible');
    }

    // --- Decoded Panels ---
    function renderPanels(result) {
        headerJson.textContent = result.headerJSON || '';
        payloadJson.textContent = result.payloadJSON || '';
        signatureRaw.textContent = result.signature || '';

        if (result.algorithmDescription) {
            algoInfo.textContent = `🔐 ${result.header.alg} — ${result.algorithmDescription}`;
            algoInfo.style.display = 'block';
        } else {
            algoInfo.style.display = 'none';
        }

        panels.classList.add('visible');
    }

    // --- Claims Table ---
    function renderClaims(claims) {
        if (!claims || claims.length === 0) {
            claimsSection.classList.remove('visible');
            return;
        }

        claimsCount.textContent = `${claims.length} claim${claims.length !== 1 ? 's' : ''}`;

        claimsTbody.innerHTML = claims
            .map(
                (c) => `
        <tr>
          <td><span class="claim-key">${escapeHtml(c.key)}</span></td>
          <td><span class="claim-value${c.isTimestamp ? ' claim-value--timestamp' : ''}">${escapeHtml(c.formattedValue)}</span></td>
          <td><span class="claim-desc">${c.description ? escapeHtml(c.description) : '—'}</span></td>
        </tr>`
            )
            .join('');

        claimsSection.classList.add('visible');
    }

    // --- Errors ---
    function showErrors(errors) {
        errorMessages.innerHTML = errors.map((e) => `<p class="error-card__message">${escapeHtml(e)}</p>`).join('');
        errorSection.classList.add('visible');
    }

    function hideErrors() {
        errorSection.classList.remove('visible');
    }

    // --- Hide Results ---
    function hideResults(keepErrors) {
        tokenPreview.classList.remove('visible');
        statusBar.classList.remove('visible');
        panels.classList.remove('visible');
        claimsSection.classList.remove('visible');
        if (!keepErrors) {
            hideErrors();
        }
    }

    // --- Copy to Clipboard ---
    function onCopyClick(e) {
        const btn = e.currentTarget;
        const targetId = btn.getAttribute('data-copy');
        const targetEl = document.getElementById(targetId);
        if (!targetEl) return;

        const text = targetEl.textContent;
        navigator.clipboard.writeText(text).then(() => {
            showToast('Copied to clipboard!');
            btn.textContent = 'Copied!';
            btn.classList.add('copied');
            setTimeout(() => {
                btn.textContent = 'Copy';
                btn.classList.remove('copied');
            }, 1500);
        });
    }

    // --- Toast ---
    function showToast(message) {
        toast.textContent = message;
        toast.classList.add('visible');
        setTimeout(() => {
            toast.classList.remove('visible');
        }, 2000);
    }

    // --- Utils ---
    function escapeHtml(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }

    // --- Start ---
    init();
})();
