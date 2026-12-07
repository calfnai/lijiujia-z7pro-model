const slides=[...document.querySelectorAll('.slide')],counter=document.querySelector('output'),bar=document.querySelector('.progress'),menu=document.querySelector('.contents'),modal=document.querySelector('dialog');let current=0,lastFocus;
function syncPageNumbers(){
 const labels=new Map([...menu.querySelectorAll('nav a')].map(a=>{const id=a.dataset.slideId||slides[pageIndex(a.hash)]?.id,c=a.cloneNode(true);c.querySelector('span')?.remove();return[id,c.textContent.trim()]}));
 const links=slides.map((s,i)=>{
  s.dataset.pageNumber=String(i+1);
  s.querySelectorAll(':scope>footer>span,:scope>.mr-foot>span').forEach(e=>{if(/^\s*\d+(?:\s*\/\s*\d+)?\s*$/.test(e.textContent))e.textContent=''});
  let number=s.querySelector(':scope>.page-number');if(!number){number=document.createElement('a');number.className='page-number';s.append(number)}
  number.textContent=`${i+1} / ${slides.length}`;number.setAttribute('aria-label',`第${i+1}页，共${slides.length}页`);if(number.tagName==='A')number.setAttribute('href','#p'+(i+1));
  const a=document.createElement('a'),n=document.createElement('span');a.href='#p'+(i+1);a.dataset.slideId=s.id;n.textContent=String(i+1);a.append(n,labels.get(s.id)||s.getAttribute('aria-label')||s.querySelector('h1')?.textContent||`第${i+1}页`);return a;
 });if(menu.dataset.mode!=='chapters')menu.querySelector('nav').replaceChildren(...links);
 else {const entries=[...menu.querySelectorAll('nav a[data-chapter-start]')];entries.forEach((a,i)=>{const start=slides.findIndex(s=>s.id===a.dataset.slideId)+1;const next=entries[i+1];const end=next?slides.findIndex(s=>s.id===next.dataset.slideId):slides.length;a.href='#p'+start;a.dataset.chapterStart=String(start);a.setAttribute('aria-label',`${a.querySelector('strong').textContent}，第${start}至${end}页`);a.querySelector('.chapter-meta b').textContent=`p${String(start).padStart(2,'0')}—${String(end).padStart(2,'0')}`})}
}
syncPageNumbers();

function fit(){document.documentElement.style.setProperty('--scale',Math.min((document.documentElement.clientWidth-32)/1600,1))}addEventListener('resize',()=>{fit();go(current)});fit();
function pageIndex(hash){const number=/^#p(\d+)$/.exec(hash);if(number)return Math.max(0,Math.min(slides.length-1,Number(number[1])-1));return Math.max(0,slides.findIndex(s=>s.id===hash.slice(1)))}
function render(){counter.value=`第 ${current+1} 页 / 共 ${slides.length} 页`;const hash="#p"+(current+1);if(location.hash!==hash)history.replaceState(null,"",hash);bar.style.width=`${(current+1)/slides.length*100}%`}
let programmaticScroll=false,scrollRelease;
function go(n){programmaticScroll=true;cancelAnimationFrame(scrollRelease);current=Math.max(0,Math.min(slides.length-1,n));slides[current].parentElement.scrollIntoView({behavior:'instant',block:'start'});render();scrollRelease=requestAnimationFrame(()=>{scrollRelease=requestAnimationFrame(()=>{programmaticScroll=false})})}
let queued=false;addEventListener('scroll',()=>{if(programmaticScroll||queued)return;queued=true;requestAnimationFrame(()=>{if(programmaticScroll){queued=false;return}let best=Infinity;slides.forEach((s,i)=>{let r=s.parentElement.getBoundingClientRect(),d=Math.abs(r.top);if(d<best){best=d;current=i}});render();queued=false})},{passive:true});
function toggleMenu(show){menu.hidden=!show;if(show){lastFocus=document.activeElement;menu.querySelector('button').focus()}else lastFocus?.focus()}
document.querySelector('[data-prev]').onclick=()=>go(current-1);document.querySelector('[data-next]').onclick=()=>go(current+1);document.querySelector('[data-menu]').onclick=()=>toggleMenu(true);menu.querySelector('button').onclick=()=>toggleMenu(false);menu.querySelectorAll('a').forEach(a=>a.onclick=e=>{e.preventDefault();toggleMenu(false);go(pageIndex(a.hash))});
document.querySelector('[data-full]').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{}};document.querySelector('[data-print]').onclick=()=>window.print();
document.addEventListener('keydown',e=>{if(e.key==='Escape'){toggleMenu(false);if(modal.open)modal.close();return}if(modal.open)return;if(!menu.hidden){if(e.key==='Tab'){const focus=[...menu.querySelectorAll('button,a')],first=focus[0],last=focus.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}return}if(e.ctrlKey||e.metaKey||e.altKey)return;if(e.key==='ArrowRight'){e.preventDefault();go(current+1)}if(e.key==='ArrowLeft'){e.preventDefault();go(current-1)}});
const zoomImage=modal.querySelector(':scope > img');
const zoomText=modal.querySelector(':scope > p');
const detailPanel=modal.querySelector('[data-sunlit-panel]');
const detailTabs=detailPanel.querySelector('nav');
const detailContent=detailPanel.querySelector('[data-sunlit-content]');

function showColourDetail(numbers) {
 const templates=numbers.map(number=>document.getElementById('sunlit-detail-'+number));
 const buttons=templates.map(template=>{
  const button=document.createElement('button');
  button.type='button';
  button.textContent=template.dataset.label;
  button.onclick=()=>select(template);
  return button;
 });
 function select(template) {
  detailContent.replaceChildren(template.content.cloneNode(true));
  buttons.forEach((button,i)=>button.setAttribute('aria-pressed',String(templates[i]===template)));
 }
 detailTabs.hidden=templates.length===1;
 detailTabs.replaceChildren(...buttons);
 select(templates[0]);
}

document.querySelectorAll('.zoom').forEach(button=>button.onclick=()=>{
 const colours=button.dataset.sunlit;
 modal.classList.toggle('sunlit-detail-open',Boolean(colours));
 modal.setAttribute('aria-label',colours?'和煦配色详情':'图片放大');
 detailPanel.hidden=!colours;
 zoomImage.hidden=zoomText.hidden=Boolean(colours);
 if(colours) showColourDetail(colours.split(' '));
 else {
  zoomImage.src=button.dataset.src;
  zoomImage.alt=button.dataset.alt;
  zoomText.textContent=button.dataset.alt;
 }
 modal.showModal();
});
modal.querySelector(':scope > button').onclick=()=>modal.close();
modal.onclick=e=>{if(e.target===modal)modal.close()};
addEventListener('hashchange',()=>go(pageIndex(location.hash)));const initialPage=pageIndex(location.hash);requestAnimationFrame(()=>go(initialPage));
