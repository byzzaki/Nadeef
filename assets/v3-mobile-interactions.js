/* NADEEF OS · phone-first gestures for modal sheets.
   Pure UI enhancement; no business data mutation or authentication.
*/
(function(){
 let gesture=null;
 document.addEventListener('pointerdown',event=>{
   if(event.pointerType==='mouse')return;
   const handle=event.target.closest('.v3-modern-sheet .v3-sheet-handle,.v3-modern-sheet .sheet-head');
   if(!handle)return;
   const sheet=handle.closest('.v3-modern-sheet');if(!sheet)return;
   gesture={pointerId:event.pointerId,sheet,startY:event.clientY,dy:0,start:Date.now()};
 },{passive:true});
 document.addEventListener('pointermove',event=>{
   if(!gesture||event.pointerId!==gesture.pointerId)return;
   const d=event.clientY-gesture.startY;
   if(d<=0){gesture.dy=0;return;}
   gesture.dy=Math.max(0,Math.min(240,d));
   gesture.sheet.style.animation='none';
   gesture.sheet.style.transition='none';
   gesture.sheet.style.transform=`translate(50%, ${gesture.dy}px)`;
 },{passive:true});
 const release=event=>{
   if(!gesture||event.pointerId!==gesture.pointerId)return;
   const {sheet,dy,start}=gesture;gesture=null;
   const dismiss=dy>120||(dy>65&&Date.now()-start<230);
   sheet.style.transition='transform .26s cubic-bezier(.2,.85,.2,1)';
   sheet.style.transform=dismiss?'translate(50%, 100%)':'translate(50%,0)';
   if(dismiss)document.querySelector('.sheet-backdrop[data-act="close-modal"]')?.click();
 };
 document.addEventListener('pointerup',release,{passive:true});
 document.addEventListener('pointercancel',release,{passive:true});
 document.addEventListener('keydown',event=>{
   if(event.key==='Escape'&&document.querySelector('.v3-modern-sheet')){
     event.preventDefault();document.querySelector('.sheet-backdrop[data-act="close-modal"]')?.click();
   }
 });
})();
