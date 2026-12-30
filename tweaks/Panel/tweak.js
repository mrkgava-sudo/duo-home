// Панель - компактная сводка на домашнем экране: время, дата, заряд батареи.
let on = true;
let roots = [], scannedAt = 0, styleKey = '', lastText = '';
let dev = null, batteryOn = false;
const TAG = 0x4C4F43;
const DAYS = {
  English: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  'Русский': ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб']
};
const MONTHS = {
  English: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  'Русский': ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек']
};

function findRoots() {
  const now = Date.now();
  let ok = roots.length > 0 && now - scannedAt < 60000;
  if (ok) for (let i = 0; i < roots.length; i++) {
    try { if (!roots[i].window()) { ok = false; break; } } catch (e) { ok = false; break; }
  }
  if (!ok) { roots = views('SBRootFolderView'); scannedAt = now; }
  return roots;
}

function pad(n) { return (n < 10 ? '0' : '') + n; }

function batteryText() {
  try {
    if (!dev) dev = cls('UIDevice').currentDevice();
    if (!dev) return '';
    if (!batteryOn) { dev.setBatteryMonitoringEnabled_(true); batteryOn = true; }
    const level = Number(dev.batteryLevel());
    if (!(level >= 0)) return '';
    let s = Math.round(level * 100) + '%';
    if (Number(dev.batteryState()) === 2) s += ' ⚡';
    return s;
  } catch (e) { return ''; }
}

function panelText() {
  const now = new Date();
  const lang = String(pref('lang') || 'Русский');
  const rows = [];
  let first = '';
  if (pref('showTime')) first = pad(now.getHours()) + ':' + pad(now.getMinutes());
  if (pref('showBattery')) {
    const b = batteryText();
    if (b) first += (first ? '   ' : '') + b;
  }
  if (first) rows.push(first);
  if (pref('showDate')) {
    const days = DAYS[lang] || DAYS['Русский'], months = MONTHS[lang] || MONTHS['Русский'];
    rows.push(days[now.getDay()] + ', ' + now.getDate() + ' ' + months[now.getMonth()]);
  }
  return rows.join(String.fromCharCode(10));
}

function apply() {
  const show = on && !!pref('show');
  const list = findRoots();
  const size = Math.max(8, Math.min(40, Number(pref('size')) || 15));
  const alpha = Math.max(0.2, Math.min(1, Number(pref('alpha')) / 100 || 1));
  const text = show ? panelText() : '';
  for (let i = 0; i < list.length; i++) {
    try {
      const root = list[i];
      if (!root.window()) continue;
      let label = root.viewWithTag_(TAG);
      if (!label) {
        if (!show) continue;
        label = cls('UILabel').alloc().init();
        if (!label) continue;
        label.setTag_(TAG);
        label.setUserInteractionEnabled_(false);
        label.setNumberOfLines_(2);
        label.setTextAlignment_(0);
        root.addSubview_(label);
        whenGone(label, 'setHidden:', 1);
      }
      if (!show) { label.setHidden_(true); continue; }
      const key = size + '|' + alpha;
      if (key !== styleKey) {
        styleKey = key;
        label.setFont_(cls('UIFont').systemFontOfSize_weight_(size, 0.3));
        label.setTextColor_(cls('UIColor').colorWithWhite_alpha_(1, alpha));
      }
      if (text !== lastText) { lastText = text; label.setText_(text); }
      const b = root.bounds();
      const x = b[2] * Number(pref('left')) / 100;
      const y = b[3] * Number(pref('top')) / 100;
      label.setFrame_([x, y, Math.max(40, b[2] - x - 8), size * 2.8]);
      label.setHidden_(false);
    } catch (e) { log('panel:', e); }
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

onSwitch(function (state) { on = state; styleKey = ''; lastText = ''; if (on) apply(); else hideAll(); });
onPrefs(function () { styleKey = ''; if (on) apply(); });
every(1, function () { if (on && pref('show')) apply(); });
apply();
