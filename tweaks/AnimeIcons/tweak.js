// AnimeIcons — replaces SpringBoard app artwork with one shared anime avatar.
const ICON_B64='__ICON_B64__';
let enabled=true, shared=null, busy=false, lastScan=0, items=[];
function image(){
 if(shared)return shared;
 try{
  const data=cls('NSData').dataWithBase64EncodedString_options_(ICON_B64,0);
  if(!data)return null;
  shared=cls('UIImage').imageWithData_(data);
 }catch(e){log('AnimeIcons image:',e);}
 return shared;
}
function replace(v){
 if(!enabled||!v||busy)return;
 const im=image();if(!im)return;
 try{
  busy=true;
  v.setImage_(im);
  const l=v.layer();if(l){l.setCornerRadius_(Number(v.bounds()[2])*0.22);l.setMasksToBounds_(true);}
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
