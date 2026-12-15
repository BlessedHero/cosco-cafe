'use strict';
const $=id=>document.getElementById(id), all=s=>Array.from(document.querySelectorAll(s));
const root=document.documentElement, box=$('card'), ctx=box.getContext('2d'), art=document.querySelector('.mascots');
let en=false, message=0, qty=10, pm=false, stopped=matchMedia('(prefers-reduced-motion:reduce)').matches;
const words=all('[data-en]');words.forEach(el=>{el.dataset.ko=el.innerHTML});
const images=all('[data-alt]');images.forEach(el=>{el.dataset.koalt=el.alt});
const text=(ko,eng)=>en?eng:ko;
const currency=n=>en?'₩'+n.toLocaleString('en-US'):n.toLocaleString('ko-KR')+'원';
function menu(isOpen){$('menu').classList.toggle('show',isOpen);$('hamb').setAttribute('aria-expanded',isOpen)}
$('hamb').onclick=()=>menu(!$('menu').classList.contains('show'));
document.addEventListener('click',e=>{if(!e.target.closest('#hamb')) menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
function motion(){
 root.classList.toggle('still',stopped);root.classList.toggle('moving',!stopped);
 $('motion').setAttribute('aria-label',stopped?text('움직임 재생','Resume motion'):text('움직임 멈추기','Pause motion'));
}
$('motion').onclick=()=>{stopped=!stopped;motion()};
const visual=document.querySelector('.visual');
visual.onpointermove=e=>{if(stopped||e.pointerType!=='mouse')return;
 let r=visual.getBoundingClientRect();
 art.style.setProperty('--ry',((e.clientX-r.left)/r.width-.5)*17+'deg');
 art.style.setProperty('--rx',((e.clientY-r.top)/r.height-.5)*-15+'deg')};
visual.onpointerleave=()=>{art.style.removeProperty('--rx');art.style.removeProperty('--ry')};
const loop=document.querySelector('.loop');
function roll(){
 const star='<svg viewBox="0 0 40 40" fill="currentColor"><path d="M16 0H24V11L32 3L37 8L29 16H40V24H29L37 32L32 37L24 29V40H16V29L8 37L3 32L11 24H0V16H11L3 8L8 3L16 11Z"/></svg>';
 const line='<div>'+star+' Coffee <img src="coffee.webp" alt=""> Soda <img src="soda.webp" alt=""> Cookie <img src="cookie.webp" alt="">'+text('한 박스, 두 번의 휴식','One box, two breaks')+star+text('충주 팀 간식','Chungju Break Club')+'</div>';
 loop.innerHTML=line.repeat(6)
}
const movie=$('movie'),video=movie.querySelector('video');
$('watch').onclick=()=>{movie.showModal();video.currentTime=0;video.play().catch(()=>{})};
$('close').onclick=()=>movie.close();movie.onclick=e=>{if(e.target===movie)movie.close()};
movie.onclose=()=>{video.pause();video.currentTime=0};
all('[data-time]').forEach((el,i)=>el.onclick=()=>{
 pm=!!i;$('inside').classList.toggle('pm',pm);
 all('[data-time]').forEach((btn,j)=>btn.setAttribute('aria-pressed',i===j));
 all('.scenes>div').forEach((s,j)=>s.hidden=i!==j);
});
const phrases=[
 ['오늘 3시, 회의 말고 쿠키!','발표 자료 대신 머그컵만 챙겨요.'],
 ['오늘도 고생한 우리 팀','3시에 모여서 딱 5분만 쉬어요.'],
 ['마감 전에, 잠깐만!','오후 3시, 쿠키 먹고 같이 끝내요.'],
 ['Cookies, no slides.','Bring your mug. Take five with us at 3.'],
 ['To my favorite team','Thanks for today. See you at 3 for a break.'],
 ['Deadline approaching?','Five minutes. A cookie. See you at 3.']
];
const phrase=()=>phrases[message+(en?3:0)];
function draw(){
 const [a,b]=phrase(),ink='#15120f',base=['#ffdf42','#d6ee39','#ffb1cc'][message];
 ctx.fillStyle=base;ctx.fillRect(0,0,1080,1080);ctx.fillStyle=ink;
 for(let i=0;i<20;i++){ctx.fillRect(i*54,i%2?27:0,54,27);ctx.fillRect(i*54,i%2?1053:1026,54,27)}
 const line=(s,y,size,w=1000,c=ink)=>{ctx.textAlign='center';ctx.fillStyle=c;ctx.font='900 '+size+'px Arial, "Apple SD Gothic Neo", "Noto Sans CJK KR", sans-serif';ctx.fillText(s,540,y,w);ctx.strokeStyle=c;ctx.lineWidth=size*.025;ctx.strokeText(s,540,y,w)};
 line(a,187,85,972);line(b,262,42,975);if(art.complete&&art.naturalWidth)ctx.drawImage(art,225,296,630,630);
 line('COSCO.KR    /    3 PM BREAK CLUB',992,41);box.setAttribute('aria-label',a+' '+b)
}
if(!art.complete)art.addEventListener('load',draw);
all('#options button').forEach((el,i)=>el.onclick=()=>{message=i;all('#options button').forEach((b,n)=>b.setAttribute('aria-pressed',n===i));draw();$('cardStatus').textContent='';if(!stopped)box.animate([{transform:'rotateY(0deg) rotate(4deg)'},{transform:'rotateY(90deg) scale(.93)',offset:.48},{transform:'rotateY(-90deg) scale(.93)',offset:.49},{transform:'rotateY(0deg) rotate(4deg)'}],{duration:410,easing:'ease-in-out'})});
const fileName=()=> 'COSCO-3PM-'+(message+1)+'.png';
function save(){draw();const a=document.createElement('a');a.href=box.toDataURL('image/png');a.download=fileName();a.click();$('cardStatus').textContent=text('저장한 초대장을 팀 채팅방에 올려 보세요.','Share the saved image with your team.')}
$('cardSave').onclick=save;
let cachedFile;
function prepare(){box.toBlob(blob=>{if(blob)cachedFile=new File([blob],fileName(),{type:blob.type})},'image/png')}
function updateCard(){draw();cachedFile=null;prepare()}
all('#options button').forEach(b=>b.addEventListener('click',()=>{cachedFile=null;prepare()}));
art.addEventListener('load',()=>{draw();prepare()});
$('share').onclick=async()=>{
 const msg=phrase().join(' ')+' — COSCO.KR';
 try{
  if(navigator.share){
    const data={title:'COSCO.KR',text:msg};
    if(cachedFile&&navigator.canShare?.({files:[cachedFile]}))data.files=[cachedFile];
    await navigator.share(data);
  }else await copy(msg,$('cardStatus'),text('초대 문구를 복사했어요. 채팅방에 붙여 넣으세요.','Invite copied. Paste it into your team chat.'))
 }catch(e){if(e.name!=='AbortError')await copy(msg,$('cardStatus'),text('초대 문구를 복사했어요.','Invite copied.'))}
};
function totalText(){return text('COSCO.KR 충주 팀 간식 박스 예상 견적\n','COSCO.KR Chungju team box estimate\n')+$('formula').textContent+' = '+currency(8900*qty)+'\n'+text('드립백 커피, 사과즙, 탄산수, 초코칩 쿠키 각 1개. 충주 한 곳 배송 포함. 출시 준비 중으로 주문은 아직 받지 않습니다.','One coffee drip bag, apple juice pouch, sparkling water and chocolate chip cookie per person. One Chungju stop included. Preview only. Orders have not opened.')}
function update(n){
 qty=Math.min(50,Math.max(10,Math.round(Number(n)||10)));
 $('qty').value=$('scale').value=qty;$('less').disabled=qty<=10;$('more').disabled=qty>=50;
 $('sum').textContent=currency(8900*qty);$('formula').textContent=qty+text('명 × ',' × ')+currency(8900);$('notice').textContent='';
 $('email').href='mailto:hello@cosco.kr?subject='+encodeURIComponent(text('충주 팀 간식 문의','Chungju team inquiry'))+'&body='+encodeURIComponent(text('안녕하세요. 아래 인원으로 출시 일정과 가격을 문의드립니다.\n\n','Hello, please let me know when this set will be available and confirm its price.\n\n')+totalText())
}
$('less').onclick=()=>update(qty-1);$('more').onclick=()=>update(qty+1);$('scale').oninput=e=>update(e.target.value);
$('qty').oninput=e=>{const v=e.target.valueAsNumber;if(Number.isInteger(v)&&v>=10&&v<=50) update(v)};
$('qty').onchange=e=>update(e.target.value);$('qty').onkeydown=e=>{if(e.key==='Enter')e.target.blur()};
async function copy(msg,area,ok){
 try{await navigator.clipboard.writeText(msg);area.textContent=ok}
 catch{area.textContent=text('아래 문구를 길게 눌러 복사하세요.\n','Select and copy the text below.\n')+msg}
}
$('copy').onclick=()=>{update($('qty').value);copy(totalText(),$('notice'),text('예상 견적을 복사했어요.','Estimate copied.'))};
function render(){
 root.lang=en?'en':'ko';$('lang').textContent=en?'KR':'EN';$('lang').setAttribute('aria-label',text('Switch to English','한국어로 전환'));
 words.forEach(el=>el.innerHTML=en?el.dataset.en:el.dataset.ko);
 images.forEach(el=>el.alt=en?el.dataset.alt:el.dataset.koalt);
 [['less','한 명 빼기','Remove one person'],['more','한 명 더하기','Add one person'],['hamb','메뉴','Menu'],['close','닫기','Close'],['scale','팀 인원','Team size'],['movie','COSCO 15초 영상','COSCO 15-second film']].forEach(([id,a,b])=>$(id).setAttribute('aria-label',text(a,b)));
 $('cardStatus').textContent='';update(qty);updateCard();motion();roll()
}
$('lang').onclick=()=>{en=!en;render()};render();
let lidReset;
function unbox(){
 if(stopped)return;
 const el=$('inside');
 el.classList.remove('unbox');void el.offsetWidth;el.classList.add('unbox');
 clearTimeout(lidReset);lidReset=setTimeout(()=>el.classList.remove('unbox'),1500)
}
all('a[href="#inside"]').forEach(a=>a.addEventListener('click',unbox));
