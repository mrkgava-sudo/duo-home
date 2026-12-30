// Док на 6 - до шести приложений в плавающем доке вместо четырёх.
let on = true;
let lists = [], scannedAt = 0, needLayout = true;

hook('SBIconListModel', 'maxNumberOfIcons', function (self, orig) {
  const v = orig();
  if (!on || Number(v) !== 4) return v;
  return 6;
});

hook('SBIconListGridLayoutConfiguration', 'numberOfPortraitColumns', function (self, orig) {
  const v = orig();
  if (!on || Number(v) !== 4) return v;
  try { if (Number(self.numberOfPortraitRows()) === 1) return 6; } catch (e) {}
  return v;
});

hook('SBIconListGridLayoutConfiguration', 'numberOfLandscapeRows', function (self, orig) {
  const v = orig();
  if (!on || Number(v) !== 4) return v;
  try { if (Number(self.numberOfLandscapeColumns()) === 1) return 6; } catch (e) {}
  return v;
});

function apply() {
  const now = Date.now();
  let ok = lists.length > 0 && now - scannedAt < 60000;
  if (ok) for (let i = 0; i < lists.length; i++) {
    try { if (!lists[i].window()) { ok = false; break; } } catch (e) { ok = false; break; }
  }
  if (!ok) { lists = views('SBFloatingDockIconListView'); scannedAt = now; needLayout = true; }
  if (!needLayout) return;
  needLayout = false;
  for (let i = 0; i < lists.length; i++) {
    try {
      const l = lists[i];
      if (String(l.iconLocation()) !== 'SBIconLocationFloatingDock') continue;
      l.setIconsNeedLayout();
      l.layoutIconsNow();
    } catch (e) { log('dock6:', e); }
  }
}

onSwitch(function (state) { on = state; needLayout = true; apply(); });
every(5, function () { if (on) apply(); });
apply();
