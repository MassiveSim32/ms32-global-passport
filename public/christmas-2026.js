(()=>{
  // Seasonal styling only; no network requests, timers or changes to flight data.
  const date=new Intl.DateTimeFormat('en-CA',{timeZone:'Australia/Hobart',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
  const d=Object.fromEntries(date.map(p=>[p.type,p.value]));
  if(d.year!=='2026'||d.month!=='12')return;
  if(document.getElementById('ms32ChristmasNote'))return;
  const home=document.getElementById('home');
  if(!home)return;
  const style=document.createElement('style');
  style.textContent=`
    .top{border-bottom:2px solid transparent;border-image:linear-gradient(90deg,#aa3144,#f1c56d,#3b9670,#f1c56d,#aa3144) 1}
    .ms32-xmas-card{position:relative;overflow:hidden;margin:10px 0 14px;padding:15px 16px;border:1px solid #b9a06a;border-radius:17px;background:radial-gradient(ellipse at top right,#365f4b 0%,transparent 62%),linear-gradient(135deg,#132f28,#101f2c 72%);color:#f4f6f3;box-shadow:0 4px 16px #0002}
    .ms32-xmas-card:before{content:'';display:block;height:3px;margin:-15px -16px 13px;background:repeating-linear-gradient(115deg,#a93b4d 0 12px,#f4e7ca 12px 20px,#3a8965 20px 32px,#f4e7ca 32px 40px)}
    .ms32-xmas-card .xmas-kicker{color:#f0cf8a;font-size:9px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;margin:0 0 6px}
    .ms32-xmas-card h2{color:#fff5df;font-size:19px;line-height:1.25;margin:0 0 8px;letter-spacing:-.02em}
    .ms32-xmas-card p{font-size:12px;line-height:1.6;margin:0 0 8px;color:#e1eee6}
    .ms32-xmas-card .xmas-signoff{margin:0;color:#f0cf8a;font-size:11px;font-weight:800}
  `;
  document.head.appendChild(style);
  const note=document.createElement('section');
  note.id='ms32ChristmasNote';note.className='ms32-xmas-card';note.setAttribute('aria-labelledby','ms32ChristmasTitle');
  note.innerHTML='<div class="xmas-kicker">✦ &nbsp; Season’s greetings &nbsp; ✦</div><h2 id="ms32ChristmasTitle">🎄 Merry Christmas, MS32!</h2><p>A huge thank you to all our members for making Massive Simulations 32 such a great place to meet, banter and fly. Whether you join our community flights, take off spontaneously or tackle the weekly challenges, you’re what makes this community special.</p><p>Wishing you and your families a very Merry Christmas, a happy New Year and plenty of smooth landings in 2027!</p><p class="xmas-signoff">Clear skies and festive cheers — The MS32 Team ✈</p>';
  const anchor=home.querySelector('#hello');
  const sub=anchor?.nextElementSibling;
  if(sub?.classList.contains('sub'))sub.insertAdjacentElement('afterend',note);
  else if(anchor)anchor.insertAdjacentElement('afterend',note);
  else home.prepend(note);
})();