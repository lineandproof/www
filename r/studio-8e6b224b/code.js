(()=>{
const F=window.FILES;let fi=0,pos=0,auto=false,speed=28,started=false,timer=null;
const $=id=>document.getElementById(id);
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const RX={
 html:/(<!--.*?(?:-->|$))|(<\/?[a-zA-Z0-9-]+)|(\s[a-zA-Z-:@]+)(?==)|("[^"]*"?)|(\/?>)/g,
 css:/(\/\*.*?(?:\*\/|$))|("[^"]*"|'[^']*')|(#[0-9a-fA-F]{3,8}\b|-?\b\d+(?:\.\d+)?(?:px|rem|em|%|s|ms|vh|vw|deg|fr)?\b)|(^\s*[a-z-]+(?=\s*:))|(@[a-z-]+)/g,
 js:/(\/\/.*$|\/\*.*?(?:\*\/|$))|('[^']*'?|`[^`]*`?|"[^"]*"?)|\b(const|let|var|function|return|if|else|for|of|in|new|async|await|try|catch|true|false|null)\b|(\.[a-zA-Z_]+(?=\())|(\b\d+(?:\.\d+)?\b)/g};
const CL={html:['c','t','a','s','t'],css:['c','s','n','p','k'],js:['c','s','k','f','n']};
function hl(line,lang){const rx=RX[lang],cl=CL[lang];rx.lastIndex=0;let o='',i=0,m;
  while((m=rx.exec(line))){if(m[0]===''){rx.lastIndex++;continue;}o+=esc(line.slice(i,m.index));
    let g=1;while(m[g]===undefined)g++;o+='<span class="'+cl[g-1]+'">'+esc(m[0])+'</span>';i=m.index+m[0].length;}
  return o+esc(line.slice(i));}
function tabs(){$('tabs').innerHTML=F.map((f,i)=>`<div class="tab ${f.lang}${i===fi?' on':''}"><i></i>${f.name}</div>`).join('');
  $('crumbs').textContent='site › '+F[fi].name;document.title=F[fi].name;$('lang').textContent=F[fi].lang.toUpperCase();}
function render(){
  const f=F[fi],txt=f.text.slice(0,pos),lines=txt.split('\n');
  const rows=Math.floor($('src').clientHeight/(parseFloat(getComputedStyle($('src')).lineHeight)))-2;
  const start=Math.max(0,lines.length-rows);
  let out='';for(let i=start;i<lines.length;i++){const last=i===lines.length-1;out+='<div class="ln'+(last?' cl':'')+'">'+hl(lines[i],f.lang)+(last?'<span class="caret"></span>':'')+'</div>';}
  $('src').innerHTML=out;
  let g='';for(let i=start;i<lines.length;i++)g+=(i===lines.length-1?'<span class="cur">'+(i+1)+'</span>':(i+1))+'\n';
  $('gut').innerHTML=g;$('pos').textContent=`Ln ${lines.length}, Col ${lines[lines.length-1].length+1}`;
}
function step(n){const f=F[fi];
  if(pos>=f.text.length){fi=(fi+1)%F.length;pos=0;tabs();}
  const t=F[fi].text;pos=Math.min(t.length,pos+n);
  while(pos<t.length&&t[pos]===' '&&t[pos-1]==='\n')pos++; // skip indent like autocomplete
  render();}
function tick(){if(!auto)return;const t=F[fi].text,ch=t[pos]||'';
  step(1);let d=1000/speed*(0.5+Math.random());if(ch==='\n')d+=180+Math.random()*350;if(ch===';'||ch==='{')d+=90;
  timer=setTimeout(tick,d);}
function setAuto(v){auto=v;$('mode').textContent=auto?'● AUTO':'● LIVE';clearTimeout(timer);if(auto)tick();}
addEventListener('keydown',e=>{
  if(['F11','F5','F12'].includes(e.key)||e.ctrlKey||e.altKey||e.metaKey)return;
  e.preventDefault();
  if(!started){started=true;$('start').classList.add('gone');tabs();render();if(e.key==='`')setAuto(true);return;}
  if(e.key==='`')return setAuto(!auto);
  if(auto){if(e.key===']')speed=Math.min(80,speed+6);if(e.key==='[')speed=Math.max(6,speed-6);return;}
  step(e.key==='Enter'?8:2+Math.floor(Math.random()*3));
});
tabs();render();addEventListener('resize',render);
})();
