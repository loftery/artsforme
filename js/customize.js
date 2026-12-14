(function(){
const KEY='artsforme_customization';
const defaults={theme:'default',bg:'#101722',card:'#1b2838',accent:'#b7a06a',text:'#e7edf4',font:'system',density:'comfortable',radius:'soft'};
let settings={...defaults,...(function(){try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return {}}})()};
const $=id=>document.getElementById(id);
function apply(){
 const root=document.documentElement;
 root.style.setProperty('--bg',settings.bg);root.style.setProperty('--card',settings.card);root.style.setProperty('--accent',settings.accent);root.style.setProperty('--text',settings.text);
 root.style.setProperty('--accent2',settings.accent);root.style.setProperty('--accent-soft',settings.accent+'22');
 const fonts={system:'system-ui, sans-serif',serif:'Georgia, serif',mono:'ui-monospace, monospace',rounded:'Trebuchet MS, sans-serif'};
 document.body.style.fontFamily=fonts[settings.font]||fonts.system;
 document.body.dataset.density=settings.density;document.body.dataset.radius=settings.radius;
 document.body.style.setProperty('--custom-card-padding',settings.density==='compact'?'12px':'20px');
 document.body.style.setProperty('--custom-radius',settings.radius==='sharp'?'4px':settings.radius==='round'?'22px':'12px');
 let style=document.getElementById('artsforme-custom-css');
 if(!style){style=document.createElement('style');style.id='artsforme-custom-css';document.head.appendChild(style)}
 style.textContent='body[data-density="compact"] .card, body[data-density="compact"] .custom-section { padding: 12px !important; } body[data-radius="sharp"] .card, body[data-radius="sharp"] .custom-section { border-radius: 4px !important; } body[data-radius="round"] .card, body[data-radius="round"] .custom-section { border-radius: 22px !important; }';
}
function render(){
 ['bg','card','accent','text'].forEach(k=>{$(k+'Color').value=settings[k];$(k+'Value').textContent=settings[k]});
 $('fontChoice').value=settings.font;$('density').value=settings.density;$('radius').value=settings.radius;
 $('themeChoices').innerHTML=Object.entries(APP_THEMES.THEMES).map(([id,t])=>'<button class="swatch" type="button" title="'+t.name+'" aria-label="'+t.name+'" aria-pressed="'+(settings.theme===id)+'" data-theme="'+id+'" style="background:linear-gradient(135deg,'+t.vars['--bg']+' 50%,'+t.vars['--accent']+' 50%)"></button>').join('');
 $('themeName').textContent='Выбранная тема: '+(APP_THEMES.THEMES[settings.theme]?.name||'Своя палитра');
 document.querySelectorAll('[data-theme]').forEach(b=>b.addEventListener('click',()=>{settings.theme=b.dataset.theme;const t=APP_THEMES.THEMES[settings.theme];settings.bg=t.vars['--bg'];settings.card=t.vars['--card'];settings.accent=t.vars['--accent'];settings.text=t.vars['--text'];render();apply()}));
}
function read(){['bg','card','accent','text'].forEach(k=>settings[k]=$(k+'Color').value);settings.font=$('fontChoice').value;settings.density=$('density').value;settings.radius=$('radius').value;settings.theme='custom';}
function init(){
 render();apply();
 ['bg','card','accent','text'].forEach(k=>$(k+'Color').addEventListener('input',()=>{read();apply();$(k+'Value').textContent=$(k+'Color').value; $('themeName').textContent='Своя палитра'}));
 ['fontChoice','density','radius'].forEach(id=>$(id).addEventListener('change',()=>{read();apply()}));
 $('saveCustom').addEventListener('click',()=>{read();localStorage.setItem(KEY,JSON.stringify(settings));$('saveStatus').textContent='Оформление сохранено на этом устройстве.';});
 $('resetCustom').addEventListener('click',()=>{settings={...defaults};localStorage.removeItem(KEY);render();apply();$('saveStatus').textContent='Настройки сброшены.';});
}
window.addEventListener('DOMContentLoaded',init);
})();