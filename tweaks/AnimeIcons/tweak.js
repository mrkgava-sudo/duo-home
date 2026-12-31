// AnimeIcons 1.0.1 — one sharp shared anime portrait for every app icon.
const ICON_URL='https://cdn.prod.website-files.com/673a8f92830b9cdde54a2bc7/689af3abb391444ed2a1e607_j3xqqpi0ara0xqluo9gv.webp';
let enabled=true, shared=null, busy=false, lastScan=0, items=[];
function image(){
 if(shared)return shared;
 try{
  const url=cls('NSURL').URLWithString_(ICON_URL);
  const data=cls('NSData').dataWithContentsOfURL_(url);
  if(data)shared=cls('UIImage').imageWithData_(data);
 }catch(e){log('AnimeIcons image load:',e);}
 return shared;
}
function replace(v){
 if(!enabled||!v||busy)return;
 const im=image();if(!im)return;
 try{
  busy=true;
  v.setImage_(im);
  const l=v.layer();
  if(l){l.setCornerRadius_(Number(v.bounds()[2])*0.22);l.setMasksToBounds_(true);}
  v.setClipsToBounds_(true);
 }catch(e){log('AnimeIcons replace:',e);}
 finally{busy=false;}
}
hook('SBIconImageView','setImage:',function(self,orig,im){
 if(enabled&&!busy){const a=image();if(a)return orig(a);}
 return orig(im);
});
hook('SBIconImageView','layoutSubviews',function(self,orig){
 const r=orig();
 if(enabled)replace(self);
 return r;
});
function scan(){
 if(!enabled)return;
 try{
  if(Date.now()-lastScan>2500){items=views('SBIconImageView');lastScan=Date.now();}
  for(let i=0;i<items.length;i++)replace(items[i]);
 }catch(e){log('AnimeIcons scan:',e);}
}
onSwitch(function(s){enabled=s;items=[];lastScan=0;if(s)scan();});
onPrefs(function(){items=[];lastScan=0;scan();});
every(3,scan);
scan();
