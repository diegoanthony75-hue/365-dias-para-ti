const $ = id => document.getElementById(id);

// Dibujo del frasco, los sobres y el paisaje.
function paper(x,y,a,c) {
  return '<g transform="translate('+x+' '+y+') rotate('+a+')"><rect x="-31" y="-18" width="62" height="39" rx="4" fill="'+c+'" stroke="#b96366" stroke-width="1.5"/><path d="M-30 -16L0 8L30 -16" fill="#fff" fill-opacity=".38" stroke="#a95457" stroke-opacity=".6"/><text y="10" text-anchor="middle" font-size="16" fill="#bf3d5c">♥</text></g>'
}
let rand=Math.random,html='';
for(let i=0;i<230;i++) {
  let w=rand()*2.6+1;
  html+='<i style="left:'+rand()*99+'%;top:'+rand()*88+'%;width:'+w+'px;height:'+w+'px;animation-delay:-'+rand()*5+'s"></i>'
}
$('sky').insertAdjacentHTML('afterbegin',html);
html='';
for(let j=0;j<4;j++) {
  let path='M0 420';
  for(let x=0;x<=1440;x+=6) {
    let y=160+j*60-135*Math.abs(x-720)/720+Math.sin(x/96+j*4)*25+rand()*7;
    path+='L'+x+' '+y;
    if(j>0) {
      let h=(10+rand()*45)*j/2;
      path+='l4 -'+h+' 5 '+h
    }
  }
  html+='<path d="'+path+'L1440 420Z" fill="'+['#81537f','#583d70','#372d59','#191634'][j]+'"/>'
}
$('land').innerHTML=html;
html='';
for(let row=0;row<6;row++)for(let j=0;j<6;j++)html+=paper(94+j*51+rand()*14,195+row*32+rand()*16-15*Math.sin(j),rand()*95-48,['#ff9c9c','#ffe086','#c4adff','#ffbddc','#ffb575','#ade2d7'][(row*5+j)%6])
$('pile').innerHTML=html;
$('fly').innerHTML=paper(225,210,0,'#fff1c5')
$('sparks').innerHTML=[[53,161],[389,111],[55,323],[336,40],[159,171],[311,323],[297,151],[105,315],[29,246],[377,362],[87,67]].map(([x,y])=>'<use href="#star" transform="translate('+x+' '+y+') scale('+(rand()+.52)+')" style="filter:drop-shadow(0 0 6px gold);animation:glow 1.6s infinite alternate '+(-rand()*3)+'s"/>').join('')

// El cambio de fecha se calcula a medianoche en Perú.
const key='shin27-',start=Date.UTC(2027,0,1),day=86400000,modal=$('modal'),pull=$('pull'),machine=$('machine'),lever=$('lever')
function today() {
  return Math.floor((Date.now()-5*3600000-start)/day)
}
function date(i) {
  return new Date(start+i*day).toLocaleDateString('es-PE', {
    day:'numeric',month:'long',timeZone:'UTC'
  }
  )
}
let memory=new Set(),busy=false,failed=false
function read(i) {
  try {
    return memory.has(i)||!!localStorage.getItem(key+i)
  }
  catch {
    return memory.has(i)
  }
}
function opened() {
  return notes.map((_,i)=>i).filter(read)
}
function refresh() {
  if(busy)return;
  let n=today(),done=read(n);
  $('dateText').textContent=date(n);
  $('count').textContent=opened().length;
  pull.textContent=n>=365?'Ver mis notas':done?'Volver a leer mi nota':'Jalar la palanca　↓';
  $('hint').textContent=n<0?'Prueba la bienvenida · Empezamos el 1 de enero':n>=365?'Gracias por este 2027, Shin Shin ♡':done?n===364?'¡Feliz Año Nuevo, Shin Shin!':'Mañana te espera otra sorpresa ♡':'Toca o desliza la palanca para sacar tu nota.'
}
function show(body) {
  $('content').innerHTML=body;
  modal.showModal();
  modal.scrollTop=0;
  syncSound()
}
function archive() {
  let all=opened().reverse();
  show('<small>♡　'+all.length+' de 365　♡</small><h2>Mis notas</h2>'+(all.length?all.map(i=>'<article><small>'+date(i)+'</small>'+notes[i]+'</article>').join(''):'<p>Aquí podrás volver a leer cada papelito que saques en 2027.</p>')+'<div>Solo se guardan en este navegador.</div>');
  modal.scrollTop=0
}

// Animación y apertura de la nota del día.
function draw() {
  if(busy||modal.open)return;
  let n=today();
  if(n>=365)return archive();
  busy=true;
  let replay=read(n);
  if(!replay)machine.classList.add('move')
  setTimeout(()=> {
    if(n>=0) {
      memory.add(n);try {
        localStorage.setItem(key+n,'1')
      }
      catch {
        failed=true
      }
    }
    machine.classList.remove('move');busy=false;refresh();show('<small>'+(n<0?'Una nota de bienvenida':date(n)+' · '+(n+1)+' / 365')+'</small><h2>'+(n<=0?'¡Feliz Año Nuevo!':n===364?'Gracias por este año':'Para ti, Shin Shin')+'</h2><p>'+(n<0?'Pensé en darte un abrazo a medianoche y terminé preparando 365. Unos te harán reír, otros te harán recordar. Ojalá alguno te encuentre justo cuando más lo necesites.':notes[n])+'</p><button class=primary onclick="this.closest(&quot;dialog&quot;).close()">Guardar en mi corazón ♡</button>'+(failed?'<br>Este navegador bloqueó el guardado del historial.':''))
  }
  ,replay||matchMedia('(prefers-reduced-motion:reduce)').matches?0:1580)
}
let y;
lever.onpointerdown=e=> {
  lever.setPointerCapture(e.pointerId);
  y=e.clientY
}
;
lever.onpointerup=e=> {
  if(e.clientY-y>12)draw()
}
;
lever.onclick=pull.onclick=draw;
$('historyBtn').onclick=()=> {
  if(!busy)archive()
}
;
refresh();
setInterval(refresh,15000);
window.onfocus=window.onstorage=refresh

// Reproducción automática y controles del audio.
const music=$('music'), sound=$('sound')
let autoPending=true, blocked=false
music.volume=.36
function syncSound() {
  const active=!music.paused && !music.error
  const label=active?'Pausar música':'Reproducir música'
  sound.classList.toggle('playing',active)
  sound.setAttribute('aria-label',label)
  sound.title=label+' · Te Regalo · Arcano, violín'
  $('track').textContent=active?'Te regalo':'Escuchar'
  $('insideSound').textContent=(active?'Ⅱ  Pausar':'♫  Escuchar')+' · Te Regalo'
  $('soundHint').textContent=music.error?'No se pudo cargar el audio.':blocked&&autoPending?'Toca la pantalla para escuchar el violín.':''
}
function startMusic() {
  music.play().catch(()=> {
    blocked=true;syncSound()
  }
  )
}
music.addEventListener('playing',()=> {
  autoPending=false;blocked=false;syncSound()
}
)
music.addEventListener('pause',syncSound)
music.addEventListener('error',syncSound)
function toggleMusic() {
  autoPending=false;
  blocked=false
  if(music.paused)startMusic();
  else music.pause()
  syncSound()
}
sound.onclick=$('insideSound').onclick=toggleMusic
function unlock(e) {
  if(autoPending&&music.paused&&!e.target.closest('#sound,#insideSound'))startMusic()
}
for(const type of ['pointerdown','touchend','keydown','click'])document.addEventListener(type,unlock,true)
startMusic()

// Carta de bienvenida.
function letter() {
  show('<div class="seal">♥</div><small>1 de enero de 2027</small><h2>Mi Shin Shin,</h2><p class="letter">No sé qué nos deparará este nuevo año, pero quise encontrar una manera de acompañarte durante sus 365 días.</p><p class="letter">Quizás no pueda estar presente en cada uno de ellos, pero espero que estas pequeñas notas te recuerden que, desde algún lugar, hay alguien que sigue deseando verte feliz.</p><p class="letter"><em style="color:#a4435b">Feliz Año Nuevo, mi Shin Shin.</em></p><button class="primary" id="enter">Ir a mi frasco　♡</button>')
  $('enter').onclick=()=>modal.close()
  modal.addEventListener('close',()=> {
    try {
      localStorage.setItem(key+'letter','1')
    }
    catch {
    }
  }
  , {
    once:true
  }
  )
}
$('letterBtn').onclick=letter
let firstVisit=true
try {
  firstVisit=!localStorage.getItem(key+'letter')
}
catch {
}
if(firstVisit)letter()
