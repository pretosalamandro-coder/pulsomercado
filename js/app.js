(() => {
  const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
  const root=location.pathname.includes('/pages/')?'../':'./';

  // Mobile navigation
  const nav=$('.nav nav'), menu=$('.menu');
  menu?.addEventListener('click',()=>{const open=nav.classList.toggle('mobile-open');menu.setAttribute('aria-expanded',String(open));});
  $$('.nav nav a').forEach(a=>a.addEventListener('click',()=>nav?.classList.remove('mobile-open')));

  // Bitcoin cursor: the ₿ glyph itself is the pointer on desktop — no circle and no native arrow.
  const coin=$('#cursorCoin');
  if(coin && matchMedia('(pointer:fine)').matches){
    document.body.classList.add('cursorless');
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    let x=-80,y=-80,tx=-80,ty=-80,visible=false;
    addEventListener('pointermove',e=>{
      tx=e.clientX; ty=e.clientY;
      if(!visible){visible=true;coin.style.opacity='1';}
      if(reduced){x=tx;y=ty;coin.style.left=x+'px';coin.style.top=y+'px';}
    },{passive:true});
    const loop=()=>{
      if(!reduced){x+=(tx-x)*.3;y+=(ty-y)*.3;coin.style.left=x+'px';coin.style.top=y+'px';requestAnimationFrame(loop);}
    };
    if(!reduced) requestAnimationFrame(loop);
    $$('a,button,input,select,textarea').forEach(el=>{
      el.addEventListener('mouseenter',()=>{coin.style.fontSize='28px';coin.style.textShadow='0 0 2px rgba(255,245,205,.9),0 0 15px rgba(214,173,80,.9),0 0 30px rgba(214,173,80,.38)'});
      el.addEventListener('mouseleave',()=>{coin.style.fontSize='24px';coin.style.textShadow='0 0 2px rgba(255,245,205,.8),0 0 12px rgba(214,173,80,.72),0 0 26px rgba(214,173,80,.28)'});
    });
  }


  // Hero depth/parallax. The photographic background, grid and glass frame move at different speeds.
  const hero=$('.hero'); if(hero && !matchMedia('(prefers-reduced-motion: reduce)').matches){
    hero.addEventListener('pointermove',e=>{const r=hero.getBoundingClientRect();const x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;hero.style.setProperty('--mx',`${x*-28}px`);hero.style.setProperty('--my',`${y*-20}px`)});
    hero.addEventListener('pointerleave',()=>{hero.style.setProperty('--mx','0px');hero.style.setProperty('--my','0px')});
  }

  // Cookies: non-essential preferences are only stored after a choice.
  const cookie=$('#cookie');
  if(cookie && localStorage.getItem('pulso_cookie_choice')) cookie.hidden=true;
  $$('[data-cookie]').forEach(b=>b.addEventListener('click',()=>{localStorage.setItem('pulso_cookie_choice',b.dataset.cookie);cookie.hidden=true;}));

  // Auth / local account. Passwords are never stored; only a SHA-256 digest is kept locally.
  const auth=$('#auth');
  const openAuth=()=>{auth?.classList.add('open');auth?.setAttribute('aria-hidden','false')};
  const closeAuth=()=>{auth?.classList.remove('open');auth?.setAttribute('aria-hidden','true')};
  $$('[data-open-auth]').forEach(b=>b.addEventListener('click',openAuth));
  $$('[data-close-auth]').forEach(b=>b.addEventListener('click',closeAuth));
  auth?.addEventListener('click',e=>{if(e.target===auth)closeAuth()});
  $$('[data-tab]').forEach(b=>b.addEventListener('click',()=>{
    $$('[data-tab]').forEach(x=>x.classList.remove('active'));b.classList.add('active');
    const reg=b.dataset.tab==='register', name=$('.name-field',auth); if(name) name.hidden=!reg;
    const submit=$('#authSubmit',auth); if(submit) submit.textContent=reg?'Crear cuenta':'Entrar';
  }));
  const authForm=$('#authForm');
  const digest=async value=>{const data=new TextEncoder().encode(value);const hash=await crypto.subtle.digest('SHA-256',data);return [...new Uint8Array(hash)].map(x=>x.toString(16).padStart(2,'0')).join('')};
  authForm?.addEventListener('submit',async e=>{e.preventDefault();const fd=new FormData(authForm), email=String(fd.get('email')||'').trim().toLowerCase(), pass=String(fd.get('password')||'');const reg=$('[data-tab="register"]',auth).classList.contains('active');const msg=$('.auth-msg',auth);if(pass.length<8){msg.textContent='La contraseña debe tener al menos 8 caracteres.';return;}const users=JSON.parse(localStorage.getItem('pulso_users')||'{}');const hash=await digest(pass+'|pulso-v3');
    if(reg){if(users[email]){msg.textContent='Ya existe una cuenta local con ese email.';return;}users[email]={name:String(fd.get('name')||'').trim()||'Usuario',hash};localStorage.setItem('pulso_users',JSON.stringify(users));localStorage.setItem('pulso_session',email);msg.textContent='Cuenta creada en este dispositivo.';setTimeout(closeAuth,700);}else{if(!users[email]||users[email].hash!==hash){msg.textContent='Email o contraseña incorrectos en este dispositivo.';return;}localStorage.setItem('pulso_session',email);msg.textContent='Sesión iniciada.';setTimeout(closeAuth,500);}
  });

  // Newsletter demo: does not pretend to send email without a backend.
  $('#newsletter')?.addEventListener('submit',e=>{e.preventDefault();const msg=$('#newsletterMsg');if(msg)msg.textContent='Listo. Hemos guardado tu interés en este navegador.';e.currentTarget.reset();});

  // Live BTC with honest fallback. Other displayed values are editorial examples and labelled accordingly on the markets page.
  const btc=async()=>{const els=$$('[data-btc]');if(!els.length)return;try{const r=await fetch('https://api.coinbase.com/v2/prices/BTC-USD/spot',{cache:'no-store'});if(!r.ok)throw new Error();const j=await r.json();const price=Number(j.data.amount);els.forEach(el=>el.textContent=price.toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}));$$('[data-btc-status]').forEach(el=>el.textContent='actualización en directo');}catch{els.forEach(el=>el.textContent='No disponible');$$('[data-btc-status]').forEach(el=>el.textContent='fuente no disponible');}};btc();

  // Calculator persistence
  const session=()=>localStorage.getItem('pulso_session');
  $$('.save-calc').forEach(btn=>btn.addEventListener('click',()=>{const email=session();if(!email){openAuth();return;}const card=btn.closest('.calc-card'), data={type:card.dataset.calc,result:$('.result',card)?.innerText||'',savedAt:new Date().toISOString()};const key='pulso_saved_'+email;const arr=JSON.parse(localStorage.getItem(key)||'[]');arr.unshift(data);localStorage.setItem(key,JSON.stringify(arr.slice(0,30)));btn.textContent='Guardado ✓';setTimeout(()=>btn.textContent='Guardar cálculo',1200)}));
})();
