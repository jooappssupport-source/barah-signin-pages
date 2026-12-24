// 2.18.1: review + question form. Sends through two database functions on the game's online server
// (the publishable key below is public by design; the table itself can't be read with it).
// If the server can't be reached, it falls back to an e-mail with the text filled in.
(()=>{
  const SB='https://kchtszoleftzuchiqazw.supabase.co',KEY='sb_publishable_rf_Scfr2L5ih6bwLYrqbeg_5Pnj3ZP4',MAIL='support@joo-apps.com';
  const $=id=>document.getElementById(id),root=document.documentElement,ar=()=>root.lang==='ar';
  const form=$('tform');if(!form)return;
  let kind='review',stars=0,busy=false;
  const T={
    review:{ar:['رأيك في اللعبة','ابعت التقييم'],en:['What do you think of the game?','Send review']},
    question:{ar:['سؤالك','ابعت السؤال'],en:['Your question','Send question']}};
  const say=(cls,a,e)=>{const s=$('tstatus');s.className='tmsg '+cls;s.textContent=ar()?a:e};
  // 2.19.13: every box says under itself how to fix it. Red only after leaving the box or pressing send;
  // while someone types it can only turn green, never red. What they typed always stays.
  const clean=v=>v.replace(/\s+/g,'').replace(/[\u200e\u200f]/g,'').replace(/^mailto:/i,'');
  const wrong={
    stars:()=>kind==='review'&&!stars?['اضغط على عدد النجوم','Tap a number of stars']:null,
    email:()=>{const v=clean($('temail').value);
      if(!v)return kind==='question'?['اكتب إيميلك عشان نرد عليك','Add your e-mail so we can answer you']:null;
      if(!v.includes('@'))return ['ناقص علامة @، زي name@gmail.com','Add the @, like name@gmail.com'];
      return /^[^@\s]+@[^@\s]+\.[^@\s.]{2,}$/.test(v)?null:['آخر الإيميل ناقص، زي gmail.com','The end is missing, like gmail.com']},
    msg:()=>$('tmsg').value.trim().length<3?(kind==='review'?['اكتب كلمتين عن اللعبة','Write a few words about the game']:['اكتب سؤالك هنا','Write your question here']):null};
  const box={stars:'stars',email:'temail',msg:'tmsg'},bad={};
  const hint=k=>{const w=bad[k]?wrong[k]():null;if(!w)bad[k]=false;
    const el=$(box[k]),h=$('h-'+k);if(w)el.setAttribute('aria-invalid','true');else el.removeAttribute('aria-invalid');
    h.textContent='';const s=document.createElement('span');if(w){s.className='bad';s.textContent=ar()?w[0]:w[1]}h.append(s);
    if(k!=='stars')el.classList.toggle('good',!w&&!!el.value.trim()&&!wrong[k]());
    if(k==='msg'){const n=1200-$('tmsg').value.length;if(n<=200){const c=document.createElement('span');c.className='cnt';c.textContent=ar()?'فاضل '+n.toLocaleString('ar-EG')+' حرف':n+' characters left';h.append(c)}}};
  const hints=()=>Object.keys(box).forEach(hint);
  const quiet=()=>{Object.keys(bad).forEach(k=>bad[k]=false);hints()};
  $('temail').addEventListener('blur',()=>{$('temail').value=clean($('temail').value);if($('temail').value)bad.email=true;hint('email')});
  $('tmsg').addEventListener('blur',()=>{if($('tmsg').value.trim())bad.msg=true;hint('msg')});
  $('temail').addEventListener('input',()=>hint('email'));$('tmsg').addEventListener('input',()=>hint('msg'));
  new MutationObserver(hints).observe(root,{attributes:true,attributeFilter:['lang']});
  const sending=on=>{busy=on;for(const i of ['tsend','tname','temail','tmsg'])$(i).disabled=on;
    if(on){$('send-ar').textContent='بنبعت...';$('send-en').textContent='Sending...'}else paint()};
  const paint=()=>{
    $('t-review').setAttribute('aria-selected',kind==='review');$('t-question').setAttribute('aria-selected',kind==='question');
    $('starsbox').hidden=kind!=='review';$('emailopt').hidden=kind==='question';
    $('lab-msg-ar').textContent=T[kind].ar[0];$('lab-msg-en').textContent=T[kind].en[0];
    $('send-ar').textContent=T[kind].ar[1];$('send-en').textContent=T[kind].en[1];
    const nt=$('tnote'),q=kind==='question';   // an older saved copy of the page has no #tnote
    if(nt){nt.children[0].textContent=q?'هنرد عليك على إيميلك. إيميلك مش بيظهر لحد.':'التقييمات بتظهر هنا بعد ما نراجعها. إيميلك مش بيظهر لحد.';
    nt.children[1].textContent=q?"We'll answer by e-mail. Your e-mail is never shown.":'Reviews show here after we check them. Your e-mail is never shown.';}
    document.querySelectorAll('#stars button').forEach(b=>{const on=+b.dataset.s<=stars;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)})};
  $('t-review').addEventListener('click',()=>{kind='review';$('tstatus').className='tmsg';quiet();paint()});
  $('t-question').addEventListener('click',()=>{kind='question';$('tstatus').className='tmsg';quiet();paint()});
  document.querySelectorAll('#stars button').forEach(b=>b.addEventListener('click',()=>{stars=+b.dataset.s;paint();hint('stars')}));
  const rpc=(fn,body)=>fetch(SB+'/rest/v1/rpc/'+fn,{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json'},body:JSON.stringify(body||{})}).then(r=>{if(!r.ok)throw new Error(r.status);return r.json()});
  form.addEventListener('submit',e=>{
    e.preventDefault();if(busy)return;
    if($('thp').value)return;   // bots fill the hidden field
    $('temail').value=clean($('temail').value);
    for(const k of Object.keys(box))bad[k]=true;hints();
    const first=Object.keys(box).find(k=>wrong[k]());
    if(first){$('tstatus').className='tmsg';(first==='stars'?$('stars').firstElementChild:$(box[first])).focus();return}
    const msg=$('tmsg').value.trim(),email=$('temail').value,name=$('tname').value.trim();
    say('','','');sending(true);
    rpc('submit_site_feedback',{p_kind:kind,p_stars:kind==='review'?stars:null,p_name:name,p_email:email,p_message:msg,p_lang:root.lang})
      .then(r=>{if(r!=='ok')throw new Error(r);form.reset();stars=0;quiet();
        say('ok',kind==='review'?'شكراً! وصلنا تقييمك.':'وصلنا سؤالك، وهنرد عليك على إيميلك قريب.',kind==='review'?'Thanks! We got your review.':"Got it. We'll answer by e-mail soon.")})
      .catch(()=>{const sub=(kind==='review'?'Review':'Question')+' - Barah El Le3ba';
        const body=(kind==='review'?'★'.repeat(stars)+'\n':'')+msg+(name?'\n\n'+name:'')+(email?'\n'+email:'');
        location.href='mailto:'+MAIL+'?subject='+encodeURIComponent(sub)+'&body='+encodeURIComponent(body);
        say('err','مقدرناش نبعتها من هنا، فتحنالك الإيميل بالرسالة جاهزة.',"Couldn't send it from here, so we opened your e-mail with the message ready.")})
      .finally(()=>sending(false));
  });
  // Approved reviews only (you approve them in the dashboard). Nothing shows until there's at least one.
  const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  rpc('site_reviews').then(list=>{if(!Array.isArray(list)||!list.length)return;const out=$('reviews');
    out.innerHTML=list.map(r=>({...r,stars:Math.max(0,Math.min(5,Math.round(+r.stars||0)))})).map(r=>'<div class="review"><span class="rs" aria-label="'+r.stars+'/5">'+'★'.repeat(r.stars)+'<span style="opacity:.25">'+'★'.repeat(5-r.stars)+'</span></span><p dir="auto">'+esc(String(r.message||''))+'</p><small dir="auto">'+esc(String(r.name||''))+'</small></div>').join('');
    out.hidden=false}).catch(()=>{});
  // 2.19.0: questions you answered and marked "show in FAQ" in the dashboard join the FAQ list.
  rpc('site_faq').then(list=>{if(!Array.isArray(list)||!list.length)return;const faq=document.querySelector('.faq');if(!faq)return;
    faq.insertAdjacentHTML('beforeend',list.map(q=>'<details><summary><span class="ar">'+esc(q.q_ar||q.q_en||'')+'</span><span class="en">'+esc(q.q_en||q.q_ar||'')+'</span></summary><p><span class="ar">'+esc(q.a_ar||q.a_en||'')+'</span><span class="en">'+esc(q.a_en||q.a_ar||'')+'</span></p></details>').join(''))}).catch(()=>{});
  paint();
})();
