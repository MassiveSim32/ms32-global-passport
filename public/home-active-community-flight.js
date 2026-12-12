(()=>{
  const CARD_ID='activeCommunityFlight';
  const GRACE_MS=5*60*1000;
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const pct=(n,d)=>d>0?Math.max(0,Math.min(100,Math.round((n/d)*100))):0;
  const graceKey=id=>`ms32-community-voice-left:${id}`;
  const isSpontaneous=e=>String(e?.id||'').startsWith('flying-now:')||/^Flying Now\b/i.test(String(e?.name||''));

  function ensureStyles(){
    if(document.getElementById('activeCommunityFlightStyle'))return;
    const style=document.createElement('style');
    style.id='activeCommunityFlightStyle';
    style.textContent=`
      #${CARD_ID}{border-color:#2b8b62;background:radial-gradient(circle at top right,#174534,#0d2a22 54%,#091725);box-shadow:0 0 0 1px #45d18e22,0 14px 34px #0004}
      #${CARD_ID}.stamp-ready{border-color:#63e89b;box-shadow:0 0 0 1px #63e89b44,0 0 28px #45d18e22,0 14px 34px #0004}
      #${CARD_ID} .active-live{display:inline-flex;align-items:center;gap:7px;color:#7df0ae;font-size:10px;font-weight:900;letter-spacing:.11em;text-transform:uppercase}
      #${CARD_ID} .active-dot{width:8px;height:8px;border-radius:50%;background:#45d18e;box-shadow:0 0 0 4px #45d18e22;animation:ms32ActivePulse 1.8s ease-in-out infinite}
      #${CARD_ID} h2{margin:8px 0 4px;font-size:20px}
      #${CARD_ID} .active-copy{color:#b8c9c1;font-size:11px;line-height:1.45;margin:5px 0 10px}
      #${CARD_ID} .stamp-ready-banner{margin:10px 0;padding:11px 12px;border-radius:14px;background:#153326;border:1px solid #2f8659;color:#86f4b5;font-weight:900;text-align:center;letter-spacing:.08em;text-transform:uppercase}
      #${CARD_ID} .rejoin-banner{margin:8px 0;padding:9px 10px;border-radius:12px;background:#332a16;border:1px solid #8d6b28;color:#ffd77a;font-size:10px;font-weight:800;text-align:center;letter-spacing:.04em;text-transform:uppercase}
      #${CARD_ID} .active-row{display:flex;justify-content:space-between;gap:12px;font-size:11px;padding:5px 0}
      #${CARD_ID} .active-row span{color:#95afa4}
      #${CARD_ID} .active-row strong{text-align:right;color:#fff}
      #${CARD_ID} .active-meter{height:9px;border-radius:99px;background:#102b23;overflow:hidden;margin-top:7px}
      #${CARD_ID} .active-meter i{display:block;height:100%;background:linear-gradient(90deg,#45d18e,#9af0bc);transition:width .35s ease}
      #${CARD_ID} .cancel-flight-btn{display:block;width:100%;margin-top:9px;padding:11px;border-radius:12px;border:1px solid #b66a60;background:#3a1d1d;color:#ffcbc4;font-size:12px;font-weight:900;cursor:pointer}
      #${CARD_ID} .cancel-flight-btn:disabled{opacity:.6;cursor:wait}
      #${CARD_ID} .claim-error{margin-top:8px;color:#ffb0a3;font-size:10px;text-align:center}

      #${CARD_ID}.spontaneous{border-color:#d97720;background:radial-gradient(circle at top right,#5b3415,#34200f 54%,#16120d);box-shadow:0 0 0 1px #ff9b3d33,0 14px 34px #0004}
      #${CARD_ID}.spontaneous.stamp-ready{border-color:#f39a3f;box-shadow:0 0 0 1px #f39a3f55,0 0 28px #ff8c2a22,0 14px 34px #0004}
      #${CARD_ID}.spontaneous .active-live{color:#ffb261}
      #${CARD_ID}.spontaneous .active-dot{background:#ff8c2a;box-shadow:0 0 0 4px #ff8c2a22}
      #${CARD_ID}.spontaneous .active-copy{color:#dbc2aa}
      #${CARD_ID}.spontaneous .active-row span{color:#c9aa8c}
      #${CARD_ID}.spontaneous .active-meter{background:#3b2615}
      #${CARD_ID}.spontaneous .active-meter i{background:linear-gradient(90deg,#f17821,#ffb261)}
      @keyframes ms32ActivePulse{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(.78);opacity:.65}}
      @media(prefers-reduced-motion:reduce){#${CARD_ID} .active-dot{animation:none}}
    `;
    document.head.appendChild(style);
  }

  function removeCard(){document.getElementById(CARD_ID)?.remove()}

  function graceState(event,status){
    const completed=!!(status?.verified||status?.claimed);
    const key=graceKey(event?.id||'');
    if(!completed){try{localStorage.removeItem(key)}catch{};return{hide:false,rejoining:false,remainingMs:0}}
    if(status?.inVoice){try{localStorage.removeItem(key)}catch{};return{hide:false,rejoining:false,remainingMs:0}}
    let leftAt=0;
    try{leftAt=Number(localStorage.getItem(key)||0)}catch{}
    if(!leftAt){leftAt=Date.now();try{localStorage.setItem(key,String(leftAt))}catch{}}
    const remainingMs=Math.max(0,GRACE_MS-(Date.now()-leftAt));
    return{hide:remainingMs<=0,rejoining:remainingMs>0,remainingMs};
  }

  async function claimStamp(eventId,button){
    const card=document.getElementById(CARD_ID);
    if(!eventId||!card)return;
    const oldText=button?.textContent||'CLAIM STAMP';
    if(button){button.disabled=true;button.textContent='CLAIMING…'}
    card.querySelector('.claim-error')?.remove();
    try{
      const r=await fetch(`/api/events/${encodeURIComponent(eventId)}/claim`,{method:'POST',cache:'no-store',credentials:'same-origin'});
      const data=await r.json().catch(()=>({}));
      if(!r.ok)throw new Error(data.error||'Could not claim stamp');
      await refresh();
      window.dispatchEvent(new Event('ms32:stamp-claimed'));
    }catch(e){
      if(button){button.disabled=false;button.textContent=oldText}
      const msg=document.createElement('div');msg.className='claim-error';msg.textContent=e?.message||'Could not claim stamp';card.appendChild(msg);
    }
  }

  let ownFlyingNowEventId=null;
  async function loadOwnFlight(){
    try{
      const r=await fetch('/api/flying-now/status',{cache:'no-store',credentials:'same-origin'});
      if(!r.ok)return null;
      const d=await r.json();
      return ['pending','active','recovered'].includes(d.state)?String(d.eventId||''):null;
    }catch{return null}
  }
  async function cancelOwnFlight(button){
    if(!window.confirm('Cancel your spontaneous flight? This ends your flight and stops Journey Points accumulation.'))return;
    button.disabled=true;button.textContent='CANCELLING…';
    try{
      const r=await fetch('/api/flying-now/cancel',{method:'POST',credentials:'same-origin',headers:{'content-type':'application/json'},body:'{}'});
      const d=await r.json().catch(()=>({}));
      if(!r.ok)throw Error(d.error||'Could not cancel flight');
      ownFlyingNowEventId=null;
      removeCard();
      window.dispatchEvent(new Event('ms32:flight-cancelled'));
    }catch(e){button.disabled=false;button.textContent='✕ CANCEL MY FLIGHT';window.alert(e.message||'Cancellation failed')}
  }
  function render(event,status,grace){
    const next=document.getElementById('nextFlight');
    if(!next)return;
    ensureStyles();
    let card=document.getElementById(CARD_ID);
    if(!card){card=document.createElement('div');card.id=CARD_ID;card.className='hero';const grid=next.closest('#homeFeatureTiles');if(grid&&grid.parentNode)grid.parentNode.insertBefore(card,grid);else next.parentNode.insertBefore(card,next)}else{const grid=card.closest('#homeFeatureTiles');if(grid&&grid.parentNode)grid.parentNode.insertBefore(card,grid)}
    const spontaneous=isSpontaneous(event);
    const attendance=Number(status.attendanceMinutes||0);
    const threshold=Number(status.thresholdMinutes||0);
    const verified=!!status.verified;
    const claimed=!!status.claimed;
    const progress=claimed||verified?100:pct(attendance,threshold);
    const mins=Math.floor((grace.remainingMs||0)/60000);
    const secs=Math.floor(((grace.remainingMs||0)%60000)/1000);
    const countdown=`${mins}:${String(secs).padStart(2,'0')}`;
    const voice=status.inVoice?'IN VOICE ✓':grace.rejoining?`REJOIN GRACE · ${countdown}`:attendance>0?`WAITING · ${attendance} MIN BANKED`:'WAITING FOR VOICE';
    const state=claimed?'PASSPORT STAMPED ✓':verified?'Attendance complete — your Passport stamp is ready to claim.':'You’re registered for this flight. Your attendance progress is shown below.';
    card.classList.toggle('stamp-ready',verified&&!claimed);
    card.classList.toggle('spontaneous',spontaneous);
    const label=spontaneous?'Spontaneous flight in progress':'Community flight in progress';
    const fallback=spontaneous?'MS32 Spontaneous Flight':'MS32 Community Flight';
    card.innerHTML=`
      <div class="active-live"><span class="active-dot"></span>${label}</div>
      <h2>${esc(event.name||fallback)}</h2>
      <div class="active-copy">${esc(state)}</div>
      ${verified&&!claimed?'<div class="stamp-ready-banner">Passport Stamp Ready ✓</div>':''}
      ${grace.rejoining?`<div class="rejoin-banner">Left voice? Rejoin within ${esc(countdown)} to keep this flight active.</div>`:''}
      ${!spontaneous?`<div class="active-row"><span>Registered pilots</span><strong>${Number.isInteger(event.registeredPilotCount)?event.registeredPilotCount:'—'}</strong></div><div class="active-row"><span>Active pilots (registered + in comms)</span><strong>${Number.isInteger(event.activePilotCount)?event.activePilotCount:'—'}</strong></div>`:''}
      <div class="active-row"><span>Voice status</span><strong>${esc(voice)}</strong></div>
      <div class="active-row"><span>Attendance</span><strong>${attendance}/${threshold||'—'} min</strong></div>
      <div class="active-meter"><i style="width:${progress}%"></i></div>
      ${claimed?'<button class="btn registered" type="button" onclick="showPage(\'passport\')">VIEW PASSPORT</button>':verified?'<button id="activeFlightClaimBtn" class="btn ready" type="button">CLAIM STAMP</button>':'<button class="btn ready" type="button" onclick="showPage(\'flights\')">VIEW FLIGHT</button>'}`;
    if(spontaneous&&ownFlyingNowEventId===String(event.id)&&!claimed){
      const button=document.createElement('button');
      button.type='button';button.className='cancel-flight-btn';
      button.textContent='✕ CANCEL MY FLIGHT';
      card.appendChild(button);
      button.addEventListener('click',()=>cancelOwnFlight(button));
    }
    if(verified&&!claimed){const button=document.getElementById('activeFlightClaimBtn');button?.addEventListener('click',()=>claimStamp(event.id,button),{once:true})}
  }

  async function refresh(){
    try{
      const r=await fetch('/api/events/active',{cache:'no-store',credentials:'same-origin'});
      if(!r.ok){removeCard();return}
      const events=await r.json();
      if(!Array.isArray(events)||!events.length){removeCard();return}
      const event=events[0];
      ownFlyingNowEventId=await loadOwnFlight();
      const status=event?.statusInfo;
      if(status?.registered){const grace=graceState(event,status);if(grace.hide){removeCard();return}render(event,status,grace);return}
      removeCard();
    }catch{removeCard()}
  }

  const start=()=>{refresh();setInterval(refresh,15000)};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();