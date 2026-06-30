        const ColorUtils = {
            hexToRgb(hex) {
                const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
                return result ? {
                    r: parseInt(result[1], 16),
                    g: parseInt(result[2], 16),
                    b: parseInt(result[3], 16)
                } : null;
            },

            rgbToHex(r, g, b) {
                return '#' + [r, g, b].map(x => {
                    const hex = Math.round(Math.max(0, Math.min(255, x))).toString(16);
                    return hex.length === 1 ? '0' + hex : hex;
                }).join('');
            },

            rgbToHsl(r, g, b) {
                r /= 255; g /= 255; b /= 255;
                const max = Math.max(r, g, b), min = Math.min(r, g, b);
                let h, s, l = (max + min) / 2;
                
                if (max === min) {
                    h = s = 0;
                } else {
                    const d = max - min;
                    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
                    switch (max) {
                        case r: h = (g - b) / d + (g < b ? 6 : 0); break;
                        case g: h = (b - r) / d + 2; break;
                        case b: h = (r - g) / d + 4; break;
                    }
                    h /= 6;
                }
                return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
            },

            hslToRgb(h, s, l) {
                h /= 360; s /= 100; l /= 100;
                let r, g, b;
                
                if (s === 0) {
                    r = g = b = l;
                } else {
                    const hue2rgb = (p, q, t) => {
                        if (t < 0) t += 1;
                        if (t > 1) t -= 1;
                        if (t < 1/6) return p + (q - p) * 6 * t;
                        if (t < 1/2) return q;
                        if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
                        return p;
                    };
                    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
                    const p = 2 * l - q;
                    r = hue2rgb(p, q, h + 1/3);
                    g = hue2rgb(p, q, h);
                    b = hue2rgb(p, q, h - 1/3);
                }
                return { r: Math.round(r * 255), g: Math.round(g * 255), b: Math.round(b * 255) };
            },

            getLuminance(r, g, b) {
                const a = [r, g, b].map(v => {
                    v /= 255;
                    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
                });
                return a[0] * 0.2126 + a[1] * 0.7152 + a[2] * 0.0722;
            },

            getContrastRatio(rgb1, rgb2) {
                const lum1 = this.getLuminance(rgb1.r, rgb1.g, rgb1.b);
                const lum2 = this.getLuminance(rgb2.r, rgb2.g, rgb2.b);
                const bright = Math.max(lum1, lum2);
                const dark = Math.min(lum1, lum2);
                return (bright + 0.05) / (dark + 0.05);
            },

            getTextColor(r, g, b) {
                const luminance = this.getLuminance(r, g, b);
                return luminance > 0.179 ? '#0f172a' : '#f8fafc';
            },

            randomHue() {
                return Math.floor(Math.random() * 360);
            },

            randomSaturation() {
                return Math.floor(Math.random() * 40) + 50; // 50-90
            },

            randomLightness() {
                return Math.floor(Math.random() * 40) + 30; // 30-70
            },

            randomColor() {
                return this.hslToRgb(
                    this.randomHue(),
                    this.randomSaturation(),
                    this.randomLightness()
                );
            },

            generatePalette(baseColor, scheme, count) {
                const { h, s, l } = this.rgbToHsl(baseColor.r, baseColor.g, baseColor.b);
                const colors = [];

                switch (scheme) {
                    case 'monochromatic':
                        for (let i = 0; i < count; i++) {
                            const newL = Math.max(15, Math.min(85, l + (i - Math.floor(count/2)) * 15 + (Math.random() - 0.5) * 10));
                            const newS = Math.max(20, Math.min(95, s + (Math.random() - 0.5) * 20));
                            colors.push(this.hslToRgb(h, newS, newL));
                        }
                        break;

                    case 'analogous':
                        for (let i = 0; i < count; i++) {
                            const hueShift = (i - Math.floor(count/2)) * 30 + (Math.random() - 0.5) * 15;
                            const newH = (h + hueShift + 360) % 360;
                            const newS = Math.max(30, Math.min(95, s + (Math.random() - 0.5) * 20));
                            const newL = Math.max(25, Math.min(80, l + (Math.random() - 0.5) * 15));
                            colors.push(this.hslToRgb(newH, newS, newL));
                        }
                        break;

                    case 'complementary':
                        colors.push(baseColor);
                        if (count > 1) {
                            colors.push(this.hslToRgb((h + 180) % 360, s, l));
                        }
                        for (let i = colors.length; i < count; i++) {
                            const useComplement = i % 2 === 1;
                            const baseH = useComplement ? (h + 180) % 360 : h;
                            const hueVar = (Math.random() - 0.5) * 30;
                            const newH = (baseH + hueVar + 360) % 360;
                            const newS = Math.max(30, Math.min(95, s + (Math.random() - 0.5) * 25));
                            const newL = Math.max(25, Math.min(80, l + (Math.random() - 0.5) * 20));
                            colors.push(this.hslToRgb(newH, newS, newL));
                        }
                        break;

                    case 'triadic':
                        const triadHues = [h, (h + 120) % 360, (h + 240) % 360];
                        for (let i = 0; i < count; i++) {
                            const baseH = triadHues[i % 3];
                            const hueVar = (Math.random() - 0.5) * 20;
                            const newH = (baseH + hueVar + 360) % 360;
                            const newS = Math.max(30, Math.min(95, s + (Math.random() - 0.5) * 20));
                            const newL = Math.max(25, Math.min(80, l + (Math.random() - 0.5) * 15));
                            colors.push(this.hslToRgb(newH, newS, newL));
                        }
                        break;

                    case 'tetradic':
                        const tetradHues = [h, (h + 180) % 360, (h + 90) % 360, (h + 270) % 360];
                        for (let i = 0; i < count; i++) {
                            const baseH = tetradHues[i % 4];
                            const hueVar = (Math.random() - 0.5) * 15;
                            const newH = (baseH + hueVar + 360) % 360;
                            const newS = Math.max(30, Math.min(95, s + (Math.random() - 0.5) * 20));
                            const newL = Math.max(25, Math.min(80, l + (Math.random() - 0.5) * 15));
                            colors.push(this.hslToRgb(newH, newS, newL));
                        }
                        break;

                    case 'random':
                    default:
                        for (let i = 0; i < count; i++) {
                            colors.push(this.randomColor());
                        }
                        break;
                }

                return colors.slice(0, count);
            }
        };

        const state = {
            colors: [],
            locked: new Set(),
            scheme: 'random',
            count: 5,
            showFormats: true,
            harmonyLock: false
        };

        const paletteGrid = document.getElementById('paletteGrid');
        const generateBtn = document.getElementById('generateBtn');
        const schemeButtons = document.querySelectorAll('.scheme-btn');
        const colorCountInput = document.getElementById('colorCount');
        const colorCountValue = document.getElementById('colorCountValue');
        const exportBtn = document.getElementById('exportBtn');
        const shareBtn = document.getElementById('shareBtn');
        const themeToggle = document.getElementById('themeToggle');
        const sunIcon = document.getElementById('sunIcon');
        const moonIcon = document.getElementById('moonIcon');
        const showFormatsCheckbox = document.getElementById('showFormats');
        const harmonyLockCheckbox = document.getElementById('harmonyLock');
        const toastContainer = document.getElementById('toastContainer');

        function applyTheme(isDark) {
            document.documentElement.dataset.theme = isDark ? 'dark' : 'light';
            localStorage.setItem('theme', isDark ? 'dark' : 'light');
            updateThemeIcons(isDark);
        }

        function initTheme() {
            const saved = localStorage.getItem('theme');
            const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
            const isDark = saved ? saved === 'dark' : prefersDark;
            applyTheme(isDark);
        }

        function updateThemeIcons(isDark) {
            sunIcon.classList.toggle('hidden', !isDark);
            moonIcon.classList.toggle('hidden', isDark);
            themeToggle.setAttribute('aria-label', isDark ? 'Switch to light theme' : 'Switch to dark theme');
            themeToggle.setAttribute('title', isDark ? 'Switch to light theme' : 'Switch to dark theme');
        }

        function toggleTheme() {
            const isDark = document.documentElement.dataset.theme !== 'dark';
            applyTheme(isDark);
        }

        function showToast(message, type = 'success') {
            const toast = document.createElement('div');
            toast.className = `toast ${type}`;
            toast.innerHTML = `
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="${type === 'success' ? 'text-green-400' : 'text-red-400'} flex-shrink-0">
                    ${type === 'success' 
                        ? '<polyline points="20 6 9 17 4 12"/>'
                        : '<circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/>'}
                </svg>
                <span>${message}</span>
            `;
            toastContainer.appendChild(toast);
            
            requestAnimationFrame(() => {
                toast.classList.add('show');
            });

            setTimeout(() => {
                toast.classList.remove('show');
                setTimeout(() => toast.remove(), 300);
            }, 3000);
        }

        function formatHex(rgb) {
            return ColorUtils.rgbToHex(rgb.r, rgb.g, rgb.b).toUpperCase();
        }

        function formatRgb(rgb) {
            return `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
        }

        function formatHsl(rgb) {
            const hsl = ColorUtils.rgbToHsl(rgb.r, rgb.g, rgb.b);
            return `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`;
        }

        function formatCssVar(rgb) {
            return `--color: ${formatHex(rgb)};`;
        }

        async function copyToClipboard(text, button) {
            try {
                await navigator.clipboard.writeText(text);
                showCopyFeedback(button, 'Copied!');
            } catch (err) {
                const textarea = document.createElement('textarea');
                textarea.value = text;
                textarea.style.position = 'fixed';
                textarea.style.opacity = '0';
                document.body.appendChild(textarea);
                textarea.select();
                document.execCommand('copy');
                document.body.removeChild(textarea);
                showCopyFeedback(button, 'Copied!');
            }
        }

        function showCopyFeedback(button, message) {
            let feedback = button.querySelector('.copy-feedback');
            if (!feedback) {
                feedback = document.createElement('div');
                feedback.className = 'copy-feedback';
                button.style.position = 'relative';
                button.appendChild(feedback);
            }
            feedback.textContent = message;
            feedback.classList.add('show');
            setTimeout(() => feedback.classList.remove('show'), 1500);
        }

        function renderPalette() {
            paletteGrid.innerHTML = '';
            
            state.colors.forEach((rgb, index) => {
                const hex = formatHex(rgb);
                const rgbStr = formatRgb(rgb);
                const hslStr = formatHsl(rgb);
                const textColor = ColorUtils.getTextColor(rgb.r, rgb.g, rgb.b);
                const isLocked = state.locked.has(index);
                
                const card = document.createElement('div');
                card.className = `color-card relative group ${isLocked ? 'locked' : ''}`;
                card.style.setProperty('--card-bg', hex);
                card.dataset.index = index;
                card.role = 'listitem';
                
                card.innerHTML = `
                    <div class="color-swatch absolute inset-0 rounded-xl" style="background: ${hex};"></div>
                    
                    <div class="relative z-10 h-full flex flex-col">
                        <div class="flex justify-end p-3">
                            <button 
                                class="btn-icon ${isLocked ? 'locked' : ''}" 
                                data-action="lock" 
                                data-index="${index}"
                                aria-label="${isLocked ? 'Unlock color' : 'Lock color'}"
                                aria-pressed="${isLocked}"
                                title="${isLocked ? 'Unlock' : 'Lock'}"
                            >
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="lock-open">
                                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                                    <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                                </svg>
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="lock-closed hidden">
                                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                                    <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                                    <line x1="12" y1="17" x2="12" y2="17"/>
                                </svg>
                            </button>
                        </div>
                        
                        <div class="flex-1 flex flex-col items-center justify-center p-4 text-center">
                            <div class="font-mono text-lg md:text-xl font-bold mb-2" style="color: ${textColor};">${hex}</div>
                            
                            <div class="formats-container w-full ${!state.showFormats ? 'hidden' : ''}" role="group" aria-label="Color formats">
                                <button class="format-value w-full text-left" data-format="rgb" data-value="${rgbStr}" title="Click to copy RGB">${rgbStr}</button>
                                <button class="format-value w-full text-left mt-1.5" data-format="hsl" data-value="${hslStr}" title="Click to copy HSL">${hslStr}</button>
                            </div>
                        </div>
                        
                        <div class="p-3 pt-0">
                            <button 
                                class="btn-secondary w-full justify-center gap-2" 
                                data-action="copy" 
                                data-value="${hex}"
                                aria-label="Copy ${hex} to clipboard"
                            >
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
                                    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
                                </svg>
                                Copy HEX
                            </button>
                        </div>
                    </div>
                `;
                
                paletteGrid.appendChild(card);
            });
            
            const cards = paletteGrid.querySelectorAll('.color-card');
            cards.forEach((card, i) => {
                card.style.opacity = '0';
                card.style.transform = 'translateY(20px)';
                setTimeout(() => {
                    card.style.transition = 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)';
                    card.style.opacity = '1';
                    card.style.transform = 'translateY(0)';
                }, i * 60);
            });
        }

        function generatePalette(animate = true) {
            let baseColor;
            
            if (state.harmonyLock && state.colors.length > 0) {
                let baseIndex = 0;
                for (let i = 0; i < state.colors.length; i++) {
                    if (!state.locked.has(i)) {
                        baseIndex = i;
                        break;
                    }
                }
                baseColor = state.colors[baseIndex];
            } else {
                baseColor = ColorUtils.randomColor();
            }
            
            const newColors = ColorUtils.generatePalette(baseColor, state.scheme, state.count);
            
            state.locked.forEach(index => {
                if (index < state.colors.length && index < newColors.length) {
                    newColors[index] = state.colors[index];
                }
            });
            
            const newLocked = new Set();
            state.locked.forEach(index => {
                if (index < newColors.length) newLocked.add(index);
            });
            state.locked = newLocked;
            
            state.colors = newColors;
            
            if (animate) {
                const cards = paletteGrid.querySelectorAll('.color-card');
                cards.forEach((card, i) => {
                    if (i < newColors.length) {
                        card.classList.add('generating');
                        setTimeout(() => card.classList.remove('generating'), 500);
                    }
                });
            }
            
            renderPalette();
        }

        function exportPalette() {
            const formats = {
                hex: state.colors.map(c => formatHex(c)),
                rgb: state.colors.map(c => formatRgb(c)),
                hsl: state.colors.map(c => formatHsl(c)),
                css: state.colors.map((c, i) => `--color-${i + 1}: ${formatHex(c)};`).join('\n'),
                scss: state.colors.map((c, i) => `$color-${i + 1}: ${formatHex(c)};`).join('\n'),
                json: JSON.stringify(state.colors.map((c, i) => ({
                    index: i + 1,
                    hex: formatHex(c),
                    rgb: formatRgb(c),
                    hsl: formatHsl(c)
                })), null, 2)
            };
            
            const blob = new Blob([JSON.stringify(formats, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `chromaflow-palette-${Date.now()}.json`;
            a.click();
            URL.revokeObjectURL(url);
            
            showToast('Palette exported as JSON');
        }

        async function sharePalette() {
            const paletteData = state.colors.map((c, i) => ({
                index: i + 1,
                hex: formatHex(c),
                rgb: formatRgb(c),
                hsl: formatHsl(c)
            }));
            
            const shareData = {
                title: 'ChromaFlow Palette',
                text: `Check out this color palette: ${paletteData.map(c => c.hex).join(', ')}`,
                url: window.location.href
            };
            
            try {
                if (navigator.share) {
                    await navigator.share(shareData);
                } else {
                    const text = `ChromaFlow Palette\n${paletteData.map(c => `${c.hex} (${c.rgb})`).join('\n')}`;
                    await navigator.clipboard.writeText(text);
                    showToast('Palette copied to clipboard!');
                }
            } catch (err) {
                if (err.name !== 'AbortError') {
                    showToast('Failed to share', 'error');
                }
            }
        }

        function handlePaletteClick(e) {
            const target = e.target.closest('[data-action]');
            if (!target) return;
            
            const action = target.dataset.action;
            const index = parseInt(target.dataset.index, 10);
            const value = target.dataset.value;
            
            switch (action) {
                case 'lock':
                    if (state.locked.has(index)) {
                        state.locked.delete(index);
                    } else {
                        state.locked.add(index);
                    }
                    renderPalette();
                    break;
                    
                case 'copy':
                    copyToClipboard(value, target);
                    break;
                    
                case 'format':
                    copyToClipboard(value, target);
                    break;
            }
        }

        function handleFormatClick(e) {
            const target = e.target.closest('.format-value');
            if (!target) return;
            
            const value = target.dataset.value;
            copyToClipboard(value, target);
            target.classList.add('copied');
            setTimeout(() => target.classList.remove('copied'), 1000);
        }

        function handleKeydown(e) {
            if (e.code === 'Space' && e.target.tagName !== 'INPUT' && e.target.tagName !== 'TEXTAREA') {
                e.preventDefault();
                generateBtn.click();
            }
            
            if (e.key >= '1' && e.key <= '5' && e.target.tagName !== 'INPUT') {
                const index = parseInt(e.key, 10) - 1;
                if (index < state.colors.length) {
                    if (state.locked.has(index)) {
                        state.locked.delete(index);
                    } else {
                        state.locked.add(index);
                    }
                    renderPalette();
                }
            }
            
            if (e.key === 'Escape') {
                if (state.locked.size > 0) {
                    state.locked.clear();
                    renderPalette();
                    showToast('All locks cleared');
                }
            }
        }

        function init() {
            initTheme();
            
            generatePalette(false);
            
            generateBtn.addEventListener('click', () => generatePalette(true));
            
            schemeButtons.forEach(btn => {
                btn.addEventListener('click', () => {
                    schemeButtons.forEach(b => {
                        b.classList.remove('active');
                        b.setAttribute('aria-pressed', 'false');
                    });
                    btn.classList.add('active');
                    btn.setAttribute('aria-pressed', 'true');
                    state.scheme = btn.dataset.scheme;
                    generatePalette(true);
                });
            });
            
            colorCountInput.addEventListener('input', (e) => {
                state.count = parseInt(e.target.value, 10);
                colorCountValue.textContent = state.count;
                generatePalette(true);
            });
            
            showFormatsCheckbox.addEventListener('change', (e) => {
                state.showFormats = e.target.checked;
                renderPalette();
            });
            
            harmonyLockCheckbox.addEventListener('change', (e) => {
                state.harmonyLock = e.target.checked;
            });
            
            exportBtn.addEventListener('click', exportPalette);
            shareBtn.addEventListener('click', sharePalette);
            themeToggle.addEventListener('click', toggleTheme);
            
            paletteGrid.addEventListener('click', handlePaletteClick);
            paletteGrid.addEventListener('click', handleFormatClick);
            
            document.addEventListener('keydown', handleKeydown);
            
            window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
                if (!localStorage.getItem('theme')) {
                    applyTheme(e.matches);
                }
            });
        }
        
        init();
