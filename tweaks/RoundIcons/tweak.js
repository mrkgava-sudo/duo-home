// RoundIcons — круглая форма иконок SpringBoard для Duo Home.
let enabled=true, scale=100, cached=[], scannedAt=0;
const TAG=0x44524831;
function refresh(){
  const now=Date.now();
  if(cached.length && now-scannedAt<4000){
    let ok=true;
    for(let i=0;i<cached.length;i++){try{if(!cached[i].window()){ok=false;break;}}catch(e){ok=false;break;}}
    if(ok)return cached;
  }
  cached=views('SBIconImageView');
  scannedAt=now;
  return cached;
}
function apply(){
  enabled=pref('enabled')!==false;
  scale=Math.max(70,Math.min(100,Number(pref('roundness'))||100))/100;
  const list=refresh();
  for(let i=0;i<list.length;i++){
    try{
      const v=list[i], b=v.bounds();
      if(!b||b.length!==4)continue;
      const side=Math.min(Number(b[2]),Number(b[3]));
      if(side<20||side>300)continue;
      const layer=v.layer();
      if(!layer)continue;
      const radius=enabled?(side*0.5*scale):(side*0.2236);
      if(Math.abs(Number(layer.cornerRadius())-radius)>0.5)layer.setCornerRadius_(radius);
      if(layer.masksToBounds()!==true)layer.setMasksToBounds_(true);
      v.setClipsToBounds_(true);
    }catch(e){log('RoundIcons:',e);}
  }
}
hook('SBIconImageView','layoutSubviews',function(self,orig){
  const result=orig();
  try{
    if(!enabled)return result;
    const b=self.bounds(),side=Math.min(Number(b[2]),Number(b[3]));
    if(side>=20&&side<=300){
      const l=self.layer(),r=side*0.5*scale;
      if(l){l.setCornerRadius_(r);l.setMasksToBounds_(true);}
      self.setClipsToBounds_(true);
    }
  }catch(e){log('RoundIcons layout:',e);}
  return result;
});
onSwitch(function(state){enabled=state;cached=[];apply();});
onPrefs(function(){cached=[];apply();});
every(2,function(){apply();});
apply();
