"use strict";
const pilih = selector => document.querySelector(selector);
const semua = selector => Array.from(document.querySelectorAll(selector));
const parameter = new URLSearchParams(window.location.search);
const nama = (parameter.get("to") || parameter.get("kepada") || "").trim().replace(/\s+/g," ");
if (nama) pilih("#tamu").textContent = Array.from(nama).slice(0,90).join("");

for (const acara of ["akad", "resepsi"]) {
  const url = lokasi[acara].trim();
  if (/^https:\/\//i.test(url)) {
    const tombol = pilih("#peta-" + acara);
    tombol.href = url;
    tombol.lastChild.textContent = "Lihat Lokasi";
  }
}

const cahaya = pilih(".fireflies");
for (let i=0; i<40; i++) {
  const bintang=document.createElement("i");
  const x = (i*77.23+3)%34;
  bintang.style.left = (i%2 ? 100-x : x) + "%";
  bintang.style.top = ((i*31.62+7)%94) + "%";
  bintang.style.animationDuration = (5+i%6)+"s";
  bintang.style.animationDelay = (-i*.73)+"s";
  if(i%4===0) bintang.className="star";
  cahaya.append(bintang);
}

const musik = pilih("#piano");
const suara = pilih(".sound");
musik.volume=0.48;
let sudahPilih=false;
function tampilkanMusik() {
  const bermain=!musik.paused;
  suara.title=bermain ? "Jeda musik" : "Putar musik";
  suara.setAttribute("aria-label",suara.title);
  suara.setAttribute("aria-pressed",String(bermain));
}
function mulaiMusik() {
  musik.play().catch(() => {
    tampilkanMusik();
    pilih("#status").textContent="Musik tidak dapat diputar. Coba lagi dengan tombol musik.";
    setTimeout(()=>pilih("#status").textContent="",3500);
  });
}
musik.addEventListener("play",tampilkanMusik);
musik.addEventListener("pause",tampilkanMusik);
suara.addEventListener("click",()=>{
  sudahPilih=true;
  if (musik.paused) mulaiMusik();
  else musik.pause();
});
pilih("#buka").addEventListener("click",()=>{
  if (!sudahPilih && musik.paused) mulaiMusik();
});
const navigasi=semua('nav a:not(.initials)');
function halaman() {
  suara.classList.toggle("docked",pilih("nav").getBoundingClientRect().top<=1);
  const sekarang=navigasi.filter(a=>pilih(a.hash).getBoundingClientRect().top<=window.innerHeight*.48).pop();
  navigasi.forEach(a=>{
    if(a===sekarang) a.setAttribute("aria-current","location");
    else a.removeAttribute("aria-current");
  });
}
window.addEventListener("scroll",halaman,{passive:true});
halaman();

// Waktu yang sama untuk tampilan, hitung mundur dan kalender di semua zona waktu.
const waktu = new Date(pilih("#jam").dateTime);
const angka=semua(".timer span");
function hitungMundur() {
  let detik=Math.ceil((waktu.getTime()-Date.now())/1000);
  if (detik<=0) {
    pilih(".timer").hidden=true;
    pilih("#kalender").hidden=true;
    pilih("#message").textContent=Date.now()<Date.parse("2027-01-18T00:00:00+07:00") ?
      "Hari ini kami merayakan pernikahan kami" : "Terima kasih atas doa dan restu Anda";
    return;
  }
  [Math.floor(detik/86400),Math.floor(detik/3600)%24,Math.floor(detik/60)%60,detik%60].forEach((n,i)=>{
    angka[i].textContent=String(n).padStart(2,"0");
  });
}
hitungMundur();
setInterval(hitungMundur,1000);
function utc(tanggal) {
  return tanggal.toISOString().replace(/[-:]/g,"").replace(/\.\d{3}/,"");
}
const kalender = [
  "BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Panji Zubaidah//Resepsi//ID","CALSCALE:GREGORIAN",
  "BEGIN:VEVENT","UID:panji-zubaidah-20270117@undangan.invalid","DTSTAMP:"+utc(new Date()),
  "DTSTART:"+utc(waktu),"SUMMARY:Resepsi Panji Noor Prasetyo dan Zubaidah",
  "LOCATION:Desa Sei Pasanan\\, RT 004/RW 002\\, Kecamatan Kahayan Kuala\\,",
  "  Kabupaten Pulang Pisau\\, Kalimantan Tengah",
  "DESCRIPTION:Resepsi pukul 08.00 WITA (07.00 WIB).",
  "URL:"+pilih("#peta-resepsi").href,
  "BEGIN:VALARM","TRIGGER:-P1D","ACTION:DISPLAY","DESCRIPTION:Besok resepsi Panji dan Zubaidah","END:VALARM",
  "END:VEVENT","END:VCALENDAR",""
].map(baris=>baris.replace(/(.{72})(?=.)/g,"$1\r\n ")).join("\r\n");
pilih("#kalender").href=URL.createObjectURL(new Blob([kalender],{type:"text/calendar;charset=utf-8"}));

const galeri=pilih("#layar");
const foto=[pilih(".arch img"),pilih(".photos img")];
let urutan=0;
function perbesar(n) {
  urutan=(n+foto.length)%foto.length;
  pilih("#besar").src=foto[urutan].src;
  pilih("#besar").alt=foto[urutan].alt;
  pilih(".controls p").textContent=(urutan+1)+" / "+foto.length;
}
semua("[data-photo]").forEach(b=>b.addEventListener("click",()=>{
  perbesar(Number(b.dataset.photo));
  galeri.showModal();
}));
pilih(".prev").onclick=()=>perbesar(urutan-1);
pilih(".next").onclick=()=>perbesar(urutan+1);
pilih(".close").onclick=()=>galeri.close();
galeri.addEventListener("click",e=>{if(e.target===galeri) galeri.close()});
galeri.addEventListener("keydown",e=>{
  if (e.key==="ArrowRight") perbesar(urutan+1);
  if (e.key==="ArrowLeft") perbesar(urutan-1);
});
let awal;
galeri.addEventListener("touchstart",e=>{awal=e.touches.length===1?e.touches[0].clientX:null},{passive:true});
galeri.addEventListener("touchend",e=>{
  if (awal==null) return;
  const jarak=e.changedTouches[0].clientX-awal;
  if (Math.abs(jarak)>55) perbesar(urutan-(Math.sign(jarak)));
  awal=null;
},{passive:true});
