// Чистый экран - убирает подписи под иконками, точки страниц, стекло/тень и скругление плавающего дока.
let on = true, hideLabels = true, hideDots = true, hideGlass = true, hideShadow = true, squareDock = true;
let dots = [], platters = [], dotsAt = 0, plattersAt = 0, iconsNeed = true;
let savedRadius = [], savedSuper = [];

function readPrefs() {
  hideLabels = !!pref('hideLabels');
  hideDots = !!pref('hideDots');
  hideGlass = !!pref('hideGlass');
  hideShadow = !!pref('hideShadow');
  squareDock = !!pref('squareDock');
}

// подписи иконок: перехват, который просит SpringBoard ставить прозрачность метки 0
hook('SBIconView', 'setIconLabelAlpha:', function (self, orig, alpha) {
  return orig(hideLabels ? 0 : alpha);
});

function stale(list, at) {
  if (!list.length || Date.now() - at > 60000) return true;
  for (let i = 0; i < list.length; i++) {
    try { if (!list[i].window()) return true; } catch (e) { return true; }
  }
  return false;
}

function apply() {
  readPrefs();
  if (stale(dots, dotsAt)) { dots = views('SBIconListPageControl'); dotsAt = Date.now(); }
  for (let i = 0; i < dots.length; i++) {
    try {
      const v = dots[i];
      whenGone(v, 'setHidden:', 0);
      const h = on && hideDots;
      if (v.isHidden() !== h) v.setHidden_(h);
    } catch (e) { log('clean dots:', e); }
  }
  if (stale(platters, plattersAt)) {
    platters = views('SBFloatingDockPlatterView'); plattersAt = Date.now();
    savedRadius = []; savedSuper = [];
  }
  for (let i = 0; i < platters.length; i++) {
    try {
      const p = platters[i];
      const clear = on && hideGlass;
      whenGone(p, 'sbh_applyDockGlass', 0);
      if (p.sbh_hasGlass() === clear) { if (clear) p.sbh_removeGlass(); else p.sbh_applyDockGlass(); }
      const wantSquare = on && squareDock;
      const lp = p.layer();
      if (lp) {
        if (savedRadius[i] === undefined) savedRadius[i] = Number(lp.cornerRadius());
        const want = wantSquare ? 0 : Number(savedRadius[i]);
        if (Number(lp.cornerRadius()) !== want) lp.setCornerRadius_(want);
      }
      const sv = p.superview();
      if (sv) {
        const ls = sv.layer();
        if (ls) {
          if (savedSuper[i] === undefined) savedSuper[i] = Number(ls.cornerRadius());
          const want2 = wantSquare ? 0 : Number(savedSuper[i]);
          if (Number(ls.cornerRadius()) !== want2) ls.setCornerRadius_(want2);
        }
      }
      const subs = p.subviews();
      for (let j = 0; j < subs.length; j++) {
        const part = subs[j];
        if (String(part.class()) !== 'UIImageView') continue;
        const hid = on && hideShadow;
        whenGone(part, 'setHidden:', 0);
        if (part.isHidden() !== hid) part.setHidden_(hid);
      }
    } catch (e) { log('clean dock:', e); }
  }
  if (iconsNeed) {
    iconsNeed = false;
    const icons = views('SBIconView');
    for (let i = 0; i < icons.length; i++) {
      try { icons[i].setIconLabelAlpha_(1); } catch (e) {}
    }
  }
}

onSwitch(function (state) { on = state; iconsNeed = true; apply(); });
onPrefs(function () { iconsNeed = true; apply(); });
every(5, function () { if (on) apply(); });
apply();
