// AnimeIcons 1.0.2 — локальная векторная аниме-девушка, без сети и bitmap-размытия.
const TAG=0x414E4932;
let enabled=true, cached=[], scannedAt=0;
function rgb(r,g,b){return cls('UIColor').colorWithRed_green_blue_alpha_(r/255,g/255,b/255,1);}
function shape(parent,x,y,w,h,r,c){
  const v=cls('UIView').alloc().initWithFrame_([x,y,w,h]);
  if(!v)return null;
  v.setUserInteractionEnabled_(false);
  v.setBackgroundColor_(c);
  const l=v.layer();
  if(l)l.setCornerRadius_(r);
  parent.addSubview_(v);
  return v;
}
function draw(v){
  if(!v)return;
  let b=v.bounds(), w=Number(b[2]), h=Number(b[3]);
  if(!(w>=24&&h>=24&&w<=300&&h<=300))return;
  let art=v.viewWithTag_(TAG);
  if(!art){
    art=cls('UIView').alloc().initWithFrame_([0,0,w,h]);
    if(!art)return;
    art.setTag_(TAG);
    art.setUserInteractionEnabled_(false);
    art.setBackgroundColor_(cls('UIColor').clearColor());
    art.setClipsToBounds_(true);
    v.addSubview_(art);

    const k=Math.min(w,h), sx=w/60, sy=h/60;
    const q=(x,y,ww,hh,rr,c)=>shape(art,x*sx,y*sy,ww*sx,hh*sy,rr*Math.min(sx,sy),c);
    // Hair silhouette and shoulders.
    q(8,7,44,48,22,rgb(48,31,49));
    q(10,43,40,19,12,rgb(155,119,190));
    q(23,39,14,13,5,rgb(255,215,190));
    // Face.
    q(16,14,28,34,14,rgb(255,220,199));
    // Long side locks.
    q(10,19,10,31,5,rgb(48,31,49));
    q(40,18,10,33,5,rgb(48,31,49));
    // Fringe.
    q(14,9,32,14,9,rgb(48,31,49));
    q(15,13,12,12,6,rgb(48,31,49));
    q(25,10,12,13,6,rgb(48,31,49));
    q(35,13,10,11,5,rgb(48,31,49));
    // Eyes, highlights and blush.
    q(21,29,5,8,2.5,rgb(62,43,65));
    q(34,29,5,8,2.5,rgb(62,43,65));
    q(22,30,1.8,2.2,1,rgb(255,255,255));
    q(35,30,1.8,2.2,1,rgb(255,255,255));
    q(18,37,6,3,2,rgb(246,151,165));
    q(36,37,6,3,2,rgb(246,151,165));
    q(28,39,4,2,1,rgb(190,91,117));
    // Small hair clip.
    q(40,16,6,5,2.5,rgb(255,205,225));
    q(42,17,2,2,1,rgb(255,255,255));
    // Collar.
    q(25,44,10,5,2,rgb(255,239,246));
  }
  try{art.setFrame_([0,0,w,h]);art.setHidden_(!enabled);}catch(e){}
}
function apply(v){
  try{
    if(!v)return;
    const art=v.viewWithTag_(TAG);
    if(!enabled){if(art)art.setHidden_(true);return;}
    draw(v);
  }catch(e){log('AnimeIcons apply:',e);}
}
function scan(){
  try{
    const now=Date.now();
    if(now-scannedAt>1800){cached=views('SBIconImageView');scannedAt=now;}
    for(let i=0;i<cached.length;i++)apply(cached[i]);
  }catch(e){log('AnimeIcons scan:',e);}
}
hook('SBIconImageView','layoutSubviews',function(self,orig){
  const result=orig();
  apply(self);
  return result;
});
onSwitch(function(s){enabled=!!s;cached=[];scannedAt=0;scan();});
onPrefs(function(){cached=[];scannedAt=0;scan();});
every(2,scan);
scan();
