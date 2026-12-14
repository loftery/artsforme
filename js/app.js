const DB_NAME = 'ArtistPathDB';
let db = null;

function initDB(){
  return new Promise((res, rej)=>{
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = e=>{
      const d = e.target.result;
      if(!d.objectStoreNames.contains('images')) d.createObjectStore('images', {keyPath:'id'});
    };
    req.onsuccess = e=>{ db = e.target.result; res(); };
    req.onerror = rej;
    req.onblocked = () => rej(new Error('IndexedDB заблокирована другим открытым соединением'));
  });
}
function dbPut(x){return new Promise((res,rej)=>{const t=db.transaction('images','readwrite');t.objectStore('images').put(x);t.oncomplete=res;t.onerror=rej;});}
function dbGet(id){return new Promise((res,rej)=>{const t=db.transaction('images','readonly');const r=t.objectStore('images').get(id);r.onsuccess=()=>res(r.result);r.onerror=rej;});}
function dbDel(id){return new Promise((res,rej)=>{const t=db.transaction('images','readwrite');t.objectStore('images').delete(id);t.oncomplete=res;t.onerror=rej;});}
function dbAll(){return new Promise((res,rej)=>{const t=db.transaction('images','readonly');const r=t.objectStore('images').getAll();r.onsuccess=()=>res(r.result);r.onerror=rej;});}

const store = {
  get(key, def){ try{ return JSON.parse(localStorage.getItem('ap_'+key)) ?? def; }catch{ return def; } },
  set(key, val){ localStorage.setItem('ap_'+key, JSON.stringify(val)); }
};

const RANKS = [
  { minXP: 0, title: "Начинающий", icon: "◇" },
  { minXP: 100, title: "Наблюдатель", icon: "⌕" },
  { minXP: 300, title: "Исследователь формы", icon: "◈" },
  { minXP: 650, title: "Практик", icon: "✎" },
  { minXP: 1100, title: "Конструктор", icon: "▱" },
  { minXP: 1750, title: "Иллюстратор", icon: "▧" },
  { minXP: 2600, title: "Дизайнер", icon: "✧" },
  { minXP: 3700, title: "Экспериментатор", icon: "⌘" },
  { minXP: 5100, title: "Визуальный мыслитель", icon: "❖" },
  { minXP: 6800, title: "Мастер", icon: "◆" },
  { minXP: 8800, title: "Виртуоз", icon: "♜" },
  { minXP: 11200, title: "Легенда", icon: "♛" }
];

const ACHIEVEMENTS = [
  { id:"first_lesson", title:"Первая страница", desc:"Заверши первый урок.", icon:"◉", category:"Обучение", rarity:"Обычное", check:s=>Object.keys(s.progress).length>=1 },
  { id:"four_lessons", title:"Вошёл в ритм", desc:"Заверши четыре урока.", icon:"▤", category:"Обучение", rarity:"Обычное", check:s=>Object.keys(s.progress).length>=4 },
  { id:"eight_lessons", title:"Уже не случайность", desc:"Заверши восемь уроков.", icon:"▥", category:"Обучение", rarity:"Необычное", check:s=>Object.keys(s.progress).length>=8 },
  { id:"twelve_lessons", title:"Системный подход", desc:"Заверши двенадцать уроков.", icon:"▦", category:"Обучение", rarity:"Редкое", check:s=>Object.keys(s.progress).length>=12 },
  { id:"sixteen_lessons", title:"Длинная дистанция", desc:"Заверши шестнадцать уроков.", icon:"▧", category:"Обучение", rarity:"Эпическое", check:s=>Object.keys(s.progress).length>=16 },
  { id:"full_course", title:"Курс пройден", desc:"Заверши все уроки текущей программы.", icon:"◆", category:"Обучение", rarity:"Легендарное", check:s=>Object.keys(s.progress).filter(id=>APP_DATA.PROGRAM.some(level=>level.lessons.some(lesson=>lesson.id===id))).length>=APP_DATA.PROGRAM.reduce((n,level)=>n+level.lessons.length,0) },
  { id:"first_task", title:"От теории к делу", desc:"Выполни первое практическое задание.", icon:"✎", category:"Практика", rarity:"Обычное", check:s=>Object.values(s.tasks).filter(v=>v==="done").length>=1 },
  { id:"five_tasks", title:"Практика решает", desc:"Выполни пять заданий.", icon:"▧", category:"Практика", rarity:"Обычное", check:s=>Object.values(s.tasks).filter(v=>v==="done").length>=5 },
  { id:"ten_tasks", title:"Работа руками", desc:"Выполни десять заданий.", icon:"⚒", category:"Практика", rarity:"Необычное", check:s=>Object.values(s.tasks).filter(v=>v==="done").length>=10 },
  { id:"fifteen_tasks", title:"Упорный практик", desc:"Выполни пятнадцать заданий.", icon:"⚙", category:"Практика", rarity:"Редкое", check:s=>Object.values(s.tasks).filter(v=>v==="done").length>=15 },
  { id:"twenty_tasks", title:"Испытания позади", desc:"Выполни двадцать заданий.", icon:"♜", category:"Практика", rarity:"Эпическое", check:s=>Object.values(s.tasks).filter(v=>v==="done").length>=20 },
  { id:"first_draw", title:"Первый экспонат", desc:"Добавь первый рисунок в галерею.", icon:"✦", category:"Портфолио", rarity:"Обычное", check:s=>s.meta.length>=1 },
  { id:"five_drawings", title:"Мини-галерея", desc:"Сохрани пять рисунков.", icon:"▤", category:"Портфолио", rarity:"Обычное", check:s=>s.meta.length>=5 },
  { id:"ten_draw", title:"Коллекционер", desc:"Сохрани десять рисунков.", icon:"▣", category:"Портфолио", rarity:"Необычное", check:s=>s.meta.length>=10 },
  { id:"twenty_drawings", title:"Архивариус", desc:"Сохрани двадцать рисунков.", icon:"▦", category:"Портфолио", rarity:"Редкое", check:s=>s.meta.length>=20 },
  { id:"thirty_drawings", title:"Большое портфолио", desc:"Сохрани тридцать рисунков.", icon:"▧", category:"Портфолио", rarity:"Эпическое", check:s=>s.meta.length>=30 },
  { id:"streak_3", title:"Три дня в деле", desc:"Занимайся три дня подряд.", icon:"◆", category:"Постоянство", rarity:"Обычное", check:s=>s.streak.count>=3 },
  { id:"streak_7", title:"Неделя практики", desc:"Занимайся семь дней подряд.", icon:"➤", category:"Постоянство", rarity:"Необычное", check:s=>s.streak.count>=7 },
  { id:"streak_14", title:"Две недели движения", desc:"Занимайся четырнадцать дней подряд.", icon:"✧", category:"Постоянство", rarity:"Редкое", check:s=>s.streak.count>=14 },
  { id:"streak_30", title:"Месяц художника", desc:"Занимайся тридцать дней подряд.", icon:"♛", category:"Постоянство", rarity:"Легендарное", check:s=>s.streak.count>=30 },
  { id:"xp_500", title:"Первые пятьсот", desc:"Набери 500 XP.", icon:"◈", category:"Путь", rarity:"Обычное", check:s=>s.xp>=500 },
  { id:"xp_1500", title:"Полторы тысячи", desc:"Набери 1500 XP.", icon:"❖", category:"Путь", rarity:"Необычное", check:s=>s.xp>=1500 },
  { id:"xp_3000", title:"Три тысячи", desc:"Набери 3000 XP.", icon:"✧", category:"Путь", rarity:"Редкое", check:s=>s.xp>=3000 },
  { id:"xp_6000", title:"Большой путь", desc:"Набери 6000 XP.", icon:"♜", category:"Путь", rarity:"Эпическое", check:s=>s.xp>=6000 },
  { id:"xp_10000", title:"Десять тысяч", desc:"Набери 10000 XP.", icon:"♛", category:"Путь", rarity:"Легендарное", check:s=>s.xp>=10000 },
  { id:"first_stage", title:"Первая ступень", desc:"Заверши все уроки первого раздела.", icon:"◈", category:"Мастерство", rarity:"Необычное", check:s=>["1-1","1-2","1-3","1-4"].every(id=>!!s.progress[id]) },
  { id:"second_stage", title:"Свет изучен", desc:"Заверши все уроки второго раздела.", icon:"☼", category:"Мастерство", rarity:"Редкое", check:s=>["2-1","2-2","2-3","2-4"].every(id=>!!s.progress[id]) },
  { id:"third_stage", title:"Материалы изучены", desc:"Заверши все уроки третьего раздела.", icon:"▨", category:"Мастерство", rarity:"Редкое", check:s=>["3-1","3-2","3-3","3-4"].every(id=>!!s.progress[id]) },
  { id:"fourth_stage", title:"Движение найдено", desc:"Заверши все уроки четвёртого раздела.", icon:"➶", category:"Мастерство", rarity:"Редкое", check:s=>["4-1","4-2","4-3","4-4"].every(id=>!!s.progress[id]) },
  { id:"fifth_stage", title:"Свой визуальный язык", desc:"Заверши все уроки пятого раздела.", icon:"✺", category:"Мастерство", rarity:"Эпическое", check:s=>["5-1","5-2","5-3","5-4"].every(id=>!!s.progress[id]) },
  { id:"balanced_path", title:"Не зациклился", desc:"Заверши хотя бы по одному уроку в каждом из пяти разделов.", icon:"⌘", category:"Мастерство", rarity:"Редкое", check:s=>[1,2,3,4,5].every(n=>Object.keys(s.progress).some(id=>id.startsWith(n+"-"))) },
  { id:"task_and_gallery", title:"От идеи к архиву", desc:"Выполни задание и добавь рисунок в галерею.", icon:"✧", category:"Творчество", rarity:"Необычное", check:s=>Object.values(s.tasks).includes("done")&&s.meta.length>=1 },
  { id:"course_and_portfolio", title:"Есть что показать", desc:"Заверши десять уроков и сохрани пять рисунков.", icon:"▣", category:"Творчество", rarity:"Редкое", check:s=>Object.keys(s.progress).length>=10&&s.meta.length>=5 },
  { id:"steady_creator", title:"Ровный темп", desc:"Заверши пять уроков, пять заданий и сохрани три рисунка.", icon:"❖", category:"Творчество", rarity:"Эпическое", check:s=>Object.keys(s.progress).length>=5&&Object.values(s.tasks).filter(v=>v==="done").length>=5&&s.meta.length>=3 }
];

const state = {
  progress: store.get('progress', {}),
  tasks: store.get('tasks', {}),
  streak: store.get('streak', {last:null, count:0}),
  xp: store.get('xp', 0),
  meta: store.get('meta', []),
  unlockedAch: store.get('achievements', []),
  xpLessonRewards: store.get('xpLessonRewards', Object.keys(store.get('progress', {}))),
  xpTaskRewards: store.get('xpTaskRewards', Object.keys(store.get('tasks', {})).filter(id => store.get('tasks', {})[id] === 'done')),
  theme: localStorage.getItem('artist_theme') || 'default'
};

function saveState() {
  store.set('progress', state.progress);
  store.set('tasks', state.tasks);
  store.set('streak', state.streak);
  store.set('xp', state.xp);
  store.set('meta', state.meta);
  store.set('achievements', state.unlockedAch);
  store.set('xpLessonRewards', state.xpLessonRewards);
  store.set('xpTaskRewards', state.xpTaskRewards);
}

function checkAchievements() {
  const newlyUnlocked = [];
  ACHIEVEMENTS.forEach(ach => {
    if (!state.unlockedAch.includes(ach.id) && ach.check(state)) {
      state.unlockedAch.push(ach.id);
      newlyUnlocked.push(ach.title);
    }
  });
  if (newlyUnlocked.length) {
    saveState();
    showToast(newlyUnlocked.length === 1
      ? `Награда получена: ${newlyUnlocked[0]}`
      : `Получено достижений: ${newlyUnlocked.length}`);
  }
}

function getRankInfo() {
  let current = RANKS[0];
  let next = RANKS[1];
  for (let i = 0; i < RANKS.length; i++) {
    if (state.xp >= RANKS[i].minXP) {
      current = RANKS[i];
      next = RANKS[i + 1] || null;
    }
  }
  let percent = 100;
  if (next) {
    const range = next.minXP - current.minXP;
    const currentProgress = state.xp - current.minXP;
    percent = Math.min(100, Math.round((currentProgress / range) * 100));
  }
  return { current, next, percent };
}

function isLessonDone(id) { return !!state.progress[id]; }
function isTaskDone(id) { return state.tasks[id] === 'done'; }

function calcLevel(){
  const done = Object.keys(state.progress).length;
  const total = window.APP_DATA ? window.APP_DATA.PROGRAM.reduce((s,l)=>s+l.lessons.length,0) : 20;
  return { done, total, percent: total ? Math.round(done/total*100) : 0 };
}

function addXP(amount, reason){
  state.xp += amount;
  saveState();
  updateStreak();
  checkAchievements();
  showToast(`+${amount} XP — ${reason}`);
}

function updateStreak(){
  const today = new Date().toDateString();
  const s = state.streak;
  if(s.last === today) return;
  const yesterday = new Date(Date.now() - 86400000).toDateString();
  if(s.last === yesterday) s.count++;
  else s.count = 1;
  s.last = today;
  saveState();
  checkAchievements();
}

function toggleLesson(id){
  if(state.progress[id]) {
    delete state.progress[id];
  } else {
    state.progress[id] = true;
    updateStreak();
    if(!state.xpLessonRewards.includes(id)) {
      state.xpLessonRewards.push(id);
      addXP(10, 'урок пройден');
    }
  }
  saveState();
  checkAchievements();
}

function toggleTask(id){
  if(state.tasks[id] === 'done'){
    delete state.tasks[id];
  } else {
    state.tasks[id] = 'done';
    updateStreak();
    if(!state.xpTaskRewards.includes(id)) {
      state.xpTaskRewards.push(id);
      addXP(5, 'задача выполнена');
    }
  }
  saveState();
  checkAchievements();
}

function addGalleryItem(item) {
  state.meta.push(item);
  saveState();
  checkAchievements();
  showToast('Рисунок добавлен в галерею');
}

function delGalleryItem(id) {
  state.meta = state.meta.filter(x => x.id !== id);
  saveState();
}

function showToast(msg){
  let t = document.getElementById('toast');
  if(!t){ t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; document.body.appendChild(t); }
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(t._to);
  t._to = setTimeout(()=>t.classList.remove('show'), 2500);
}

function formatDate(ts){ return new Date(ts).toLocaleDateString('ru-RU', {day:'2-digit', month:'short'}); }
const CAT_LABEL = {hand:'От руки', ibis:'Ibis', krita:'Krita'};

function initTheme(){
  if(window.APP_THEMES) window.APP_THEMES.applyTheme(state.theme);
}

async function boot(){
  // IndexedDB is needed only for gallery images. Its failure must not block
  // the rest of the application (lessons, tasks, progress and themes).
  try {
    await initDB();
  } catch (error) {
    db = null;
    console.warn('Artsforme: IndexedDB недоступна; продолжаем без хранилища изображений.', error);
  }
  initTheme();
  checkAchievements();
  if(typeof onReady === 'function') onReady();
}
window.APP = {
  state, boot, addXP, toggleLesson, toggleTask, calcLevel,
  isLessonDone, isTaskDone,
  dbPut, dbGet, dbDel, dbAll, store,
  showToast, formatDate, CAT_LABEL, saveState,
  addGalleryItem, delGalleryItem, getRankInfo, RANKS, ACHIEVEMENTS
};
