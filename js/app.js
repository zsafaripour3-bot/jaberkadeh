/* ===== ابزارهای کمکی ===== */
const $ = id => document.getElementById(id);
const fa = n => String(n).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d]);
const escapeHTML = s => String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ===== رندر اصلی ===== */
function render(){
  $('scoreTop').textContent = fa(state.score);
  $('scoreLabel').textContent = fa(state.score)+' امتیاز';
  $('progressBar').style.width = Math.min(100,state.score/50*100)+'%';
  $('progressNote').textContent = state.score>=50
    ? 'آفرین! تلاش‌هایت را در مسیر کشف ادامه بده.'
    : `تا نشان کاوشگر پرتلاش ${fa(50-state.score)} امتیاز دیگر مانده است.`;
  $('welcomeTitle').textContent = state.name ? `سلام ${state.name}!` : 'سلام دانشمند کوچک!';
  $('gradeHome').textContent = state.grade ? `پایه ${state.grade} ابتدایی` : 'پایه انتخاب نشده';
  $('profileSummary').textContent = state.name ? `${state.name} | پایه ${state.grade}` : 'نام مستعار و پایه‌ات را انتخاب کن.';
  $('studentName').value = state.name||'';
  $('grade').value = state.grade||'چهارم';

  const badges = [];
  if(state.done.includes('mission'))badges.push('🔬 نشان پرسشگر');
  if(state.done.includes('lab'))badges.push('🧪 نشان کاوشگر');
  if(state.done.includes('seed'))badges.push('🌱 دوست کوچک گیاهان');
  if(state.done.includes('magnet'))badges.push('🧲 کاوشگر آهن‌ربا');
  if(state.done.includes('water'))badges.push('💧 دوستدار آب');
  if(state.done.includes('mix'))badges.push('🔎 نشان کارآگاه مخلوط‌ها');
  if(state.done.includes('rainbow'))badges.push('🌈 نشان کاوشگر نور');
  if(state.done.includes('earth'))badges.push('🌍 کاوشگر زمین');
  if(state.done.includes('game'))badges.push('🧩 نشان حل معما');
  if(state.done.includes('read'))badges.push('📚 نشان کتاب‌خوان');
  if(state.reports.length)badges.push('📒 نشان ثبت‌کننده پژوهش');
  if(state.team)badges.push('🤝 نشان همکار گروهی');
  if(state.score>=50)badges.push('🌟 نشان پشتکار');

  $('badgeList').innerHTML = badges.length
    ? badges.map(x=>`<span class="badgeItem">${x}</span>`).join('')
    : '<span class="badgeItem">🌱 اولین نشان در انتظار توست.</span>';
  $('achievementMessage').textContent = `تا اینجا ${fa(state.reports.length)} گزارش پژوهشی ذخیره کرده‌ای. هر تلاش و پرسش ارزشمند است.`;
  $('reportList').innerHTML = state.reports.length
    ? state.reports.map(r=>`<div class="reportItem"><b>${escapeHTML(r.title||'گزارش بدون عنوان')}</b><div class="note">${escapeHTML(r.date||'')}</div><div class="toolbar noPrint"><button class="btn secondary small" onclick="editReport('${r.id}')">ویرایش</button><button class="btn light small" onclick="printReport('${r.id}')">چاپ / PDF</button><button class="btn danger small" onclick="deleteReport('${r.id}')">حذف</button></div></div>`).join('')
    : '<div class="empty">هنوز گزارشی ثبت نکرده‌ای.</div>';
  $('teamSaved').innerHTML = state.team
    ? `<b>برنامه گروه ذخیره‌شده:</b><br>${escapeHTML(state.team.project)}<br><span class="note">${escapeHTML(state.team.names.join('، '))}</span>`
    : '';
  $('fbSaved').innerHTML = state.feedbacks.length
    ? `<div class="story">آخرین بازخورد ذخیره‌شده:<br>${escapeHTML(state.feedbacks[state.feedbacks.length-1].notice)}</div>`
    : '';
}

/* ===== ناوبری ===== */
function openPanel(id){
  $('home').classList.add('hidden');
  $('homeHero').classList.add('hidden');
  document.querySelectorAll('.panel').forEach(p=>p.classList.remove('active'));
  $(id).classList.add('active');
  if(id==='mission')newMission();
  if(id==='lab')renderLab();
  if(id==='games')newGame();
  if(id==='ideas')showIdeas();
  if(id==='journal')render();
  if(id==='profile')render();
  if(id==='library')renderLibraryApp();
  window.scrollTo({top:0,behavior:'smooth'});
}

function goHome(){
  document.querySelectorAll('.panel').forEach(p=>p.classList.remove('active'));
  $('home').classList.remove('hidden');
  $('homeHero').classList.remove('hidden');
  render();
  window.scrollTo({top:0,behavior:'smooth'});
}

/* ===== پروفایل ===== */
function chooseGrade(btn,g){
  document.querySelectorAll('.gradeChoice').forEach(x=>x.classList.remove('selected'));
  btn.classList.add('selected');
  state.grade=g;
}

function saveFirstProfile(){
  const name=$('firstName').value.trim();
  if(!state.grade){alert('لطفاً پایه تحصیلی را انتخاب کن.');return;}
  state.name=name||'دانشمند کنجکاو';
  persist();
  goHome();
}

function saveProfile(){
  state.name=$('studentName').value.trim()||'دانشمند کنجکاو';
  state.grade=$('grade').value;
  persist();
  $('profileFeedback').textContent='کارت دانشمند کوچک ذخیره شد.';
}

/* ===== امتیازدهی ===== */
function awardOnce(id,points,feedbackId,message){
  const f=$(feedbackId);
  if(!state.done.includes(id)){
    state.done.push(id);
    state.score+=points;
    persist();
    f.textContent=message+` ${fa(points)} امتیاز گرفتی!`;
  }else{
    f.textContent='این فعالیت قبلاً در مسیر یادگیری‌ات ثبت شده است.';
  }
}

/* ===== مأموریت علمی ===== */
const missions=[
  {q:'کدام وسیله برای دیدن چیزهای بسیار ریز به ما کمک می‌کند؟',a:['تلسکوپ','میکروسکوپ','زمان‌سنج'],c:1,why:'میکروسکوپ برای مشاهده بسیاری از چیزهای بسیار ریز به کار می‌رود.'},
  {q:'کدام بخش گیاه معمولاً آب را از خاک جذب می‌کند؟',a:['ریشه','گلبرگ','میوه'],c:0,why:'ریشه آب و مواد معدنی را از خاک جذب می‌کند.'},
  {q:'کدام منبع انرژی در بسیاری از روزها نور زمین را فراهم می‌کند؟',a:['ماه','خورشید','ستاره قطبی'],c:1,why:'خورشید منبع اصلی نور و گرمای طبیعی زمین است.'},
  {q:'برای مقایسه دمای دو چیز از چه وسیله‌ای استفاده می‌کنیم؟',a:['خط‌کش','دماسنج','قطب‌نما'],c:1,why:'دماسنج برای اندازه‌گیری دما به کار می‌رود.'},
  {q:'کدام کار به کاهش زباله کمک می‌کند؟',a:['استفاده دوباره از وسایل مناسب','رهاکردن زباله در طبیعت','مصرف بی‌رویه'],c:0,why:'استفاده دوباره و بازیافت درست می‌تواند زباله را کمتر کند.'}
];
let missionIndex=0;

function newMission(){
  missionIndex=(missionIndex+1)%missions.length;
  const m=missions[missionIndex];
  $('missionQuestion').textContent=m.q;
  $('missionAnswers').innerHTML=m.a.map((a,i)=>`<button class="answer" onclick="answerMission(${i})">${escapeHTML(a)}</button>`).join('');
  $('missionFeedback').textContent='';
}

function answerMission(i){
  const m=missions[missionIndex];
  const buttons=$('missionAnswers').querySelectorAll('button');
  buttons.forEach(b=>b.disabled=true);
  buttons[i].classList.add(i===m.c?'correct':'wrong');
  $('missionFeedback').textContent=i===m.c
    ? m.why+' '+(state.done.includes('mission')?'':'۱۰ امتیاز گرفتی!')
    : 'پاسخ درست: '+m.a[m.c]+'؛ '+m.why;
  if(i===m.c&&!state.done.includes('mission')){
    state.done.push('mission');
    state.score+=10;
    persist();
  }
}

/* ===== آزمایشگاه ===== */
const labs=[
  {q:'کدام دو رنگ نقاشی معمولاً سبز می‌سازند؟',a:['قرمز و زرد','آبی و زرد','قرمز و آبی'],c:1,why:'در ترکیب رنگ‌های نقاشی، آبی و زرد معمولاً سبز می‌سازند.'},
  {q:'برای رشد بیشتر گیاه، کدام مورد معمولاً لازم است؟',a:['آب و نور مناسب','تاریکی همیشگی','نبود آب'],c:0,why:'بیشتر گیاهان برای رشد به آب، نور و شرایط مناسب نیاز دارند.'},
  {q:'کدام ماده در دمای معمول اتاق به شکل گاز است؟',a:['سنگ','هوا','چوب'],c:1,why:'هوا مخلوطی از گازهاست.'}
];
let labIndex=0;

function renderLab(){
  const l=labs[labIndex%labs.length];
  $('labQuestion').textContent=l.q;
  $('labAnswers').innerHTML=l.a.map((a,i)=>`<button class="answer" onclick="answerLab(${i})">${escapeHTML(a)}</button>`).join('');
  $('labFeedback').textContent='';
  $('labFact').textContent=l.why;
  renderGradeMission();
}

function answerLab(i){
  const l=labs[labIndex%labs.length];
  const bs=$('labAnswers').querySelectorAll('button');
  bs.forEach(b=>b.disabled=true);
  bs[i].classList.add(i===l.c?'correct':'wrong');
  $('labFeedback').textContent=i===l.c
    ? l.why+' '+(state.done.includes('lab')?'':'۱۰ امتیاز گرفتی!')
    : 'پاسخ درست: '+l.a[l.c]+'. '+l.why;
  if(i===l.c&&!state.done.includes('lab')){
    state.done.push('lab');
    state.score+=10;
    persist();
  }
}

/* ===== مأموریت‌های پایه‌ها ===== */
function renderGradeMission(){
  const g=state.grade;
  $('gradeOneMission').classList.toggle('hidden',g!=='اول');
  $('gradeTwoMission').classList.toggle('hidden',g!=='دوم');
  $('gradeThreeMission').classList.toggle('hidden',g!=='سوم');
  $('gradeFourMission').classList.toggle('hidden',g!=='چهارم');
  $('gradeFiveMission').classList.toggle('hidden',g!=='پنجم');
  $('gradeSixMission').classList.toggle('hidden',g!=='ششم');
  $('otherGradeMission').classList.toggle('hidden',g==='اول'||g==='دوم'||g==='سوم'||g==='چهارم'||g==='پنجم'||g==='ششم');
}

/* ===== سرزمین معماها ===== */
const games=[
  {q:'من در آسمان دیده می‌شوم، روزها نور و گرما می‌دهم و یک ستاره‌ام. من چه هستم؟',a:['ماه','خورشید','ابر'],c:1},
  {q:'کدام یک از این‌ها گیاه است؟',a:['قارچ','درخت','سنگ'],c:1},
  {q:'آب در چه حالتی یخ می‌زند؟',a:['گرم','سرد','بسیار گرم'],c:1}
];
let gameIndex=0;

function newGame(){
  gameIndex=(gameIndex+1)%games.length;
  const g=games[gameIndex];
  $('gameQuestion').textContent=g.q;
  $('gameAnswers').innerHTML=g.a.map((a,i)=>`<button class="answer" onclick="answerGame(${i})">${escapeHTML(a)}</button>`).join('');
  $('gameFeedback').textContent='';
}

function answerGame(i){
  const g=games[gameIndex];
  const bs=$('gameAnswers').querySelectorAll('button');
  bs.forEach(b=>b.disabled=true);
  bs[i].classList.add(i===g.c?'correct':'wrong');
  $('gameFeedback').textContent=i===g.c?'آفرین! پاسخ درست است.':'پاسخ درست: '+g.a[g.c];
  if(i===g.c&&!state.done.includes('game')){
    state.done.push('game');
    state.score+=5;
    persist();
  }
}

/* ===== کارگاه ایده‌پردازی ===== */
const ideaMap={
  nature:['چه شرایطی به جوانه‌زدن دانه کمک می‌کند؟','آیا شکل برگ گیاهان مختلف با هم تفاوت دارد؟','چگونه می‌توان از گیاهان محلی مراقبت کرد؟'],
  water:['آب باران چگونه تصفیه می‌شود؟','چرا برخی مواد در آب حل می‌شوند و برخی نه؟','راه‌های صرفه‌جویی آب در مدرسه چیست؟'],
  space:['چرا ماه شکل‌های مختلفی دارد؟','سیاره‌ها چگونه به دور خورشید می‌گردند؟','ستاره‌ها از چه ساخته شده‌اند؟'],
  materials:['کدام مواد رسانای بهتری برای گرما هستند؟','چرا برخی مواد شفاف و برخی کدرند؟','چگونه می‌توان از مواد بازیافتی وسیله ساخت؟'],
  energy:['چه عواملی بر سرعت حرکت اجسام اثر می‌گذارند؟','انرژی خورشیدی چگونه به برق تبدیل می‌شود؟','چرا برخی صداها بلندترند؟'],
  community:['چگونه می‌توان در مدرسه همکاری گروهی را بهتر کرد؟','چه مشاغلی در محله ما وجود دارند؟','چگونه از محیط زیست محله محافظت کنیم؟']
};

function showIdeas(){
  const key=$('interest').value;
  const list=ideaMap[key]||[];
  $('ideaList').innerHTML=list.map((x,i)=>`<div class="story">${fa(i+1)}. ${escapeHTML(x)}</div>`).join('');
}

function useIdea(){
  const idea=$('myIdea').value.trim();
  if(!idea){
    $('ideaFeedback').textContent='لطفاً ابتدا ایده یا سؤال خودت را بنویس.';
    return;
  }
  $('reportTitle').value='ایده پژوهشی من';
  $('reportQuestion').value=idea;
  openPanel('journal');
  $('reportFeedback').textContent='ایده به دفتر پژوهشگر فرستاده شد.';
  $('ideaFeedback').textContent='';
}

/* ===== دفتر پژوهشگر ===== */
function saveReport(){
  const title=$('reportTitle').value.trim();
  if(!title){
    $('reportFeedback').textContent='لطفاً عنوان فعالیت را وارد کن.';
    return;
  }
  const id=$('reportId').value;
  const report={
    id:id||'r_'+Date.now(),
    title,
    goal:$('reportGoal').value.trim(),
    question:$('reportQuestion').value.trim(),
    method:$('reportMethod').value.trim(),
    materials:$('reportMaterials').value.trim(),
    result:$('reportResult').value.trim(),
    date:new Date().toLocaleDateString('fa-IR')
  };
  if(id){
    const idx=state.reports.findIndex(r=>r.id===id);
    if(idx>-1)state.reports[idx]=report;
  }else{
    state.reports.push(report);
  }
  persist();
  clearReportForm();
  $('reportFeedback').textContent='گزارش ذخیره شد.';
}

function clearReportForm(){
  $('reportId').value='';
  $('reportTitle').value='';
  $('reportGoal').value='';
  $('reportQuestion').value='';
  $('reportMethod').value='';
  $('reportMaterials').value='';
  $('reportResult').value='';
  $('reportFeedback').textContent='';
}

function editReport(id){
  const r=state.reports.find(x=>x.id===id);
  if(!r)return;
  $('reportId').value=r.id;
  $('reportTitle').value=r.title;
  $('reportGoal').value=r.goal||'';
  $('reportQuestion').value=r.question||'';
  $('reportMethod').value=r.method||'';
  $('reportMaterials').value=r.materials||'';
  $('reportResult').value=r.result||'';
  openPanel('journal');
}

function deleteReport(id){
  if(!confirm('این گزارش حذف شود؟'))return;
  state.reports=state.reports.filter(r=>r.id!==id);
  persist();
}

function printReport(id){
  const r=state.reports.find(x=>x.id===id);
  if(!r)return;
  const w=window.open('','_blank');
  w.document.write(`<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><title>${escapeHTML(r.title)}</title><style>body{font-family:Tahoma;padding:24px;line-height:1.9}h1{color:#0B1F3A}h2{font-size:16px;margin-top:18px;color:#2563EB}p{font-size:13px;color:#333}</style></head><body>
    <h1>${escapeHTML(r.title)}</h1>
    <p><b>تاریخ:</b> ${escapeHTML(r.date||'')}</p>
    <h2>هدف فعالیت</h2><p>${escapeHTML(r.goal||'—')}</p>
    <h2>پرسش پژوهش</h2><p>${escapeHTML(r.question||'—')}</p>
    <h2>شرح فعالیت و مراحل</h2><p>${escapeHTML(r.method||'—')}</p>
    <h2>مواد و منابع</h2><p>${escapeHTML(r.materials||'—')}</p>
    <h2>نتیجه و یادگیری</h2><p>${escapeHTML(r.result||'—')}</p>
    <hr><p style="font-size:11px;color:#888">جابرکده | آکادمی اندیشا</p>
  </body></html>`);
  w.document.close();
  w.print();
}

/* ===== یاران پژوهش ===== */
function saveTeam(){
  const project=$('teamProject').value.trim();
  const names=$('teamNames').value.split('\n').map(x=>x.trim()).filter(Boolean);
  if(!project||names.length<3){
    $('teamFeedback').textContent='لطفاً عنوان پروژه و حداقل ۳ نام مستعار وارد کن.';
    return;
  }
  state.team={project,names,date:new Date().toLocaleDateString('fa-IR')};
  persist();
  $('teamFeedback').textContent='برنامه گروه ذخیره شد.';
}

/* ===== بازخورد مهربانانه ===== */
function saveFeedback(){
  const notice=$('fbNotice').value.trim();
  if(!notice){
    $('fbFeedback').textContent='لطفاً حداقل یک جمله درباره آنچه توجهت را جلب کرد بنویس.';
    return;
  }
  state.feedbacks.push({
    notice,
    learn:$('fbLearn').value.trim(),
    improve:$('fbImprove').value.trim(),
    praise:$('fbPraise').value.trim(),
    date:new Date().toLocaleDateString('fa-IR')
  });
  persist();
  $('fbNotice').value='';
  $('fbLearn').value='';
  $('fbImprove').value='';
  $('fbPraise').value='';
  $('fbFeedback').textContent='بازخورد ذخیره شد.';
}

/* ===== مأموریت پایه اول ===== */
let seedStageIndex=0;
function showNextSeedStage(){
  const stages=document.querySelectorAll('#seedStages .seedStage');
  if(seedStageIndex<stages.length-1){
    seedStageIndex++;
    stages[seedStageIndex].classList.remove('hidden');
    if(seedStageIndex===stages.length-1){
      $('seedObservation').value='مراحل رشد دانه به ترتیب مشاهده شد.';
      $('seedObservationFeedback').textContent='همه مراحل را دیدی! حالا به پرسش‌ها پاسخ بده.';
    }
  }else{
    $('seedObservationFeedback').textContent='همه مراحل نمایش داده شده‌اند.';
  }
}

function answerSeedWater(i){
  const correct=i===0;
  const bs=document.querySelectorAll('#seedWaterAnswers .answer');
  bs.forEach(b=>b.disabled=true);
  bs[i].classList.add(correct?'correct':'wrong');
  $('seedWaterFeedback').textContent=correct
    ? 'درست است! بدون آب رشد دانه با مشکل روبه‌رو می‌شود.'
    : 'پاسخ درست: رشد آن با مشکل روبه‌رو می‌شود.';
  if(correct&&!state.done.includes('seed')){
    state.done.push('seed');
    state.score+=10;
    persist();
  }
}

function saveSeedMission(){
  const c=$('seedConclusion').value.trim();
  if(!c){$('seedObservationFeedback').textContent='لطفاً جمله نتیجه‌گیری را کامل کن.';return;}
  $('reportTitle').value='سفر یک دانه (پایه اول)';
  $('reportQuestion').value='یک دانه برای رشد به چه چیزهایی نیاز دارد؟';
  $('reportMethod').value='مشاهده مراحل رشد دانه در شبیه‌سازی.';
  $('reportResult').value=c;
  openPanel('journal');
}

function resetSeedMission(){
  seedStageIndex=0;
  document.querySelectorAll('#seedStages .seedStage').forEach((s,i)=>{if(i>0)s.classList.add('hidden');});
  $('seedObservation').value='';
  $('seedObservationFeedback').textContent='';
  document.querySelectorAll('#seedWaterAnswers .answer').forEach(b=>{b.disabled=false;b.classList.remove('correct','wrong');});
  $('seedWaterFeedback').textContent='';
  $('seedConclusion').value='';
}

/* ===== مأموریت پایه دوم ===== */
let magnetPrediction=[];
function toggleMagnetPrediction(btn){
  btn.classList.toggle('selected');
  const v=btn.dataset.value;
  if(magnetPrediction.includes(v))magnetPrediction=magnetPrediction.filter(x=>x!==v);
  else magnetPrediction.push(v);
}

function observeMagnetItem(btn){
  const attracted=btn.dataset.attracted==='true';
  btn.classList.add(attracted?'attracted':'notAttracted');
  btn.disabled=true;
  $('magnetObservationFeedback').textContent=attracted
    ? 'این وسیله به آهن‌ربا جذب شد.'
    : 'این وسیله به آهن‌ربا جذب نشد.';
}

function answerMagnetQuestion(i){
  const correct=i===0;
  const bs=document.querySelectorAll('#magnetQuestionAnswers .answer');
  bs.forEach(b=>b.disabled=true);
  bs[i].classList.add(correct?'correct':'wrong');
  $('magnetQuestionFeedback').textContent=correct
    ? 'درست است! گیره کاغذ آهنی جذب آهن‌ربا می‌شود.'
    : 'پاسخ درست: گیره کاغذ آهنی.';
  if(correct&&!state.done.includes('magnet')){
    state.done.push('magnet');
    state.score+=10;
    persist();
  }
}

function saveMagnetMission(){
  const c=$('magnetConclusion').value.trim();
  if(!c){$('magnetObservationFeedback').textContent='لطفاً جمله نتیجه‌گیری را کامل کن.';return;}
  $('reportTitle').value='راز آهن‌ربا (پایه دوم)';
  $('reportQuestion').value='آهن‌ربا چه چیزهایی را جذب می‌کند؟';
  $('reportMethod').value='مشاهده رفتار آهن‌ربا با وسایل مختلف.';
  $('reportResult').value=c;
  openPanel('journal');
}

function resetMagnetMission(){
  magnetPrediction=[];
  document.querySelectorAll('#magnetPredictionChoices .observationChoice').forEach(b=>b.classList.remove('selected'));
  $('magnetPredictionFeedback').textContent='';
  $('magnetReason').value='';
  document.querySelectorAll('#magnetObservationItems .magnetItem').forEach(b=>{
    b.classList.remove('attracted','notAttracted');
    b.disabled=false;
  });
  $('magnetObservationFeedback').textContent='';
  document.querySelectorAll('#magnetQuestionAnswers .answer').forEach(b=>{
    b.disabled=false;b.classList.remove('correct','wrong');
  });
  $('magnetQuestionFeedback').textContent='';
  $('magnetConclusion').value='';
}

/* ===== مأموریت پایه سوم ===== */
let waterStageIndex=0;
function showNextWaterStage(){
  const stages=document.querySelectorAll('#waterStages .waterStage');
  if(waterStageIndex<stages.length-1){
    waterStageIndex++;
    stages[waterStageIndex].classList.remove('hidden');
    if(waterStageIndex===stages.length-1){
      $('waterObservation').value='مراحل چرخه آب مشاهده شد.';
      $('waterObservationFeedback').textContent='همه مراحل را دیدی!';
    }
  }else{
    $('waterObservationFeedback').textContent='همه مراحل نمایش داده شده‌اند.';
  }
}

function answerWaterQuestion(i){
  const correct=i===0;
  const bs=document.querySelectorAll('#waterQuestionAnswers .answer');
  bs.forEach(b=>b.disabled=true);
  bs[i].classList.add(correct?'correct':'wrong');
  $('waterQuestionFeedback').textContent=correct
    ? 'درست است! بخار آب سرد می‌شود و ابر تشکیل می‌شود.'
    : 'پاسخ درست: قطره‌های کوچک آب و ابر تشکیل می‌شوند.';
  if(correct&&!state.done.includes('water')){
    state.done.push('water');
    state.score+=10;
    persist();
  }
}

let waterOrder=[];
function pickWaterOrder(btn){
  if(btn.disabled)return;
  const stage=btn.dataset.stage;
  waterOrder.push(stage);
  btn.disabled=true;
  btn.classList.add('selected');
  renderWaterOrder();
}

function renderWaterOrder(){
  const slots=document.querySelectorAll('#waterOrderSelected .orderSlot');
  slots.forEach((s,i)=>{
    s.textContent=waterOrder[i]?`${fa(i+1)}. ${waterOrder[i]}`:`${fa(i+1)}. —`;
    s.classList.toggle('placeholder',!waterOrder[i]);
  });
}

function checkWaterOrder(){
  const correct=['تبخیر','تشکیل ابر','بارش'];
  const ok=waterOrder.length===3&&correct.every((x,i)=>x===waterOrder[i]);
  $('waterOrderFeedback').textContent=ok
    ? 'آفرین! ترتیب مراحل درست است.'
    : 'ترتیب درست: تبخیر ← تشکیل ابر ← بارش';
  if(ok&&!state.done.includes('water')){
    state.done.push('water');
    state.score+=10;
    persist();
  }
}

function resetWaterOrder(){
  waterOrder=[];
  document.querySelectorAll('#waterOrderPool .orderChip').forEach(b=>{
    b.disabled=false;b.classList.remove('selected');
  });
  renderWaterOrder();
  $('waterOrderFeedback').textContent='';
}

function saveWaterMission(){
  const c=$('waterConclusion').value.trim();
  if(!c){$('waterObservationFeedback').textContent='لطفاً جمله نتیجه‌گیری را کامل کن.';return;}
  $('reportTitle').value='سفر شگفت‌انگیز آب (پایه سوم)';
  $('reportQuestion').value='چرخه آب در طبیعت چگونه است؟';
  $('reportMethod').value='مشاهده مراحل چرخه آب در شبیه‌سازی.';
  $('reportResult').value=c;
  openPanel('journal');
}

function resetWaterMission(){
  waterStageIndex=0;
  document.querySelectorAll('#waterStages .waterStage').forEach((s,i)=>{if(i>0)s.classList.add('hidden');});
  $('waterObservation').value='';
  $('waterObservationFeedback').textContent='';
  document.querySelectorAll('#waterQuestionAnswers .answer').forEach(b=>{b.disabled=false;b.classList.remove('correct','wrong');});
  $('waterQuestionFeedback').textContent='';
  resetWaterOrder();
  $('waterConclusion').value='';
}

/* ===== مأموریت پایه چهارم ===== */
function chooseMixObservation(btn){
  document.querySelectorAll('#mixObservationChoices .observationChoice').forEach(b=>b.classList.remove('selected'));
  btn.classList.add('selected');
  $('mixObservation').value=btn.dataset.value;
  $('mixFeedback').textContent='مشاهده ثبت شد.';
}

function saveMixMission(){
  const c=$('mixConclusion').value.trim();
  if(!c){$('mixFeedback').textContent='لطفاً نتیجه‌گیری را بنویس.';return;}
  $('reportTitle').value='کارآگاه مخلوط‌ها (پایه چهارم)';
  $('reportQuestion').value='شن در آب حل می‌شود یا نه؟';
  $('reportMethod').value='مشاهده مخلوط شن و آب.';
  $('reportResult').value=c;
  openPanel('journal');
}

function resetMixMission(){
  $('mixHypothesis').value='';
  $('mixReason').value='';
  document.querySelectorAll('#mixObservationChoices .observationChoice').forEach(b=>b.classList.remove('selected'));
  $('mixObservation').value='';
  $('mixFeedback').textContent='';
  $('mixConclusion').value='';
}

/* ===== مأموریت پایه پنجم ===== */
function chooseRainbowObservation(btn){
  document.querySelectorAll('#rainbowObservationChoices .observationChoice').forEach(b=>b.classList.remove('selected'));
  btn.classList.add('selected');
  $('rainbowObservation').value=btn.dataset.value;
  $('rainbowFeedback').textContent='مشاهده ثبت شد.';
}

function saveRainbowMission(){
  const c=$('rainbowConclusion').value.trim();
  if(!c){$('rainbowFeedback').textContent='لطفاً نتیجه‌گیری را بنویس.';return;}
  $('reportTitle').value='راز رنگین‌کمان (پایه پنجم)';
  $('reportQuestion').value='نور سفید از چه رنگ‌هایی ساخته شده است؟';
  $('reportMethod').value='مشاهده تجزیه نور توسط منشور.';
  $('reportResult').value=c;
  openPanel('journal');
}

function resetRainbowMission(){
  $('rainbowHypothesis').value='';
  $('rainbowReason').value='';
  document.querySelectorAll('#rainbowObservationChoices .observationChoice').forEach(b=>b.classList.remove('selected'));
  $('rainbowObservation').value='';
  $('rainbowFeedback').textContent='';
  $('rainbowConclusion').value='';
}

/* ===== مأموریت پایه ششم ===== */
function toggleEarthCustomPrediction(){
  const sel=$('earthHypothesis');
  $('earthCustomPredictionWrap').classList.toggle('hidden',sel.value!=='__custom__');
}

function chooseEarthObservation(btn){
  document.querySelectorAll('#earthObservationChoices .observationChoice').forEach(b=>b.classList.remove('selected'));
  btn.classList.add('selected');
  $('earthObservation').value=btn.dataset.value;
  $('earthObservationFeedback').textContent='مشاهده ثبت شد.';
}

function answerEarthDiscovery(i){
  const correct=i===0;
  const bs=document.querySelectorAll('#earthDiscoveryAnswers .answer');
  bs.forEach(b=>b.disabled=true);
  bs[i].classList.add(correct?'correct':'wrong');
  $('earthDiscoveryFeedback').textContent=correct
    ? 'درست است! حرکت ورقه‌ها می‌تواند باعث زمین‌لرزه و آتشفشان شود.'
    : 'پاسخ درست: زمین‌لرزه و آتشفشان.';
  if(correct&&!state.done.includes('earth')){
    state.done.push('earth');
    state.score+=10;
    persist();
  }
}

function saveEarthMission(){
  const c=$('earthConclusion').value.trim();
  if(!c){$('earthObservationFeedback').textContent='لطفاً نتیجه‌گیری را بنویس.';return;}
  $('reportTitle').value='رازهای زمین پویا (پایه ششم)';
  $('reportQuestion').value='چرا سطح زمین در طول زمان تغییر می‌کند؟';
  $('reportMethod').value='مشاهده حرکت ورقه‌های سنگ‌کره.';
  $('reportResult').value=c;
  openPanel('journal');
}

function resetEarthMission(){
  $('earthHypothesis').value='';
  $('earthCustomPredictionWrap').classList.add('hidden');
  $('earthCustomPrediction').value='';
  $('earthReason').value='';
  document.querySelectorAll('#earthObservationChoices .observationChoice').forEach(b=>b.classList.remove('selected'));
  $('earthObservation').value='';
  $('earthObservationFeedback').textContent='';
  document.querySelectorAll('#earthDiscoveryAnswers .answer').forEach(b=>{b.disabled=false;b.classList.remove('correct','wrong');});
  $('earthDiscoveryFeedback').textContent='';
  $('earthConclusion').value='';
}

/* ===== مقداردهی اولیه ===== */
document.addEventListener('DOMContentLoaded',()=>{
  render();
  if(!state.grade)openPanel('welcome');
});

/* ===== اتصال توابع به window ===== */
Object.assign(window,{
  render,openPanel,goHome,chooseGrade,saveFirstProfile,saveProfile,
  newMission,answerMission,renderLab,answerLab,renderGradeMission,
  newGame,answerGame,showIdeas,useIdea,
  saveReport,clearReportForm,editReport,deleteReport,printReport,
  saveTeam,saveFeedback,
  showNextSeedStage,answerSeedWater,saveSeedMission,resetSeedMission,
  toggleMagnetPrediction,observeMagnetItem,answerMagnetQuestion,saveMagnetMission,resetMagnetMission,
  showNextWaterStage,answerWaterQuestion,pickWaterOrder,checkWaterOrder,resetWaterOrder,saveWaterMission,resetWaterMission,
  chooseMixObservation,saveMixMission,resetMixMission,
  chooseRainbowObservation,saveRainbowMission,resetRainbowMission,
  toggleEarthCustomPrediction,chooseEarthObservation,answerEarthDiscovery,saveEarthMission,resetEarthMission,
  $,fa,escapeHTML
});
