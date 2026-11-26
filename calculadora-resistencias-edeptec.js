 !function(){"use strict";
        const resistorRoot = document.getElementById('edeptec-resistor-calculator');
        if (!resistorRoot || resistorRoot.dataset.initialized === 'true') return;
        resistorRoot.dataset.initialized = 'true';

        const colors = [
            { name: 'Negro', hex: '#000000', digit: 0, mult: 1, temp: null },
            { name: 'Marrón', hex: '#8b4513', digit: 1, mult: 10, tol: 1, temp: 100 },
            { name: 'Rojo', hex: '#e53935', digit: 2, mult: 100, tol: 2, temp: 50 },
            { name: 'Naranja', hex: '#f28c28', digit: 3, mult: 1000, temp: 15 },
            { name: 'Amarillo', hex: '#fdd835', digit: 4, mult: 10000, temp: 25 },
            { name: 'Verde', hex: '#2e9d50', digit: 5, mult: 100000, tol: 0.5, temp: 20 },
            { name: 'Azul', hex: '#1976d2', digit: 6, mult: 1000000, tol: 0.25, temp: 10 },
            { name: 'Violeta', hex: '#8e44ad', digit: 7, mult: 10000000, tol: 0.1, temp: 5 },
            { name: 'Gris', hex: '#808080', digit: 8, mult: 100000000, tol: 0.05, temp: 1 },
            { name: 'Blanco', hex: '#f8f8f8', digit: 9, mult: 1000000000, temp: null },
            { name: 'Dorado', hex: '#d4af37', mult: 0.1, tol: 5, temp: null },
            { name: 'Plateado', hex: '#c0c0c0', mult: 0.01, tol: 10, temp: null },
            { name: 'Rosa', hex: '#e8a0bf', mult: 0.001, temp: null }
        ];
        const toleranceColors = colors.filter(c => c.tol !== undefined);
        const digitColors = colors.filter(c => c.digit !== undefined);
        const multiplierColors = colors.filter(c => c.mult !== undefined);
        const tempColors = colors.filter(c => c.temp !== null && c.temp !== undefined);
        const rolesByCount = {
            4: [{ id: 1, label: '1.ª cifra', type: 'digit' }, { id: 2, label: '2.ª cifra', type: 'digit' }, { id: 4, label: 'Multiplicador', type: 'mult' }, { id: 5, label: 'Tolerancia', type: 'tol' }],
            5: [{ id: 1, label: '1.ª cifra', type: 'digit' }, { id: 2, label: '2.ª cifra', type: 'digit' }, { id: 3, label: '3.ª cifra', type: 'digit' }, { id: 4, label: 'Multiplicador', type: 'mult' }, { id: 5, label: 'Tolerancia', type: 'tol' }],
            6: [{ id: 1, label: '1.ª cifra', type: 'digit' }, { id: 2, label: '2.ª cifra', type: 'digit' }, { id: 3, label: '3.ª cifra', type: 'digit' }, { id: 4, label: 'Multiplicador', type: 'mult' }, { id: 5, label: 'Tolerancia', type: 'tol' }, { id: 6, label: 'Coef. temperatura', type: 'temp' }]
        };
        let bandCount = 4;
        let selected = { 1: 'Marrón', 2: 'Negro', 3: 'Rojo', 4: 'Rojo', 5: 'Dorado', 6: 'Marrón' };

        const controls = resistorRoot.querySelector('#rc-controls');
        const valueEl = resistorRoot.querySelector('#rc-value');
        const detailsEl = resistorRoot.querySelector('#rc-details');
        const legendEl = resistorRoot.querySelector('#rc-legend');

        function optionsFor(type) {
            if (type === 'digit') return digitColors;
            if (type === 'mult') return multiplierColors;
            if (type === 'tol') return toleranceColors;
            return tempColors;
        }
        function renderControls() {
            controls.innerHTML = '';
            rolesByCount[bandCount].forEach(role => {
                const field = document.createElement('div');
                field.className = 'rc-field';
                const label = document.createElement('label');
                label.htmlFor = 'rc-band-' + role.id;
                label.textContent = role.label;
                const select = document.createElement('select');
                select.id = 'rc-band-' + role.id;
                select.setAttribute('aria-label', role.label);
                optionsFor(role.type).forEach(color => {
                    const option = document.createElement('option');
                    option.value = color.name;
                    option.textContent = color.name;
                    select.appendChild(option);
                });
                if (!optionsFor(role.type).some(c => c.name === selected[role.id])) {
                    selected[role.id] = optionsFor(role.type)[0].name;
                }
                select.value = selected[role.id];
                select.addEventListener('change', () => { selected[role.id] = select.value; update(); });
                field.append(label, select);
                controls.appendChild(field);
            });
        }
        function renderBands() {
            const visible = new Set(rolesByCount[bandCount].map(r => r.id));
            for (let i = 1; i <= 6; i++) {
                const band = resistorRoot.querySelector('#band-' + i);
                if (!band) continue;
                band.style.display = visible.has(i) ? '' : 'none';
                band.style.transition = 'fill .35s ease, opacity .25s ease';
                if (visible.has(i)) {
                    const color = colors.find(c => c.name === selected[i]);
                    if (color) { band.style.fill = color.hex; band.style.fillOpacity = '1'; }
                }
            }
        }
        function formatResistance(ohms) {
            if (!Number.isFinite(ohms)) return '—';
            const units = [{ v: 1e9, s: 'GΩ' }, { v: 1e6, s: 'MΩ' }, { v: 1e3, s: 'kΩ' }];
            for (const unit of units) if (ohms >= unit.v) return (ohms / unit.v).toLocaleString('es-EC', { maximumFractionDigits: 3 }) + ' ' + unit.s;
            if (ohms >= 1) return ohms.toLocaleString('es-EC', { maximumFractionDigits: 3 }) + ' Ω';
            return (ohms * 1000).toLocaleString('es-EC', { maximumFractionDigits: 3 }) + ' mΩ';
        }
        function update() {
            renderBands();
            const roles = rolesByCount[bandCount];
            const digits = roles.filter(r => r.type === 'digit').map(r => colors.find(c => c.name === selected[r.id]).digit);
            const multiplier = colors.find(c => c.name === selected[roles.find(r => r.type === 'mult').id]).mult;
            const tolerance = colors.find(c => c.name === selected[roles.find(r => r.type === 'tol').id]).tol;
            const base = Number(digits.join(''));
            const ohms = base * multiplier;
            valueEl.textContent = formatResistance(ohms);
            let detail = 'Tolerancia: ±' + tolerance + '%';
            if (bandCount === 6) {
                const temp = colors.find(c => c.name === selected[6]).temp;
                detail += ' · Coeficiente de temperatura: ' + temp + ' ppm/°C';
            }
            detailsEl.textContent = detail;
        }
        resistorRoot.querySelectorAll('[data-bands]').forEach(button => {
            button.addEventListener('click', () => {
                bandCount = Number(button.dataset.bands);
                resistorRoot.querySelectorAll('[data-bands]').forEach(b => b.setAttribute('aria-pressed', String(b === button)));
                renderControls();
                update();
            }); 
        });
        
        renderControls();
        update();
    }();
