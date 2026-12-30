// Приветствие - крупная надпись на домашнем экране iPhone Duo (jinsb).
// Текст зависит от времени суток: утро 5-12, день 12-17, вечер 17-5 (в 03:37, как в демо - Good evening).
let on = true;
let roots = [], scannedAt = 0;
const TAG = 0x4C4F42;
const WORDS = {
  English: { morning: 'Good morning', afternoon: 'Good afternoon', evening: 'Good evening' },
  'Русский': { morning: 'Доброе утро', afternoon: 'Добрый день', evening: 'Добрый вечер' }
};

function partNow() {
  const h = new Date().getHours();
  if (h >= 5 && h < 12) return 'morning';
  if (h >= 12 && h < 17) return 'afternoon';
  return 'evening';
}

function textNow(part) {
  const lang = String(pref('lang') || 'English');
  const table = WORDS[lang] || WORDS.English;
  let text = table[part];
  const name = String(pref('name') || '').trim();
  if (name) text += ', ' + name;
  if (pref('icon')) text = (part === 'evening' ? '☾  ' : '☀  ') + text;
  return text;
}

function findRoots() {
  const now = Date.now();
  let ok = roots.length > 0 && now - scannedAt < 60000;
  if (ok) for (let i = 0; i < roots.length; i++) {
    try { if (!roots[i].window()) { ok = false; break; } } catch (e) { ok = false; break; }
  }
  if (!ok) { roots = views('SBRootFolderView'); scannedAt = now; }
  return roots;
}

function apply() {
  const list = findRoots();
  const size = Math.max(10, Math.min(60, Number(pref('size')) || 30));
  const alpha = Math.max(0.2, Math.min(1, Number(pref('alpha')) / 100 || 1));
  const text = textNow(partNow());
  for (let i = 0; i < list.length; i++) {
    try {
      const root = list[i];
      if (!root.window()) continue;
      let label = root.viewWithTag_(TAG);
      if (!label) {
        if (!on) continue;
        label = cls('UILabel').alloc().init();
        if (!label) continue;
        label.setTag_(TAG);
        label.setUserInteractionEnabled_(false);
        label.setNumberOfLines_(1);
        label.setTextAlignment_(0);
        label.setAdjustsFontSizeToFitWidth_(true);
        label.setMinimumScaleFactor_(0.5);
        root.addSubview_(label);
        whenGone(label, 'setHidden:', 1);
      }
      if (!on) { label.setHidden_(true); continue; }
      const b = root.bounds();
      const x = b[2] * Number(pref('left')) / 100;
      const y = b[3] * Number(pref('top')) / 100;
      label.setFont_(cls('UIFont').boldSystemFontOfSize_(size));
      label.setTextColor_(cls('UIColor').colorWithWhite_alpha_(1, alpha));
      label.setText_(text);
      label.setFrame_([x, y, Math.max(40, b[2] - x - 8), size * 1.5]);
      label.setHidden_(false);
    } catch (e) { log('greeting:', e); }
  }
}

function hideAll() {
  try {
    const list = views('SBRootFolderView');
    for (let i = 0; i < list.length; i++) {
      const label = list[i].viewWithTag_(TAG);
      if (label) label.setHidden_(true);
    }
  } catch (e) {}
}

onSwitch(function (state) { on = state; if (on) apply(); else hideAll(); });
onPrefs(function () { if (on) apply(); });
every(5, function () { if (on) apply(); });
apply();
