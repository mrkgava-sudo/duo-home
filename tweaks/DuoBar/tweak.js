// DuoBar — двухцветная рамка Dynamic Island для Duo Home / jinsb.
let active = true, bars = [], scannedAt = 0;
const OUTER = 0x445542, INNER = 0x445543;
const palette = {
  blue:[0.22,0.52,1], cyan:[0.0,0.85,1], purple:[0.66,0.35,1],
  pink:[1,0.25,0.68], green:[0.18,0.9,0.48], orange:[1,0.52,0.16],
  white:[1,1,1]
};
function color(name, alpha) {
  const c = palette[String(name)] || palette.blue;
  return cls('UIColor').colorWithRed_green_blue_alpha_(c[0],c[1],c[2],alpha);
}
function findBars() {
  const now = Date.now();
  let valid = bars.length > 0 && now - scannedAt < 30000;
  if (valid) for (let i=0;i<bars.length;i++) {
    try { if (!bars[i].window()) { valid=false; break; } } catch(e) { valid=false; break; }
  }
  if (!valid) { bars = views('STUIStatusBar'); scannedAt = now; }
  return bars;
}
function islandRect(bar, width, height) {
  try {
    const fg = bar.foregroundView();
    const hosts = fg ? [bar,fg] : [bar];
    for (let h=0;h<hosts.length;h++) {
      const host=hosts[h], guides=host.layoutGuides();
      if (!guides) continue;
      for (let i=0;i<guides.length;i++) {
        const g=guides[i];
        let id='';
        try { id=String(g.identifier() || ''); } catch(e) {}
        if (!/island|aperture|avoidance|sensorhousing|cutout/i.test(id)) continue;
        let r=g.layoutFrame();
        if (!r || r.length!==4) continue;
        if (host!==bar) {
          try { r=host.convertRect_toView_(r,bar); } catch(e) {}
        }
        if (r && r.length===4 && r[2]>=80 && r[2]<=200 && r[3]>=20 && r[3]<=60 &&
            r[0]>=0 && r[0]+r[2]<=width+1) return r;
      }
    }
  } catch(e) {}
  const w=Math.min(width-36,126), h=37;
  return [(width-w)/2,Math.max(1,(height-h)/2),w,h];
}
function hideAll() {
  try {
    const list=views('STUIStatusBar');
    for(let i=0;i<list.length;i++) {
      const a=list[i].viewWithTag_(OUTER), b=list[i].viewWithTag_(INNER);
      if(a) a.setHidden_(true);
      if(b) b.setHidden_(true);
    }
  } catch(e) {}
}
function apply() {
  if (!active || pref('enabled')===false) { hideAll(); return; }
  const width=Math.max(1,Math.min(5,Number(pref('width'))||2));
  const glow=Math.max(0,Math.min(24,Number(pref('glow'))||0));
  const gap=Math.max(0,Math.min(10,Number(pref('gap'))||0));
  const alpha=Math.max(0.2,Math.min(1,(Number(pref('alpha'))||90)/100));
  const c1=color(pref('colorA')||'blue',alpha);
  const c2=color(pref('colorB')||'pink',alpha);
  const list=findBars();
  for(let i=0;i<list.length;i++) {
    try {
      const bar=list[i];
      if(!bar.window()) continue;
      const bounds=bar.bounds(), r=islandRect(bar,bounds[2],bounds[3]);
      let outer=bar.viewWithTag_(OUTER), inner=bar.viewWithTag_(INNER);
      if(!outer) {
        outer=cls('UIView').alloc().init();
        if(!outer) continue;
        outer.setTag_(OUTER); outer.setUserInteractionEnabled_(false);
        outer.setBackgroundColor_(cls('UIColor').clearColor());
        bar.addSubview_(outer); whenGone(outer,'setHidden:',1);
      }
      if(!inner) {
        inner=cls('UIView').alloc().init();
        if(!inner) continue;
        inner.setTag_(INNER); inner.setUserInteractionEnabled_(false);
        inner.setBackgroundColor_(cls('UIColor').clearColor());
        bar.addSubview_(inner); whenGone(inner,'setHidden:',1);
      }
      const x=r[0]-gap, y=r[1]-gap, w=r[2]+gap*2, h=r[3]+gap*2;
      outer.setFrame_([x,y,w,h]);
      inner.setFrame_([x+width+1,y+width+1,Math.max(1,w-2*(width+1)),Math.max(1,h-2*(width+1))]);
      const lo=outer.layer(), li=inner.layer();
      if(lo) {
        lo.setMasksToBounds_(false); lo.setBorderWidth_(width);
        lo.setCornerRadius_(h/2); lo.setBorderColor_(c1.CGColor());
        lo.setShadowColor_(c1.CGColor()); lo.setShadowOpacity_(glow>0?0.85:0);
        lo.setShadowRadius_(glow); lo.setShadowOffset_(0,0);
      }
      if(li) {
        li.setMasksToBounds_(false); li.setBorderWidth_(Math.max(1,width-1));
        li.setCornerRadius_(Math.max(1,(h-2*(width+1))/2));
        li.setBorderColor_(c2.CGColor()); li.setShadowColor_(c2.CGColor());
        li.setShadowOpacity_(glow>0?0.55:0); li.setShadowRadius_(glow/2);
        li.setShadowOffset_(0,0);
      }
      outer.setHidden_(false); inner.setHidden_(false);
    } catch(e) { log('DuoBar:',e); }
  }
}
onSwitch(function(s){active=s;if(active)apply();else hideAll();});
onPrefs(function(){if(active)apply();});
every(5,function(){apply();});
apply();
