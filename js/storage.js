const KEY='andisha_jaberkade_v2';
const defaults={score:0,done:[],name:'',grade:'',reports:[],team:null,feedbacks:[]};
let state={...defaults};

try{
  const saved=JSON.parse(localStorage.getItem(KEY)||'null');
  if(saved&&typeof saved==='object')state={...defaults,...saved};
}catch(e){}

function persist(){
  try{
    localStorage.setItem(KEY,JSON.stringify(state));
  }catch(e){
    alert('فضای ذخیره‌سازی مرورگر کافی نیست. لطفاً از گزارش‌ها نسخه چاپی بگیر.');
  }
  if(typeof render==='function')render();
}

function exportData(){
  const blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'});
  const a=document.createElement('a');
  a.href=URL.createObjectURL(blob);
  a.download='jaberkade-backup.json';
  a.click();
}

function resetProgress(){
  if(!confirm('آیا مطمئنی می‌خواهی همه پیشرفت این دستگاه پاک شود؟'))return;
  state={...defaults};
  localStorage.removeItem(KEY);
  if(typeof render==='function')render();
}

window.KEY=KEY;
window.defaults=defaults;
window.state=state;
window.persist=persist;
window.exportData=exportData;
window.resetProgress=resetProgress;
