// Приветствие - крупная надпись на домашнем экране (jinsb).
let on = true;
let roots = [], scannedAt = 0, toastShown = false;
const TAG = 0x4C4F42, ICON = 0x4C4F44, TOAST = 0x4C4F45;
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
function symbolFor(part) {
  return part === 'evening' ? 'moon.stars.fill' : part === 'morning' ? 'sunrise.fill' : 'sun.max.fill';
}
function textNow(part) {
  const lang = String(pref('lang') || 'English');
  const table = WORDS[lang] || WORDS.English;
  let text = table[part];
  const name = String(pref('name') || '').trim();
  if (name) text += ', ' + name;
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
function showToast(root) {
  if (toastShown || !pref('toast')) return;
  toastShown = true;
  try {
    const t = cls('UILabel').alloc().init();
    if (!t) return;
    const b = root.bounds();
    const w = Math.min(320, b[2] - 40);
    t.setTag_(TOAST);
    t.setText_('Duo Home · разработчик: @nentroe');
    t.setFont_(cls('UIFont').systemFontOfSize_weight_(13, 0.3));
    t.setTextColor_(cls('UIColor').colorWithWhite_alpha_(1, 0.95));
    t.setTextAlignment_(1);
    t.setNumberOfLines_(1);
    t.setBackgroundColor_(cls('UIColor').colorWithWhite_alpha_(0, 0.6));
    const layer = t.layer();
    if (layer) { layer.setCornerRadius_(15); layer.setMasksToBounds_(true); }
    t.setFrame_([(b[2] - w) / 2, b[3] - 160, w, 30]);
    t.setHidden_(false);
    root.addSubview_(t);
    whenGone(t, 'setHidden:', 1);
    after(4, function () { try { t.setHidden_(true); } catch (e) {} });
  } catch (e) { log('toast:', e); }
}
function apply() {
  const list = findRoots();
  const size = Math.max(10, Math.min(60, Number(pref('size')) || 30));
  const alpha = Math.max(0.2, Math.min(1, Number(pref('alpha')) / 100 || 1));
  const part = partNow();
  const text = textNow(part);
  const wantIcon = !!pref('icon');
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
      if (!on) {
        label.setHidden_(true);
        const ic0 = root.viewWithTag_(ICON);
        if (ic0) ic0.setHidden_(true);
        continue;
      }
      const b = root.bounds();
      const x = b[2] * Number(pref('left')) / 100;
      const y = b[3] * Number(pref('top')) / 100;
      const lh = size * 1.5;
      let iconView = root.viewWithTag_(ICON), iconSize = 0, showText = text;
      if (wantIcon) {
        let img = null;
        try { img = cls('UIImage').systemImageNamed_(symbolFor(part)); } catch (e) { img = null; }
        if (img) {
          if (!iconView) {
            iconView = cls('UIImageView').alloc().init();
            if (iconView) {
              iconView.setTag_(ICON);
              iconView.setContentMode_(1);
              iconView.setUserInteractionEnabled_(false);
              root.addSubview_(iconView);
              whenGone(iconView, 'setHidden:', 1);
            }
          }
          if (iconView) {
            iconView.setImage_(img);
            iconView.setTintColor_(cls('UIColor').colorWithWhite_alpha_(1, alpha));
            iconSize = Math.round(size * 0.95);
            iconView.setFrame_([x, y + (lh - iconSize) / 2 - 1, iconSize, iconSize]);
            iconView.setHidden_(false);
          }
        }
        if (!iconSize) showText = '🌙  ' + text;
      }
      if (iconView && !iconSize) iconView.setHidden_(true);
      const tx = x + (iconSize ? iconSize + Math.round(size * 0.15) + 2 : 0);
      label.setFont_(cls('UIFont').boldSystemFontOfSize_(size));
      label.setTextColor_(cls('UIColor').colorWithWhite_alpha_(1, alpha));
      label.setText_(showText);
      label.setFrame_([tx, y, Math.max(40, b[2] - tx - 8), lh]);
      label.setHidden_(false);
      showToast(root);
    } catch (e) { log('greeting:', e); }
  }
}
function hideAll() {
  try {
    const list = views('SBRootFolderView');
    for (let i = 0; i < list.length; i++) {
      const label = list[i].viewWithTag_(TAG);
      if (label) label.setHidden_(true);
      const ic = list[i].viewWithTag_(ICON);
      if (ic) ic.setHidden_(true);
    }
  } catch (e) {}
}
onSwitch(function (state) { on = state; if (on) apply(); else hideAll(); });
onPrefs(function () { if (on) apply(); });
every(5, function () { if (on) apply(); });
apply();
