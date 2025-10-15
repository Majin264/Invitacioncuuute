// ====== Personaliza aquí ======
const INVITE = {          // nombre o @
  place: "Parque lineal La Frontera",      // lugar
  dateText: " Miercoles 15 de Octubre", // texto visible
  timeText: "2:00 p.m.",         // texto visible
  // fecha real para el countdown (AAAA-MM-DDTHH:MM:SS)
  dateISO: "2025-10-15T16:00:00"
};
// ===============================

const $ = (q) => document.querySelector(q);

function setCopy(){
  $("#recipient").textContent = INVITE.recipient;
  $("#place").textContent = INVITE.place;
  $("#dateText").textContent = INVITE.dateText;
  $("#timeText").textContent = INVITE.timeText;
}
setCopy();

// ----- Pixel hearts background -----
const canvas = document.getElementById("bg");
const ctx = canvas.getContext("2d");
let W, H, hearts = [];

function resize(){
  W = canvas.width = window.innerWidth;
  H = canvas.height = window.innerHeight;
}
window.addEventListener("resize", resize);
resize();

function pixelHeart(size=8, color="#ff6fb3"){
  // simple 8x7 pixel heart bitmap
  const map = [
    "01100110",
    "11111111",
    "11111111",
    "11111111",
    "01111110",
    "00111100",
    "00011000"
  ];
  return {map, size, color};
}

function spawnHeart(x, y){
  const h = pixelHeart(6 + Math.random()*6, `hsl(${330+Math.random()*20},90%,70%)`);
  hearts.push({x, y, vy: -0.5 - Math.random()*1.2, life: 1, h});
}

canvas.addEventListener("pointerdown", e => spawnHeart(e.clientX, e.clientY));

function drawHeart(x, y, heart){
  const {map, size, color} = heart;
  ctx.fillStyle = color;
  for(let r=0; r<map.length; r++){
    for(let c=0; c<map[r].length; c++){
      if(map[r][c]==="1"){
        ctx.fillRect(x + c*size, y + r*size, size-1, size-1);
      }
    }
  }
}

function bgLoop(){
  ctx.clearRect(0,0,W,H);
  // floating grid
  ctx.globalAlpha = 0.08;
  ctx.strokeStyle = "#ff99c8";
  for(let x=0; x<W; x+=24){
    ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,H); ctx.stroke();
  }
  for(let y=0; y<H; y+=24){
    ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(W,y); ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // hearts animation
  hearts.forEach(p => {
    p.y += p.vy;
    p.life -= 0.005;
    ctx.globalAlpha = Math.max(p.life, 0);
    drawHeart(p.x, p.y, p.h);
  });
  hearts = hearts.filter(p => p.life>0);
  requestAnimationFrame(bgLoop);
}
bgLoop();

// ----- Flow UI -----
$("#open").addEventListener("click", () => {
  $("#intro").classList.add("hide");
  $("#invite").classList.remove("hide");
  ping();
});

// ----- Countdown -----
function updateCountdown(){
  const target = new Date(INVITE.dateISO).getTime();
  const now = Date.now();
  const diff = Math.max(0, target - now);
  const d = Math.floor(diff / (1000*60*60*24));
  const h = Math.floor((diff / (1000*60*60)) % 24);
  const m = Math.floor((diff / (1000*60)) % 60);
  const s = Math.floor((diff / 1000) % 60);
  $("#dd").textContent = String(d).padStart(2,"0");
  $("#hh").textContent = String(h).padStart(2,"0");
  $("#mm").textContent = String(m).padStart(2,"0");
  $("#ss").textContent = String(s).padStart(2,"0");
}
setInterval(updateCountdown, 1000);
updateCountdown();

// ----- RSVP -----
function confettiBurst(x, y){
  for(let i=0;i<16;i++){
    const angle = Math.random()*Math.PI*2;
    const dist = 10+Math.random()*30;
    spawnHeart(x + Math.cos(angle)*dist, y + Math.sin(angle)*dist);
  }
}
$("#yes").addEventListener("click", (e)=>{
  $("#rsvpMsg").textContent = "Yay! Confirmado. Te espero 💗";
  confettiBurst(e.clientX || (window.innerWidth/2), e.clientY || (window.innerHeight/2));
});
$("#no").addEventListener("click", ()=>{
  $("#rsvpMsg").textContent = "Esa Respuesta no es valida 😾";
});

// ----- Checklist (localStorage) -----
const KEY = "pixel-picnic-list-v1";
const list = $("#list");
const input = $("#newItem");
const addBtn = $("#addBtn");

let items = JSON.parse(localStorage.getItem(KEY) || "[]");
if(items.length===0){
  items = [
    {text:"Manta bonita", done:false},
    {text:"crepes", done:false},
    {text:"Altavoz y playlist", done:false}
  ];
}
function save(){ localStorage.setItem(KEY, JSON.stringify(items)); }
function render(){
  list.innerHTML = "";
  items.forEach((it, idx)=>{
    const li = document.createElement("li");
    const cb = document.createElement("input");
    cb.type = "checkbox"; cb.checked = it.done;
    cb.addEventListener("change", ()=>{ it.done = cb.checked; save(); });
    const span = document.createElement("span");
    span.className = "text";
    span.textContent = it.text;
    const rm = document.createElement("button");
    rm.className = "btn tiny remove";
    rm.textContent = "Quitar";
    rm.addEventListener("click", ()=>{ items.splice(idx,1); save(); render(); });
    li.append(cb, span, rm);
    list.appendChild(li);
  });
}
render();

addBtn.addEventListener("click", ()=>{
  const t = input.value.trim();
  if(!t) return;
  items.push({text:t, done:false}); save(); render(); input.value="";
});

// ----- Draggable stickers -----
document.querySelectorAll(".sticker").forEach(el=>{
  el.addEventListener("dragstart", ev=>{
    ev.dataTransfer.setData("text/plain","sticker");
  });
});

// allow dropping stickers anywhere
document.addEventListener("dragover", e=> e.preventDefault());
document.addEventListener("drop", e=>{
  e.preventDefault();
  const target = document.elementFromPoint(e.clientX, e.clientY);
  if(!target) return;
  const clone = e.target.cloneNode(true);
  clone.style.position="fixed";
  clone.style.left = (e.clientX-30)+"px";
  clone.style.top = (e.clientY-30)+"px";
  clone.draggable = true;
  document.body.appendChild(clone);
});

// subtle pulse when opening
function ping(){
  const el = $("#invite");
  el.animate([{transform:"scale(0.98)"},{transform:"scale(1)"}],{duration:260, easing:"ease-out"});
}
