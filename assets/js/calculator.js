/* ==========================================================================
   TestSanitär – Offerten-Rechner
   Konfiguration, Preislogik (CHF-Richtwerte als Spanne [von, bis]) und UI.
   Wird auf offerte.html in #calc-root gerendert.
   ========================================================================== */
(function () {
  'use strict';

  var SITE = { tel: '061 123 45 67', telRaw: '+41611234567' };

  /* ---- 1) Projekttypen ---------------------------------------------------- */
  var CALC_TYPES = [
    { id: 'bad',     icon: 'bath',     label: 'Badezimmer renovieren', sub: 'Komplett oder teilweise' },
    { id: 'umbau',   icon: 'droplets', label: 'Küche · WC · Waschküche', sub: 'Umbau & Erneuerung' },
    { id: 'neubau',  icon: 'building', label: 'Neubau-Installation',     sub: 'Sanitär ab Rohbau' },
    { id: 'notfall', icon: 'zap',      label: 'Rohrbruch · Notfall',     sub: 'Leck · Verstopfung · Schaden', emergency: true },
    { id: 'wartung', icon: 'gauge',    label: 'Wartung & Service',       sub: 'Vorsorge & Reparatur' }
  ];
  var RENO_TYPES = ['bad', 'umbau', 'neubau'];

  /* ---- 2) Detail-Optionen je Typ ------------------------------------------ */
  var BAD_ERSETZEN = [
    { id: 'dusche',    icon: 'shower-head', label: 'Dusche',     add: [1500, 3200] },
    { id: 'badewanne', icon: 'bath',        label: 'Badewanne',  add: [1800, 4000] },
    { id: 'wc',        icon: 'droplets',    label: 'WC',         add: [800, 1700] },
    { id: 'lavabo',    icon: 'droplet',     label: 'Lavabo',     add: [600, 1400] },
    { id: 'alles',     icon: 'sparkles',    label: 'Alles neu',  add: [5000, 11000] }
  ];
  var ALTER_OPTS = [
    { id: 'neu',    icon: 'check',   label: 'Unter 10 Jahre', sub: 'Moderne Installation', mult: 0.95 },
    { id: 'mittel', icon: 'clock',   label: '10–25 Jahre',    sub: 'Solider Bestand',      mult: 1.0 },
    { id: 'alt',    icon: 'history', label: 'Über 25 Jahre',  sub: 'Evtl. neue Leitungen', mult: 1.18 }
  ];
  var BAD_FLIESEN = [
    { id: 'inkl', icon: 'grid',   label: 'Mit Bau- & Fliesenarbeiten', sub: 'Komplette Sanierung', mult: 1.35 },
    { id: 'nur',  icon: 'wrench', label: 'Nur Sanitär',                sub: 'Geräte & Armaturen',  mult: 1.0 }
  ];
  var UMBAU_BEREICH = [
    { id: 'kueche',      icon: 'droplets', label: 'Küche',         sub: 'Spüle & Anschlüsse',  base: [4000, 11000] },
    { id: 'wc',          icon: 'droplet',  label: 'WC / Gäste-WC', sub: 'Kompakt',             base: [2500, 6000] },
    { id: 'waschkueche', icon: 'waves',    label: 'Waschküche',    sub: 'Anschlüsse & Becken', base: [2000, 5000] },
    { id: 'mehrere',     icon: 'layers',   label: 'Mehrere',       sub: 'Mehrere Bereiche',    base: [7000, 16000] }
  ];
  var UMBAU_UMFANG = [
    { id: 'geraete',  icon: 'wrench',   label: 'Nur Geräte',    sub: 'Armaturen ersetzen', mult: 0.7 },
    { id: 'teil',     icon: 'hammer',   label: 'Teilumbau',     sub: 'Teilweise erneuern', mult: 1.0 },
    { id: 'komplett', icon: 'sparkles', label: 'Komplettumbau', sub: 'Alles erneuern',     mult: 1.5 }
  ];
  var NEUBAU_AUSBAU = [
    { id: 'rohbau',   icon: 'building',     label: 'Rohbau',           sub: 'Installation ab Rohbau', mult: 1.0 },
    { id: 'verputzt', icon: 'paint-roller', label: 'Bereits verputzt', sub: 'Aufwändigerer Einbau',   mult: 1.25 }
  ];
  var NOTFALL_ART = [
    { id: 'rohrbruch',     icon: 'droplets', label: 'Rohrbruch',        sub: 'Leck orten & stoppen', base: [250, 700] },
    { id: 'wasserschaden', icon: 'waves',    label: 'Wasserschaden',    sub: 'Mehrere Stellen',      base: [400, 1500] },
    { id: 'verstopfung',   icon: 'droplet',  label: 'Verstopfung',      sub: 'Abfluss / Leitung',    base: [180, 480] },
    { id: 'boiler',        icon: 'flame',    label: 'Boiler / Heizung', sub: 'Kein Warmwasser',      base: [300, 900] }
  ];
  var WARTUNG_ART = [
    { id: 'einmal',    icon: 'wrench',         label: 'Einmalige Wartung', sub: 'Einzeltermin',          base: [150, 400] },
    { id: 'abo',       icon: 'calendar-check', label: 'Wartungs-Abo',      sub: 'Jährlich, inkl. Check', base: [280, 600] },
    { id: 'reparatur', icon: 'gauge',          label: 'Reparatur',         sub: 'Defektes Bauteil',      base: [200, 700] }
  ];

  /* ---- 3) Ausstattung & Qualität ------------------------------------------ */
  var QUALITY = [
    { id: 'einstieg', icon: 'wallet', label: 'Einstieg', sub: 'Solide Standard-Qualität',         mult: 0.85 },
    { id: 'mittel',   icon: 'star',   label: 'Mittel',   sub: 'Gutes Preis-Leistungs-Verhältnis', mult: 1.0 },
    { id: 'premium',  icon: 'crown',  label: 'Premium',  sub: 'Design & Top-Marken',              mult: 1.4 }
  ];
  var BRANDS = ['Geberit', 'Laufen', 'Hansgrohe', 'Duravit', 'Keine Präferenz'];
  var EXTRAS = [
    { id: 'regendusche',  icon: 'shower-head', label: 'Regendusche',          add: [400, 900] },
    { id: 'thermostat',   icon: 'thermometer', label: 'Thermostat-Armatur',   add: [250, 600] },
    { id: 'spuelkasten',  icon: 'droplets',    label: 'Unterputz-Spülkasten', add: [350, 800] },
    { id: 'bodenheizung', icon: 'flame',       label: 'Bodenheizung',         add: [1200, 3000] }
  ];

  /* ---- 4) Standort & Zeitrahmen -------------------------------------------- */
  var ZEITRAHMEN = [
    { id: 'sofort',   icon: 'zap',            label: 'So schnell wie möglich', sub: 'Dringend',       mult: 1.08 },
    { id: 'monate',   icon: 'calendar-check', label: 'In 1–3 Monaten',         sub: 'Geplant',        mult: 1.0 },
    { id: 'flexibel', icon: 'clock',          label: 'Flexibel',               sub: 'Kein Zeitdruck', mult: 0.98 }
  ];

  /* ---- 5) Preislogik -------------------------------------------------------- */
  function roundChf(n) {
    var step = n >= 10000 ? 100 : n >= 2000 ? 50 : 10;
    return Math.round(n / step) * step;
  }
  function fmtChf(n) { return Math.round(n).toLocaleString('de-CH'); }
  function byId(list, id) {
    for (var i = 0; i < list.length; i++) { if (list[i].id === id) return list[i]; }
    return null;
  }

  function priceFor(data) {
    var t = data.type;
    if (!t) return null;
    var d = data.details || {};
    var q = data.quality || {};
    var lo = 0, hi = 0;
    function add(a) { if (a) { lo += a[0]; hi += a[1]; } }
    function mul(m) { lo *= m; hi *= m; }

    if (t === 'bad') {
      var size = d.size || 5;
      add([size * 1500, size * 2600]);
      (d.ersetzen || []).forEach(function (id) { add((byId(BAD_ERSETZEN, id) || {}).add); });
      mul((byId(ALTER_OPTS, d.alter) || {}).mult || 1);
      mul((byId(BAD_FLIESEN, d.fliesen) || {}).mult || 1);
    } else if (t === 'umbau') {
      add((byId(UMBAU_BEREICH, d.bereich) || {}).base || [3000, 8000]);
      if (!d.bereich) { lo = 0; hi = 0; }
      else {
        mul((byId(UMBAU_UMFANG, d.umfang) || {}).mult || 1);
        mul((byId(ALTER_OPTS, d.alter) || {}).mult || 1);
      }
    } else if (t === 'neubau') {
      var baeder = d.baeder || 1;
      add([baeder * 7000, baeder * 14000]);
      mul(1 + ((d.stockwerke || 1) - 1) * 0.12);
      mul((byId(NEUBAU_AUSBAU, d.ausbau) || {}).mult || 1);
    } else if (t === 'notfall') {
      add((byId(NOTFALL_ART, d.art) || {}).base);
      if (!d.art) return null;
    } else if (t === 'wartung') {
      add((byId(WARTUNG_ART, d.art) || {}).base);
      if (!d.art) return null;
    }

    if (RENO_TYPES.indexOf(t) >= 0) {
      mul((byId(QUALITY, q.preisklasse) || {}).mult || 1);
      (q.extras || []).forEach(function (id) { add((byId(EXTRAS, id) || {}).add); });
    }
    mul((byId(ZEITRAHMEN, (data.contact || {}).zeitrahmen) || {}).mult || 1);
    if (t === 'notfall') mul(1.2); // Notdienst-Zuschlag
    if (hi <= 0) return null;
    return { lo: roundChf(lo), hi: roundChf(hi) };
  }

  /* Kurze "Das ist enthalten"-Liste für die Ergebnis-Seite */
  function includedSummary(data) {
    var t = data.type, d = data.details || {}, q = data.quality || {};
    var items = [];
    if (t === 'bad') {
      items.push('Demontage & fachgerechte Entsorgung');
      var fx = (d.ersetzen || []).map(function (id) { return (byId(BAD_ERSETZEN, id) || {}).label; }).filter(Boolean);
      if (fx.length) items.push('Neue Objekte: ' + fx.join(', '));
      items.push(d.fliesen === 'inkl' ? 'Bau-, Abdichtungs- & Fliesenarbeiten' : 'Sanitärinstallation & Anschlüsse');
      items.push('Qualität: ' + ((byId(QUALITY, q.preisklasse) || {}).label || 'Mittel'));
    } else if (t === 'umbau') {
      items.push('Demontage & Entsorgung der Altobjekte');
      items.push(((byId(UMBAU_BEREICH, d.bereich) || {}).label || '') + ' – ' + ((byId(UMBAU_UMFANG, d.umfang) || {}).label || ''));
      items.push('Sanitärinstallation & Anschlüsse');
      items.push('Qualität: ' + ((byId(QUALITY, q.preisklasse) || {}).label || 'Mittel'));
    } else if (t === 'neubau') {
      items.push((d.baeder || 1) + ' Bad/WC über ' + (d.stockwerke || 1) + ' Stockwerk(e)');
      items.push('Komplette Sanitär-Rohinstallation & Anschlüsse');
      items.push('Sanitärapparate in Qualität: ' + ((byId(QUALITY, q.preisklasse) || {}).label || 'Mittel'));
    } else if (t === 'notfall') {
      items.push('Sofort-Einsatz & Schadenlokalisierung');
      items.push(((byId(NOTFALL_ART, d.art) || {}).label || '') + ' – Eindämmung & Reparatur');
      items.push('Anfahrt & Material (nach Aufwand)');
    } else if (t === 'wartung') {
      items.push((byId(WARTUNG_ART, d.art) || {}).label || '');
      items.push('Funktionsprüfung & Protokoll');
    }
    var ex = (q.extras || []).map(function (id) { return (byId(EXTRAS, id) || {}).label; }).filter(Boolean);
    if (RENO_TYPES.indexOf(t) >= 0 && ex.length) items.push('Extras: ' + ex.join(', '));
    return items.filter(Boolean);
  }

  /* Zusammenfassungs-Chips (Icon / Label / Wert) */
  function summaryRows(data) {
    var t = data.type, d = data.details || {}, q = data.quality || {};
    var type = byId(CALC_TYPES, t) || {};
    var rows = [{ icon: type.icon, label: 'Projekt', value: type.label }];
    if (t === 'bad') {
      rows.push({ icon: 'ruler', label: 'Grösse', value: (d.size || 5) + ' m²' });
      rows.push({ icon: 'grid', label: 'Umfang', value: (byId(BAD_FLIESEN, d.fliesen) || {}).label || '—' });
      rows.push({ icon: 'star', label: 'Qualität', value: (byId(QUALITY, q.preisklasse) || {}).label || '—' });
    } else if (t === 'umbau') {
      rows.push({ icon: 'layers', label: 'Bereich', value: (byId(UMBAU_BEREICH, d.bereich) || {}).label || '—' });
      rows.push({ icon: 'hammer', label: 'Umfang', value: (byId(UMBAU_UMFANG, d.umfang) || {}).label || '—' });
      rows.push({ icon: 'star', label: 'Qualität', value: (byId(QUALITY, q.preisklasse) || {}).label || '—' });
    } else if (t === 'neubau') {
      rows.push({ icon: 'bath', label: 'Bäder / WC', value: String(d.baeder || 1) });
      rows.push({ icon: 'layers', label: 'Stockwerke', value: String(d.stockwerke || 1) });
      rows.push({ icon: 'star', label: 'Qualität', value: (byId(QUALITY, q.preisklasse) || {}).label || '—' });
    } else if (t === 'notfall') {
      rows.push({ icon: 'droplets', label: 'Art', value: (byId(NOTFALL_ART, d.art) || {}).label || '—' });
      rows.push({ icon: 'zap', label: 'Dringlichkeit', value: 'Notdienst' });
    } else if (t === 'wartung') {
      rows.push({ icon: 'gauge', label: 'Leistung', value: (byId(WARTUNG_ART, d.art) || {}).label || '—' });
    }
    rows.push({ icon: 'map-pin', label: 'Ort', value: (data.contact || {}).ort || (data.contact || {}).plz || '—' });
    return rows;
  }

  function detailsComplete(data) {
    var t = data.type, d = data.details || {};
    if (t === 'bad') return (d.ersetzen || []).length > 0 && !!d.alter && !!d.fliesen;
    if (t === 'umbau') return !!d.bereich && !!d.umfang && !!d.alter;
    if (t === 'neubau') return (d.baeder || 0) >= 1 && (d.stockwerke || 0) >= 1 && !!d.ausbau;
    if (t === 'notfall') return !!d.art;
    if (t === 'wartung') return !!d.art;
    return false;
  }

  /* =========================================================================
     UI
  ========================================================================= */
  var root = document.getElementById('calc-root');
  if (!root) return;

  function freshState() {
    return {
      step: 0,
      type: null,
      details: {},
      quality: { preisklasse: 'mittel', marke: '', extras: [] },
      contact: { plz: '', ort: '', zeitrahmen: 'monate', name: '', phone: '', email: '', rueckruf: false },
      errors: {},
      sent: false
    };
  }
  var state = freshState();

  function isReno() { return RENO_TYPES.indexOf(state.type) >= 0; }
  /* Schrittfolge: Projekt → Details → (Ausstattung) → Kontakt → Ergebnis */
  function stepList() {
    return isReno()
      ? ['typ', 'details', 'ausstattung', 'kontakt', 'ergebnis']
      : ['typ', 'details', 'kontakt', 'ergebnis'];
  }
  function currentStepId() { return stepList()[state.step]; }

  function detailDefaults(type) {
    if (type === 'bad') return { size: 5, ersetzen: [], alter: null, fliesen: null };
    if (type === 'neubau') return { baeder: 1, stockwerke: 1, ausbau: null };
    return {};
  }

  function detailTitle(type) {
    return {
      bad: 'Ihr Badezimmer',
      umbau: 'Küche · WC · Waschküche',
      neubau: 'Ihr Neubau-Projekt',
      notfall: 'Was ist passiert?',
      wartung: 'Welche Leistung brauchen Sie?'
    }[type] || 'Projektdetails';
  }

  /* ---- HTML-Bausteine ------------------------------------------------------- */
  var ic = function (name) { return window.TS.iconSvg(name); };
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function optCard(opts) {
    // opts: { icon, label, sub, active, action, value, badge }
    return '<button type="button" class="opt-card' + (opts.active ? ' is-active' : '') + '"' +
      ' data-action="' + opts.action + '" data-value="' + esc(opts.value) + '" aria-pressed="' + (opts.active ? 'true' : 'false') + '">' +
      '<span class="opt-card-icon">' + ic(opts.icon) + '</span>' +
      '<span style="min-width:0">' +
      '<span class="opt-card-label">' + esc(opts.label) + '</span>' +
      (opts.sub ? '<span class="opt-card-sub">' + esc(opts.sub) + '</span>' : '') +
      (opts.badge && opts.active ? '<span class="opt-badge">' + ic('zap') + 'Notdienst</span>' : '') +
      '</span>' +
      '<span class="opt-card-check">' + ic('check') + '</span>' +
      '</button>';
  }

  function group(label, hint, inner) {
    return '<div class="calc-group">' +
      '<div class="calc-group-label">' + esc(label) + '</div>' +
      (hint ? '<div class="calc-group-hint">' + esc(hint) + '</div>' : '') +
      inner + '</div>';
  }

  function optionsGrid(cols, html) {
    return '<div class="calc-options calc-options--' + cols + '">' + html + '</div>';
  }

  function calcField(key, label, value, opts) {
    opts = opts || {};
    var err = state.errors[key];
    return '<label class="calc-field' + (err ? ' has-error' : '') + '">' +
      '<span>' + esc(label) + '</span>' +
      '<input type="' + (opts.type || 'text') + '"' + (opts.inputmode ? ' inputmode="' + opts.inputmode + '"' : '') +
      ' data-field="' + key + '" value="' + esc(value) + '" placeholder="' + esc(opts.placeholder || '') + '">' +
      (err ? '<span class="field-error">' + esc(err) + '</span>' : '') +
      '</label>';
  }

  /* ---- Schritt-Inhalte -------------------------------------------------------- */
  function stepTyp() {
    return '<h3>Was dürfen wir für Sie tun?</h3>' +
      '<p class="calc-step-hint">Wählen Sie Ihr Projekt – die Schätzung ist kostenlos und unverbindlich.</p>' +
      optionsGrid(2, CALC_TYPES.map(function (t) {
        return optCard({ icon: t.icon, label: t.label, sub: t.sub, active: state.type === t.id, action: 'set-type', value: t.id, badge: t.emergency });
      }).join(''));
  }

  function stepDetails() {
    var t = state.type, d = state.details;
    var html = '<h3>' + esc(detailTitle(t)) + '</h3>';

    if (t === 'bad') {
      html += group('Wie gross ist das Bad?', 'Grobe Schätzung genügt.',
        '<div class="calc-slider">' +
        '<div class="calc-slider-value"><span data-slider-display>' + d.size + '</span><small>m²</small></div>' +
        '<input type="range" min="2" max="16" step="1" value="' + d.size + '" data-action="slider" data-key="size" aria-label="Badgrösse in m²">' +
        '<div class="calc-slider-scale"><span>2 m²</span><span>16 m²</span></div>' +
        '</div>');
      html += group('Was soll ersetzt werden?', 'Mehrfachauswahl möglich.',
        optionsGrid(3, BAD_ERSETZEN.map(function (o) {
          return optCard({ icon: o.icon, label: o.label, active: (d.ersetzen || []).indexOf(o.id) >= 0, action: 'toggle-ersetzen', value: o.id });
        }).join('')));
      html += group('Alter der bestehenden Installation', '',
        optionsGrid(3, ALTER_OPTS.map(function (o) {
          return optCard({ icon: o.icon, label: o.label, sub: o.sub, active: d.alter === o.id, action: 'set-detail:alter', value: o.id });
        }).join('')));
      html += group('Umfang der Arbeiten', '',
        optionsGrid(2, BAD_FLIESEN.map(function (o) {
          return optCard({ icon: o.icon, label: o.label, sub: o.sub, active: d.fliesen === o.id, action: 'set-detail:fliesen', value: o.id });
        }).join('')));
    } else if (t === 'umbau') {
      html += group('Welcher Bereich?', '',
        optionsGrid(4, UMBAU_BEREICH.map(function (o) {
          return optCard({ icon: o.icon, label: o.label, sub: o.sub, active: d.bereich === o.id, action: 'set-detail:bereich', value: o.id });
        }).join('')));
      html += group('Wie umfangreich?', '',
        optionsGrid(3, UMBAU_UMFANG.map(function (o) {
          return optCard({ icon: o.icon, label: o.label, sub: o.sub, active: d.umfang === o.id, action: 'set-detail:umfang', value: o.id });
        }).join('')));
      html += group('Alter der bestehenden Installation', '',
        optionsGrid(3, ALTER_OPTS.map(function (o) {
          return optCard({ icon: o.icon, label: o.label, sub: o.sub, active: d.alter === o.id, action: 'set-detail:alter', value: o.id });
        }).join('')));
    } else if (t === 'neubau') {
      html +=
        '<div class="calc-stepper">' +
        '<div><div class="calc-stepper-label">Anzahl Bäder / WC</div><div class="calc-stepper-sub">Inkl. Gäste-WC</div></div>' +
        '<div class="calc-stepper-controls">' +
        '<button type="button" data-action="step-num" data-key="baeder" data-dir="-1" aria-label="weniger"' + ((d.baeder || 1) <= 1 ? ' disabled' : '') + '>' + ic('minus') + '</button>' +
        '<span class="calc-stepper-num">' + (d.baeder || 1) + '</span>' +
        '<button type="button" data-action="step-num" data-key="baeder" data-dir="1" aria-label="mehr"' + ((d.baeder || 1) >= 8 ? ' disabled' : '') + '>' + ic('plus') + '</button>' +
        '</div></div>' +
        '<div class="calc-stepper">' +
        '<div><div class="calc-stepper-label">Anzahl Stockwerke</div><div class="calc-stepper-sub">Mit Sanitär-Installation</div></div>' +
        '<div class="calc-stepper-controls">' +
        '<button type="button" data-action="step-num" data-key="stockwerke" data-dir="-1" aria-label="weniger"' + ((d.stockwerke || 1) <= 1 ? ' disabled' : '') + '>' + ic('minus') + '</button>' +
        '<span class="calc-stepper-num">' + (d.stockwerke || 1) + '</span>' +
        '<button type="button" data-action="step-num" data-key="stockwerke" data-dir="1" aria-label="mehr"' + ((d.stockwerke || 1) >= 5 ? ' disabled' : '') + '>' + ic('plus') + '</button>' +
        '</div></div>';
      html += group('Bauphase', '',
        optionsGrid(2, NEUBAU_AUSBAU.map(function (o) {
          return optCard({ icon: o.icon, label: o.label, sub: o.sub, active: d.ausbau === o.id, action: 'set-detail:ausbau', value: o.id });
        }).join('')));
    } else if (t === 'notfall') {
      html += optionsGrid(2, NOTFALL_ART.map(function (o) {
        return optCard({ icon: o.icon, label: o.label, sub: o.sub, active: d.art === o.id, action: 'set-detail:art', value: o.id });
      }).join(''));
      html +=
        '<div class="calc-emergency">' +
        '<div class="calc-emergency-text">' +
        '<span class="icon-tile">' + ic('zap') + '</span>' +
        '<p>Akuter Notfall? Am besten sofort anrufen – wir sind in der Regel in 30&nbsp;Minuten vor Ort.</p>' +
        '</div>' +
        '<a class="btn btn--red btn--sm" href="tel:' + SITE.telRaw + '">' + ic('phone') + SITE.tel + '</a>' +
        '</div>';
    } else if (t === 'wartung') {
      html += optionsGrid(3, WARTUNG_ART.map(function (o) {
        return optCard({ icon: o.icon, label: o.label, sub: o.sub, active: d.art === o.id, action: 'set-detail:art', value: o.id });
      }).join(''));
    }
    return html;
  }

  function stepAusstattung() {
    var q = state.quality;
    var html = '<h3>Ausstattung & Qualität</h3>';
    html += group('Preisklasse', 'Bestimmt Materialien und Apparate.',
      optionsGrid(3, QUALITY.map(function (o) {
        return optCard({ icon: o.icon, label: o.label, sub: o.sub, active: q.preisklasse === o.id, action: 'set-quality:preisklasse', value: o.id });
      }).join('')));
    html += group('Marken-Präferenz', 'Optional – wir beraten Sie gerne.',
      '<div class="calc-chips">' + BRANDS.map(function (b) {
        return '<button type="button" class="' + (q.marke === b ? 'is-active' : '') + '" data-action="set-brand" data-value="' + esc(b) + '" aria-pressed="' + (q.marke === b ? 'true' : 'false') + '">' + esc(b) + '</button>';
      }).join('') + '</div>');
    html += group('Extras', 'Mehrfachauswahl möglich.',
      optionsGrid(4, EXTRAS.map(function (o) {
        return optCard({ icon: o.icon, label: o.label, active: (q.extras || []).indexOf(o.id) >= 0, action: 'toggle-extra', value: o.id });
      }).join('')));
    return html;
  }

  function stepKontakt() {
    var c = state.contact;
    var html = '<h3>Standort & Kontakt</h3>' +
      '<p class="calc-step-hint">Für Anfahrt, regionale Planung und Ihre persönliche Offerte.</p>';
    html += group('Wo befindet sich das Objekt?', '',
      '<div class="calc-options calc-options--2" style="grid-template-columns:140px 1fr">' +
      calcField('plz', 'PLZ *', c.plz, { inputmode: 'numeric', placeholder: '4057' }) +
      calcField('ort', 'Ort', c.ort, { placeholder: 'Basel' }) +
      '</div>');
    html += group('Wunsch-Zeitrahmen', '',
      optionsGrid(3, ZEITRAHMEN.map(function (o) {
        return optCard({ icon: o.icon, label: o.label, sub: o.sub, active: c.zeitrahmen === o.id, action: 'set-contact:zeitrahmen', value: o.id });
      }).join('')));
    html += group('Ihre Kontaktdaten', '',
      '<div class="calc-options calc-options--2">' +
      calcField('name', 'Name *', c.name, { placeholder: 'Vor- und Nachname' }) +
      calcField('phone', 'Telefon *', c.phone, { type: 'tel', placeholder: '079 123 45 67' }) +
      '</div>' +
      '<div style="margin-top:14px">' + calcField('email', 'E-Mail *', c.email, { type: 'email', placeholder: 'ihre@email.ch' }) + '</div>' +
      '<button type="button" class="calc-checkbox' + (c.rueckruf ? ' is-checked' : '') + '" data-action="toggle-rueckruf" aria-pressed="' + (c.rueckruf ? 'true' : 'false') + '">' +
      '<span class="calc-checkbox-box">' + ic('check') + '</span>' +
      '<span>Bitte rufen Sie mich innerhalb von 24&nbsp;Stunden zurück.</span>' +
      '</button>' +
      '<p style="margin-top:14px;font-size:12px;color:rgba(255,255,255,.5)">* Pflichtfeld · Ihre Daten behandeln wir vertraulich und unverbindlich.</p>');
    return html;
  }

  function stepErgebnis() {
    if (state.sent) {
      return '<div class="calc-sent">' +
        '<div class="calc-sent-icon">' + ic('check-circle') + '</div>' +
        '<h3>Vielen Dank, ' + esc((state.contact.name || '').split(' ')[0] || 'gerne') + '!</h3>' +
        '<p>Ihre Anfrage ist bei uns eingegangen. Wir melden uns ' + (state.contact.rueckruf ? 'innerhalb von 24 Stunden' : 'innert weniger Stunden') + ' mit Ihrer verbindlichen Offerte.</p>' +
        '<div class="calc-result-ctas" style="max-width:420px;margin-inline:auto">' +
        '<a class="btn btn--ghost" href="tel:' + SITE.telRaw + '">' + ic('phone') + SITE.tel + '</a>' +
        '</div>' +
        '<button type="button" class="calc-reset" data-action="reset">Neue Berechnung starten</button>' +
        '</div>';
    }

    var est = priceFor(state);
    var included = includedSummary(state);
    var rows = summaryRows(state);
    var isEmergency = state.type === 'notfall';
    var html = '';

    if (isEmergency) {
      html += '<div class="calc-emergency" style="margin-top:0;margin-bottom:20px">' +
        '<div class="calc-emergency-text">' +
        '<span class="icon-tile">' + ic('zap') + '</span>' +
        '<p><strong style="color:#fff">Notdienst – rund um die Uhr.</strong> Bei akuten Schäden zählt jede Minute: Rufen Sie uns direkt an.</p>' +
        '</div>' +
        '<a class="btn btn--red btn--sm" href="tel:' + SITE.telRaw + '">' + ic('phone-call') + SITE.tel + '</a>' +
        '</div>';
    }

    html += '<div class="calc-price-card">' +
      '<div class="calc-price-label">Unverbindliche Richtpreis-Schätzung</div>' +
      '<div class="calc-price-value">' +
      (est ? '<span class="ca">ca. CHF</span>' + fmtChf(est.lo) + '&thinsp;–&thinsp;' + fmtChf(est.hi) : '—') +
      '</div>' +
      '<p class="calc-price-note">Spanne abhängig von Material, Zugänglichkeit und tatsächlichem Aufwand. Endgültige Offerte nach kurzer Begutachtung.</p>' +
      '</div>';

    if (included.length) {
      html += '<div class="calc-included"><h4>Das ist enthalten</h4><ul>' +
        included.map(function (it) { return '<li>' + ic('check') + '<span>' + esc(it) + '</span></li>'; }).join('') +
        '</ul></div>';
    }

    html += '<ul class="calc-summary">' + rows.map(function (r) {
      return '<li><span class="icon-tile">' + ic(r.icon || 'check') + '</span>' +
        '<span style="min-width:0"><span class="calc-summary-lbl">' + esc(r.label) + '</span>' +
        '<span class="calc-summary-val">' + esc(r.value) + '</span></span></li>';
    }).join('') + '</ul>';

    html += '<div class="calc-result-ctas">' +
      '<a class="btn btn--ghost" href="tel:' + SITE.telRaw + '">' + ic('phone') + 'Anrufen · ' + SITE.tel + '</a>' +
      '<button type="button" class="btn btn--red" data-action="confirm">' + ic('send') + 'Offerte anfordern</button>' +
      '</div>' +
      '<button type="button" class="calc-reset" data-action="reset">Neue Berechnung starten</button>';
    return html;
  }

  /* ---- Validierung ------------------------------------------------------------ */
  function validateContact() {
    var c = state.contact;
    var er = {};
    if (!/^\d{4}$/.test(c.plz.trim())) er.plz = 'Bitte gültige PLZ angeben.';
    if (!c.name.trim()) er.name = 'Bitte Ihren Namen angeben.';
    if (!/^[+\d][\d\s/().-]{6,}$/.test(c.phone.trim())) er.phone = 'Bitte gültige Telefonnummer angeben.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email.trim())) er.email = 'Bitte gültige E-Mail angeben.';
    return er;
  }

  function canProceed() {
    var id = currentStepId();
    if (id === 'typ') return !!state.type;
    if (id === 'details') return detailsComplete(state);
    if (id === 'ausstattung') return true;
    if (id === 'kontakt') return true; // Validierung beim Klick auf "Weiter"
    return false;
  }

  /* ---- Render ------------------------------------------------------------------- */
  var STEP_NAMES = { typ: 'Projekt', details: 'Details', ausstattung: 'Ausstattung', kontakt: 'Kontakt', ergebnis: 'Ergebnis' };

  function render() {
    var steps = stepList();
    var id = currentStepId();
    var total = steps.length;
    var isResult = id === 'ergebnis';
    var pct = Math.round(((state.step + (isResult ? 1 : 0.5)) / total) * 100);

    var body = { typ: stepTyp, details: stepDetails, ausstattung: stepAusstattung, kontakt: stepKontakt, ergebnis: stepErgebnis }[id]();

    var navHtml = '';
    if (!state.sent) {
      navHtml = '<div class="calc-nav">' +
        (state.step > 0
          ? '<button type="button" class="btn btn--back" data-action="back">Zurück</button>'
          : '<span></span>') +
        (!isResult
          ? '<button type="button" class="btn btn--blue" data-action="next"' + (canProceed() ? '' : ' disabled') + '>Weiter' + ic('arrow-right') + '</button>'
          : '') +
        '</div>';
    }

    root.innerHTML =
      '<div class="calc-progress">' +
      '<span class="calc-progress-label">' + (state.sent ? 'Anfrage gesendet' : STEP_NAMES[id]) + '</span>' +
      '<span class="calc-progress-count">Schritt ' + Math.min(state.step + 1, total) + ' / ' + total + '</span>' +
      '</div>' +
      '<div class="calc-bar"><div class="calc-bar-fill" style="width:' + (state.sent ? 100 : pct) + '%"></div></div>' +
      '<div class="calc-step">' + body + '</div>' +
      navHtml;

    bind();
  }

  /* ---- Events --------------------------------------------------------------------- */
  function bind() {
    root.querySelectorAll('[data-action]').forEach(function (el) {
      var action = el.getAttribute('data-action');

      if (action === 'slider') {
        el.addEventListener('input', function () {
          state.details[el.getAttribute('data-key')] = Number(el.value);
          var disp = root.querySelector('[data-slider-display]');
          if (disp) disp.textContent = el.value;
        });
        return;
      }

      el.addEventListener('click', function () {
        var value = el.getAttribute('data-value');

        if (action === 'set-type') {
          if (state.type !== value) {
            state.type = value;
            state.details = detailDefaults(value);
          }
          state.step = 1;
        } else if (action === 'toggle-ersetzen') {
          var arr = state.details.ersetzen || [];
          var ix = arr.indexOf(value);
          if (ix >= 0) arr.splice(ix, 1); else arr.push(value);
          state.details.ersetzen = arr;
        } else if (action.indexOf('set-detail:') === 0) {
          state.details[action.split(':')[1]] = value;
        } else if (action.indexOf('set-quality:') === 0) {
          state.quality[action.split(':')[1]] = value;
        } else if (action.indexOf('set-contact:') === 0) {
          state.contact[action.split(':')[1]] = value;
        } else if (action === 'set-brand') {
          state.quality.marke = state.quality.marke === value ? '' : value;
        } else if (action === 'toggle-extra') {
          var ex = state.quality.extras || [];
          var i2 = ex.indexOf(value);
          if (i2 >= 0) ex.splice(i2, 1); else ex.push(value);
          state.quality.extras = ex;
        } else if (action === 'toggle-rueckruf') {
          state.contact.rueckruf = !state.contact.rueckruf;
        } else if (action === 'step-num') {
          var key = el.getAttribute('data-key');
          var dir = Number(el.getAttribute('data-dir'));
          var max = key === 'baeder' ? 8 : 5;
          state.details[key] = Math.min(max, Math.max(1, (state.details[key] || 1) + dir));
        } else if (action === 'back') {
          state.step = Math.max(0, state.step - 1);
          state.errors = {};
        } else if (action === 'next') {
          if (currentStepId() === 'kontakt') {
            readContactInputs();
            var er = validateContact();
            state.errors = er;
            if (Object.keys(er).length) { render(); return; }
          }
          state.step = Math.min(stepList().length - 1, state.step + 1);
        } else if (action === 'confirm') {
          state.sent = true;
        } else if (action === 'reset') {
          state = freshState();
        }
        render();
      });
    });

    /* Kontakt-Inputs: Wert in den State spiegeln, ohne neu zu rendern */
    root.querySelectorAll('[data-field]').forEach(function (input) {
      input.addEventListener('input', function () {
        state.contact[input.getAttribute('data-field')] = input.value;
      });
    });
  }

  function readContactInputs() {
    root.querySelectorAll('[data-field]').forEach(function (input) {
      state.contact[input.getAttribute('data-field')] = input.value;
    });
  }

  document.addEventListener('DOMContentLoaded', render);
})();
