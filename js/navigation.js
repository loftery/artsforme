(() => {
  const links = [
    {href:'index.html',label:'Главная',icon:'home'},
    {href:'learn.html',label:'Обучение',icon:'book'},
    {href:'tasks.html',label:'Практика',icon:'task'},
    {href:'ideas.html',label:'Мастерская',icon:'bulb'},
    {href:'gallery.html',label:'Портфолио',icon:'image'},
    {href:'progress.html',label:'Прогресс',icon:'task'}
  ];
  const tools = [
    {href:'styles.html',label:'Стили',icon:'palette'},
    {href:'customize.html',label:'Оформление',icon:'palette'},
    {href:'settings.html',label:'Профиль',icon:'settings'}
  ];
  const mobileLinks = [
    {href:'index.html',label:'Главная',icon:'home'},
    {href:'learn.html',label:'Уроки',icon:'book'},
    {href:'tasks.html',label:'Практика',icon:'task'},
    {href:'ideas.html',label:'Идеи',icon:'bulb'},
    {href:'gallery.html',label:'Работы',icon:'image'},
    {href:'settings.html',label:'Профиль',icon:'settings'}
  ];
  const current = location.pathname.split('/').pop() || 'index.html';
  const item = x => '<a href="'+x.href+'" class="'+(current===x.href?'active':'')+'" '+(current===x.href?'aria-current="page"':'')+'><span class="icon icon-'+x.icon+'" aria-hidden="true"></span><span>'+x.label+'</span></a>';
  const mount = document.getElementById('appNavigation');
  if (!mount) return;
  mount.innerHTML =
    '<nav class="sidebar app-sidebar" aria-label="Основная навигация"><div class="nav-caption">РАБОЧЕЕ ПРОСТРАНСТВО</div>'+links.map(item).join('')+
    '<div class="nav-divider"></div><div class="nav-caption">НАСТРОЙКИ</div>'+tools.map(item).join('')+'</nav>'+
    '<nav class="bottom-nav app-bottom-nav" aria-label="Быстрая навигация">'+mobileLinks.map(item).join('')+'</nav>'+\n    '<a class="mobile-profile-shortcut" href="settings.html" aria-label="Открыть профиль"><span class="icon icon-settings" aria-hidden="true"></span><span>Профиль</span></a>';
})();