document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('qrForm');
    const tabs = document.querySelectorAll('.tab');
    const previewArea = document.getElementById('previewArea');
    const qrPlaceholder = document.getElementById('qrPlaceholder');
    const qrContainer = document.getElementById('qrCode');
    const statusBadge = document.getElementById('statusBadge');
    const downloadPng = document.getElementById('downloadPng');
    const downloadSvg = document.getElementById('downloadSvg');
    const copyData = document.getElementById('copyData');
    const themeToggle = document.getElementById('themeToggle');
    const toast = document.getElementById('toast');

    let currentType = 'url';
    let currentData = '';
    let qrInstance = null;

    // Theme handling
    const savedTheme = localStorage.getItem('qrcodepro-theme');
    if (savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
        document.documentElement.setAttribute('data-theme', 'dark');
    }

    themeToggle.addEventListener('click', () => {
        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        document.documentElement.setAttribute('data-theme', isDark ? 'light' : 'dark');
        localStorage.setItem('qrcodepro-theme', isDark ? 'light' : 'dark');
    });

    // Tab switching
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            currentType = tab.dataset.type;
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            document.querySelectorAll('.field').forEach(f => f.classList.add('hidden'));
            document.getElementById(`${currentType}Field`).classList.remove('hidden');
            resetPreview();
        });
    });

    function resetPreview() {
        qrContainer.innerHTML = '';
        qrContainer.classList.remove('has-code');
        qrPlaceholder.style.display = 'flex';
        statusBadge.textContent = 'Ready';
        statusBadge.classList.remove('success');
        downloadPng.disabled = true;
        downloadSvg.disabled = true;
        copyData.disabled = true;
        currentData = '';
    }

    function getInputValue(type) {
        switch (type) {
            case 'url':
                return document.getElementById('urlInput').value.trim();
            case 'text':
                return document.getElementById('textInput').value.trim();
            case 'email': {
                const email = document.getElementById('emailInput').value.trim();
                if (!email) return '';
                const subject = document.getElementById('emailSubject').value.trim();
                const body = document.getElementById('emailBody').value.trim();
                let mailto = `mailto:${email}`;
                const params = [];
                if (subject) params.push(`subject=${encodeURIComponent(subject)}`);
                if (body) params.push(`body=${encodeURIComponent(body)}`);
                if (params.length) mailto += `?${params.join('&')}`;
                return mailto;
            }
            case 'phone':
                return `tel:${document.getElementById('phoneInput').value.trim()}`;
            case 'wifi': {
                const ssid = document.getElementById('wifiSsid').value.trim();
                if (!ssid) return '';
                const pass = document.getElementById('wifiPassword').value;
                const enc = document.getElementById('wifiEncryption').value;
                const hidden = document.getElementById('wifiHidden').checked;
                return `WIFI:T:${enc};S:${escapeWifi(ssid)};P:${escapeWifi(pass)};H:${hidden ? 'true' : 'false'};;`;
            }
            case 'sms': {
                const number = document.getElementById('smsNumber').value.trim();
                if (!number) return '';
                const message = document.getElementById('smsMessage').value.trim();
                return message ? `smsto:${number}:${message}` : `smsto:${number}`;
            }
            case 'vcard': {
                const first = document.getElementById('vcFirstName').value.trim();
                const last = document.getElementById('vcLastName').value.trim();
                const phone = document.getElementById('vcPhone').value.trim();
                const email = document.getElementById('vcEmail').value.trim();
                const org = document.getElementById('vcOrg').value.trim();
                const url = document.getElementById('vcUrl').value.trim();
                if (!first && !last && !phone && !email) return '';
                let vcard = 'BEGIN:VCARD\nVERSION:3.0\n';
                vcard += `FN:${first} ${last}\n`.replace('  ', ' ').trim() + '\n';
                if (first || last) vcard += `N:${last};${first};;;\n`;
                if (phone) vcard += `TEL:${phone}\n`;
                if (email) vcard += `EMAIL:${email}\n`;
                if (org) vcard += `ORG:${org}\n`;
                if (url) vcard += `URL:${url}\n`;
                vcard += 'END:VCARD';
                return vcard;
            }
            default:
                return '';
        }
    }

    function escapeWifi(str) {
        return str.replace(/([\\;:,"])/g, '\\$1');
    }

    function validate(type, data) {
        if (!data) return 'Please fill in the required fields.';
        if (type === 'url') {
            try {
                const url = new URL(data.startsWith('http') ? data : `https://${data}`);
                if (!['http:', 'https:'].includes(url.protocol)) return 'URL must start with http:// or https://';
            } catch {
                return 'Please enter a valid URL.';
            }
        }
        if (type === 'email') {
            const emailPart = data.replace(/^mailto:/, '').split('?')[0];
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailPart)) return 'Please enter a valid email address.';
        }
        return null;
    }

    function generateQR() {
        const data = getInputValue(currentType);
        const error = validate(currentType, data);

        if (error) {
            showToast(error, true);
            resetPreview();
            return;
        }

        const size = parseInt(document.getElementById('qrSize').value, 10);
        const level = parseInt(document.getElementById('qrLevel').value, 10);
        const dark = document.getElementById('qrDark').value;
        const light = document.getElementById('qrLight').value;

        qrContainer.innerHTML = '';
        qrInstance = new QRCode(qrContainer, {
            text: data,
            width: size,
            height: size,
            colorDark: dark,
            colorLight: light,
            correctLevel: level,
            useSVG: false
        });

        currentData = data;
        qrContainer.classList.add('has-code');
        qrPlaceholder.style.display = 'none';
        statusBadge.textContent = 'Generated';
        statusBadge.classList.add('success');
        downloadPng.disabled = false;
        downloadSvg.disabled = false;
        copyData.disabled = false;
    }

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        generateQR();
    });

    // Live update on option changes after first generation
    ['qrSize', 'qrLevel', 'qrDark', 'qrLight'].forEach(id => {
        document.getElementById(id).addEventListener('change', () => {
            if (currentData) generateQR();
        });
    });

    function getCanvas() {
        return qrContainer.querySelector('canvas');
    }

    function getImage() {
        return qrContainer.querySelector('img');
    }

    downloadPng.addEventListener('click', () => {
        const canvas = getCanvas();
        if (!canvas) return;
        const link = document.createElement('a');
        link.download = `qrcode-${currentType}-${Date.now()}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
        showToast('PNG downloaded');
    });

    downloadSvg.addEventListener('click', () => {
        const size = parseInt(document.getElementById('qrSize').value, 10);
        const dark = document.getElementById('qrDark').value;
        const light = document.getElementById('qrLight').value;
        const level = ['M', 'L', 'H', 'Q'][parseInt(document.getElementById('qrLevel').value, 10)];

        // Use QRCode.js SVG rendering temporarily to capture SVG
        const tempDiv = document.createElement('div');
        tempDiv.style.position = 'absolute';
        tempDiv.style.left = '-9999px';
        document.body.appendChild(tempDiv);
        const svgQR = new QRCode(tempDiv, {
            text: currentData,
            width: size,
            height: size,
            colorDark: dark,
            colorLight: light,
            correctLevel: parseInt(document.getElementById('qrLevel').value, 10),
            useSVG: true
        });

        // Give it a tick to render
        requestAnimationFrame(() => {
            const svg = tempDiv.querySelector('svg');
            if (svg) {
                svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
                svg.setAttribute('width', size);
                svg.setAttribute('height', size);
                const blob = new Blob([svg.outerHTML], { type: 'image/svg+xml;charset=utf-8' });
                const url = URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.download = `qrcode-${currentType}-${Date.now()}.svg`;
                link.href = url;
                link.click();
                URL.revokeObjectURL(url);
                showToast('SVG downloaded');
            } else {
                // Fallback: convert canvas to SVG via data URL not possible; generate QRCode-lib SVG manually
                showToast('SVG unavailable, try PNG');
            }
            document.body.removeChild(tempDiv);
        });
    });

    copyData.addEventListener('click', async () => {
        try {
            await navigator.clipboard.writeText(currentData);
            showToast('QR data copied to clipboard');
        } catch {
            showToast('Could not copy data', true);
        }
    });

    function showToast(message, isError = false) {
        toast.textContent = message;
        toast.style.background = isError ? '#ef4444' : 'var(--text)';
        toast.style.color = isError ? '#fff' : 'var(--bg)';
        toast.classList.add('show');
        setTimeout(() => toast.classList.remove('show'), 2500);
    }
});
