(function(){var t='light';try{t=new URLSearchParams(location.search).get('theme')||localStorage.getItem('yap-theme')||'light'}catch(e){}
document.documentElement.dataset.theme=t==='dark'?'dark':'light';
var lang='en';try{lang=new URLSearchParams(location.search).get('lang')||((JSON.parse(localStorage.getItem('yap-prefs')||'{}').language)==='id'?'id':'en')}catch(e){}
function setLang(l){lang=l;document.documentElement.lang=l;document.querySelectorAll('[data-lang]').forEach(function(el){el.hidden=el.dataset.lang!==l});}
document.getElementById('langToggle').addEventListener('click',function(){setLang(lang==='en'?'id':'en')});
setLang(lang);})();
