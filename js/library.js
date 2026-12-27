let libState = {
  grade: null,
  subject: null,
  chapter: null,
  search: '',
  filterSubject: '',
  filterChapter: ''
};

function renderLibraryApp(){
  const host = document.getElementById('libraryApp');
  if(!host) return;
  if(!libState.grade){
    renderLibraryGrades(host);
    return;
  }
  if(!libState.subject){
    renderLibrarySubjects(host);
    return;
  }
  if(!libState.chapter){
    renderLibraryChapters(host);
    return;
  }
  renderLibraryTopics(host);
}

function renderLibraryGrades(host){
  const grades = ['اول','دوم','سوم','چهارم','پنجم','ششم'];
  let html = `<div class="libBreadcrumb">انتخاب پایه</div>`;
  html += `<div class="grid">`;
  grades.forEach(g => {
    const info = window.LIB_DATA && window.LIB_DATA[g];
    const available = info && info.available;
    html += `<button class="tile ${available?'green':''}" onclick="${available?`libPickGrade('${g}')`:`libNotAvailable('${g}')`}" ${available?'':'disabled'}>
      <span class="emoji">${available?'📖':'🔒'}</span>
      <b>${info?info.name:'پایه '+g}</b>
      <small>${available?'موضوعات پژوهشی فعال':'به‌زودی'}</small>
    </button>`;
  });
  html += `</div>`;
  html += `<div class="safe">محتوای پایه دوم فعال است. پایه‌های دیگر به‌زودی اضافه می‌شوند.</div>`;
  host.innerHTML = html;
}

function libPickGrade(g){
  libState = {grade:g, subject:null, chapter:null, search:'', filterSubject:'', filterChapter:''};
  renderLibraryApp();
}

function libNotAvailable(g){
  alert('محتوای این پایه به‌زودی اضافه می‌شود.');
}

function renderLibrarySubjects(host){
  const info = window.LIB_DATA && window.LIB_DATA[libState.grade];
  if(!info || !info.available){
    host.innerHTML = `<div class="empty">محتوای این پایه به‌زودی اضافه می‌شود.</div>
      <div class="toolbar"><button class="btn secondary small" onclick="libBackToGrades()">بازگشت به انتخاب پایه</button></div>`;
    return;
  }
  let html = `<div class="libBreadcrumb"><a href="#" onclick="libBackToGrades();return false;">پایه‌ها</a> / انتخاب درس</div>`;
  html += `<div class="grid">`;
  info.subjects.forEach(s => {
    html += `<button class="tile blue" onclick="libPickSubject('${s.id}')">
      <span class="emoji">${s.id==='science'?'🔬':'📝'}</span>
      <b>${escapeHTML(s.name)}</b>
      <small>${s.chapters.length} فصل / درس</small>
    </button>`;
  });
  html += `</div>`;
  html += `<div class="toolbar"><button class="btn secondary small" onclick="libBackToGrades()">بازگشت به انتخاب پایه</button></div>`;
  host.innerHTML = html;
}

function libPickSubject(sid){
  libState.subject = sid;
  libState.chapter = null;
  libState.filterChapter = '';
  libState.search = '';
  renderLibraryApp();
}

function renderLibraryChapters(host){
  const info = window.LIB_DATA && window.LIB_DATA[libState.grade];
  const subject = info && info.subjects.find(s=>s.id===libState.subject);
  if(!subject){
    host.innerHTML = `<div class="empty">درس یافت نشد.</div>`;
    return;
  }
  let html = `<div class="libBreadcrumb"><a href="#" onclick="libBackToGrades();return false;">پایه‌ها</a> / <a href="#" onclick="libBackToSubjects();return false;">${escapeHTML(subject.name)}</a> / انتخاب فصل</div>`;
  html += `<div class="libFilters">
    <input class="input" placeholder="جست‌وجوی فصل..." oninput="libSearchChapters(this.value)" value="${escapeHTML(libState.search)}">
  </div>`;
  const q = libState.search.trim().toLowerCase();
  const chapters = subject.chapters.filter(ch => !q || ch.title.toLowerCase().includes(q));
  html += `<div class="libCount">${fa(chapters.length)} فصل / درس</div>`;
  chapters.forEach(ch => {
    html += `<div class="libCard">
      <h4>${escapeHTML(ch.title)}</h4>
      ${ch.page?`<div class="meta">صفحه: ${fa(ch.page)}</div>`:''}
      <div class="actions">
        <button class="btn small" onclick="libPickChapter('${ch.id}')">مشاهده موضوعات (${fa(ch.topics.length)})</button>
      </div>
    </div>`;
  });
  html += `<div class="toolbar"><button class="btn secondary small" onclick="libBackToSubjects()">بازگشت به دروس</button></div>`;
  host.innerHTML = html;
}

function libSearchChapters(q){ libState.search = q; renderLibraryApp(); }
function libBackToSubjects(){ libState.subject=null; libState.chapter=null; renderLibraryApp(); }
function libBackToGrades(){ libState.grade=null; libState.subject=null; libState.chapter=null; renderLibraryApp(); }

function libPickChapter(cid){
  libState.chapter = cid;
  renderLibraryApp();
}

function renderLibraryTopics(host){
  const info = window.LIB_DATA && window.LIB_DATA[libState.grade];
  const subject = info && info.subjects.find(s=>s.id===libState.subject);
  const chapter = subject && subject.chapters.find(c=>c.id===libState.chapter);
  if(!chapter){
    host.innerHTML = `<div class="empty">فصل یافت نشد.</div>`;
    return;
  }
  let html = `<div class="libBreadcrumb"><a href="#" onclick="libBackToGrades();return false;">پایه‌ها</a> / <a href="#" onclick="libBackToSubjects();return false;">${escapeHTML(subject.name)}</a> / <a href="#" onclick="libBackToChapters();return false;">${escapeHTML(chapter.title)}</a></div>`;
  html += `<h3>${escapeHTML(chapter.title)}</h3>`;
  html += `<div class="libFilters">
    <input class="input" placeholder="جست‌وجوی موضوع..." oninput="libSearchTopics(this.value)" value="${escapeHTML(libState.search)}">
    <select class="select" onchange="libFilterSubjectChange(this.value)">
      <option value="">همه درس‌ها</option>
      ${info.subjects.map(s=>`<option value="${s.id}" ${libState.filterSubject===s.id?'selected':''}>${escapeHTML(s.name)}</option>`).join('')}
    </select>
  </div>`;
  let topics = chapter.topics;
  const q = libState.search.trim().toLowerCase();
  if(q) topics = topics.filter(t => t.title.toLowerCase().includes(q) || (t.desc&&t.desc.toLowerCase().includes(q)));
  html += `<div class="libCount">${fa(topics.length)} موضوع پژوهشی</div>`;
  if(topics.length===0){
    html += `<div class="empty">موضوعی با این جست‌وجو یافت نشد.</div>`;
  }
  topics.forEach((t, idx) => {
    const topicId = `lib_${libState.grade}_${libState.subject}_${libState.chapter}_${idx}`;
    html += `<div class="libTopic" id="${topicId}">
      <h5>${escapeHTML(t.title)}</h5>
      <div class="short">${escapeHTML(t.desc)}</div>
      <div class="tagRow">${(t.concepts||[]).map(c=>`<span class="miniTag">${escapeHTML(c)}</span>`).join('')}</div>
      <div class="activity"><b>پیشنهاد فعالیت:</b> ${escapeHTML(t.activity)}</div>
      <div class="format">قالب پیشنهادی: ${escapeHTML(t.format||'—')}</div>
      <div class="actions">
        <button class="btn small" onclick="libAddToJournal('${topicId}')">افزودن به دفتر پژوهشگر</button>
      </div>
    </div>`;
  });
  html += `<div class="toolbar"><button class="btn secondary small" onclick="libBackToChapters()">بازگشت به فصل‌ها</button></div>`;
  host.innerHTML = html;
}

function libSearchTopics(q){ libState.search = q; renderLibraryApp(); }
function libFilterSubjectChange(v){ libState.filterSubject = v; renderLibraryApp(); }
function libBackToChapters(){ libState.chapter=null; renderLibraryApp(); }

function libAddToJournal(topicId){
  const el = document.getElementById(topicId);
  if(!el)return;
  const title = el.querySelector('h5')?.textContent || '';
  const desc = el.querySelector('.short')?.textContent || '';
  const activity = el.querySelector('.activity')?.textContent || '';
  document.getElementById('reportTitle').value = title;
  document.getElementById('reportQuestion').value = desc;
  document.getElementById('reportMethod').value = activity;
  openPanel('journal');
  document.getElementById('reportFeedback').textContent = 'موضوع به دفتر پژوهشگر افزوده شد. می‌توانی آن را ویرایش و ذخیره کنی.';
}

window.renderLibraryApp=renderLibraryApp;
window.libPickGrade=libPickGrade;
window.libNotAvailable=libNotAvailable;
window.libPickSubject=libPickSubject;
window.libSearchChapters=libSearchChapters;
window.libBackToSubjects=libBackToSubjects;
window.libBackToGrades=libBackToGrades;
window.libPickChapter=libPickChapter;
window.libSearchTopics=libSearchTopics;
window.libFilterSubjectChange=libFilterSubjectChange;
window.libBackToChapters=libBackToChapters;
window.libAddToJournal=libAddToJournal;
