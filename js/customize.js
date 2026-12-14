(function(){
const KEY='artsforme_customization';
const defaults={theme:'default',bg:'#101722',bg2:'#172231',card:'#1b2838',accent:'#b7a06a',text:'#e7edf4',font:'system',density:'comfortable',radius:'soft'};
let settings={...defaults,...(function(){try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return {}}})()};
const $=id=>document.getElementById(id);
const themeUnlock={default:0,roblox:1,doors:2,hollow:3,pressure:4,silksong:5,oneshot:6,deltarune:7,undertale:8,ultrakill:9};
const themeOrder=['default','roblox','doors','hollow','pressure','silksong','oneshot','deltarune','undertale','ultrakill'];
const ranks=APP.RANKS;
function rankIndex(){let n=0;for(let i=0;i<ranks.length;i++)if(APP.state.xp>=ranks[i].minXP)n=i;return n}
function unlockText(level){return 'Откроется на ранге «'+ranks[level].title+'»';}
function unlocked(level){return rankIndex()>=level}
function apply(){
 const root=document.documentElement;
 const vars={bg:'--bg',bg2:'--bg2',card:'--card',accent:'--accent',text:'--text'};
 Object.entries(vars).forEach(([k,v])=>root.style.setProperty(v,settings[k]));
 root.style.setProperty('--accent2',settings.accent);
 root.style.setProperty('--accent-soft',settings.accent+'22');
 const fonts={system:'system-ui, sans-serif',serif:'Georgia, serif',mono:'ui-monospace, monospace',rounded:'Trebuchet MS, sans-serif'};
 document.body.style.fontFamily=fonts[settings.font]||fonts.system;
 document.body.dataset.density=settings.density;document.body.dataset.radius=settings.radius;
 document.body.style.setProperty('--custom-radius',settings.radius==='sharp'?'4px':settings.radius==='round'?'22px':'12px');
 let style=document.getElementById('artsforme-custom-css');
 if(!style){style=document.createElement('style');style.id='artsforme-custom-css';document.head.appendChild(style)}
 style.textContent='body[data-density="compact"] .card,body[data-density="compact"] .custom-section{padding:12px!important}body[data-radius="sharp"] .card,body[data-radius="sharp"] .custom-section,body[data-radius="sharp"] .preview-card{border-radius:4px!important}body[data-radius="round"] .card,body[data-radius="round"] .custom-section,body[data-radius="round"] .preview-card{border-radius:22px!important}';
}
function themeCard(id){
 const t=APP_THEMES.THEMES[id],need=themeUnlock[id],ok=unlocked(need),selected=settings.theme===id;
 const v=t.vars;
 return '<button type="button" class="theme-card '+(ok?'unlocked':'locked')+(selected?' selected':'')+'" data-theme="'+id+'" '+(ok?'':'disabled')+'>'+
 '<span class="theme-sample" style="background:'+v['--bg']+'"><i style="background:'+v['--accent']+'"></i><i style="background:'+v['--text']+'"></i><i style="background:'+v['--card']+'"></i></span>'+
 '<strong>'+t.name+'</strong><small>'+(ok?(selected?'Выбрана':'Доступна'):unlockText(need))+'</small></button>';
}
function render(){
 const idx=rankIndex(),rank=APP.getRankInfo();
 $('rankName').textContent=rank.current.icon+' '+rank.current.title;$('rankXp').textContent=APP.state.xp+' XP';
 $('rankProgress').style.width=rank.percent+'%';
 $('nextUnlock').textContent=rank.next?'До следующего ранга: '+(rank.next.minXP-APP.state.xp)+' XP':'Все ранги открыты';
 $('themeChoices').innerHTML=themeOrder.map(themeCard).join('');
 $('themeCount').textContent=themeOrder.filter(id=>unlocked(themeUnlock[id])).length+' / '+themeOrder.length+' открыто';
 $('themeChoices').querySelectorAll('[data-theme]').forEach(b=>b.addEventListener('click',()=>{settings.theme=b.dataset.theme;const t=APP_THEMES.THEMES[settings.theme];settings.bg=t.vars['--bg'];settings.bg2=t.vars['--bg2'];settings.card=t.vars['--card'];settings.accent=t.vars['--accent'];settings.text=t.vars['--text'];render();apply()}));
 const paletteOk=unlocked(3);
 $('paletteLock').textContent=paletteOk?'Открыто':'Ранг «'+ranks[3].title+'»';
 $('paletteHint').textContent=paletteOk?'Создай свою цветовую схему и сохрани её.':'Редактирование собственной палитры откроется на ранге «'+ranks[3].title+'». Готовые темы доступны раньше.';
 $('paletteControls').innerHTML=[['bg','Фон страницы'],['bg2','Второй фон'],['card','Карточки'],['accent','Акцент'],['text','Текст']].map(([k,label])=>'<div class="color-row '+(paletteOk?'':'locked-control')+'"><label for="'+k+'Color">'+label+'</label><div class="color-input"><input type="color" id="'+k+'Color" value="'+settings[k]+'" '+(paletteOk?'':'disabled')+'><code id="'+k+'Value">'+settings[k]+'</code></div></div>').join('');
 const options=[
 {id:'font',label:'Шрифт',level:0,values:[['system','Системный'],['serif','С засечками'],['rounded','Округлый'],['mono','Моноширинный']]},
 {id:'density',label:'Плотность',level:0,values:[['comfortable','Свободная'],['compact','Компактная']]},
 {id:'radius',label:'Скругление',level:0,values:[['soft','Мягкое'],['sharp','Угловатое'],['round','Сильное']]}
 ];
 const requirements={font:{serif:1,rounded:3,mono:5},density:{comfortable:0,compact:2},radius:{soft:0,sharp:3,round:6}};
 $('styleControls').innerHTML=options.map(o=>'<div class="setting-row"><label for="'+o.id+'">'+o.label+'</label><select id="'+o.id+'">'+o.values.map(([v,label])=>{const need=requirements[o.id][v],ok=unlocked(need);return '<option value="'+v+'" '+(settings[o.id]===v?'selected':'')+' '+(ok?'':'disabled')+'>'+label+(ok?'':' · ранг '+ranks[need].title)+'</option>'}).join('')+'</select></div>').join('');
 ['bg','bg2','card','accent','text'].forEach(k=>{const el=$(k+'Color');el.addEventListener('input',()=>{settings[k]=el.value;$(k+'Value').textContent=el.value;settings.theme='custom';apply();$('themeCount').textContent='Своя палитра'});});
 options.forEach(o=>$(o.id).addEventListener('change',()=>{const v=$(o.id).value;const need=requirements[o.id][v];if(!unlocked(need)){render();return}settings[o.id]=v;apply()}));
}
function init(){
 render();apply();
 $('saveCustom').addEventListener('click',()=>{localStorage.setItem(KEY,JSON.stringify(settings));$('saveStatus').textContent='Оформление сохранено на этом устройстве.';});
 $('resetCustom').addEventListener('click',()=>{settings={...defaults};localStorage.removeItem(KEY);render();apply();$('saveStatus').textContent='Возвращена стандартная тема.';});
}
window.addEventListener('DOMContentLoaded',init);
})();