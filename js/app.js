/* SabakShelf demo app — data lives in localStorage (browser only, no backend yet). */
'use strict';

const LS_KEY = 'sabakshelf_demo_v1';

/* ---------- Demo data ---------- */
const SUBJECTS = {
  3:[['book','English',12],['calc','Mathematics',14],['flask','Science',10],['globe','Social Studies',9],['laptop','Computer',8],['moon','Islamiat',10]],
  4:[['book','English',13],['calc','Mathematics',15],['flask','Science',11],['globe','Social Studies',10],['laptop','Computer',9],['moon','Islamiat',10]],
  5:[['book','English',14],['calc','Mathematics',15],['flask','Science',12],['globe','Social Studies',11],['laptop','Computer',9],['moon','Islamiat',10]],
  6:[['book','English',14],['calc','Mathematics',16],['flask','Science',13],['landmark','History',10],['map','Geography',10],['laptop','Computer',10]],
  7:[['book','English',14],['calc','Mathematics',16],['flask','Science',14],['landmark','History',11],['map','Geography',10],['laptop','Computer',10]]
};
const CHAPTERS = {
  '5:Science':[
    {n:1,title:'Living things and their homes',video:12,has:['video','pdf','quiz']},
    {n:2,title:'Plants make their own food',video:9,has:['video','pdf']},
    {n:3,title:'Water, air and weather',video:14,has:['video','quiz']},
    {n:4,title:'Simple machines around us',video:11,has:['video','pdf','quiz']}
  ],
  '5:Mathematics':[
    {n:1,title:'Place value to millions',video:8,has:['video','pdf','quiz']},
    {n:2,title:'Adding decimals',video:10,has:['video','pdf']},
    {n:3,title:'Area of rectangles',video:12,has:['video','pdf','quiz']}
  ]
};
const QUIZZES = {
  '5:Science:1':[
    {q:'Which one is a living thing?',opts:['A rock','A mango tree','A river','A cloud'],a:1},
    {q:'What do all living things need to stay alive?',opts:['Money','Food and water','Plastic','Sunscreen'],a:1},
    {q:'Where does a fish make its home?',opts:['In a nest','In water','In a burrow','On a leaf'],a:1},
    {q:'A habitat is the place where a living thing...',opts:['Sleeps only once','Lives and finds food','Goes on holiday','Is kept in a museum'],a:1},
    {q:'Which animal lives in a burrow?',opts:['Rabbit','Parrot','Whale','Butterfly'],a:0}
  ],
  '5:Mathematics:3':[
    {q:'Area of a rectangle 5 cm by 3 cm is:',opts:['8 sq cm','15 sq cm','16 sq cm','15 cm'],a:1},
    {q:'Which unit fits area?',opts:['cm','sq cm','cm cubes','grams'],a:1},
    {q:'A square with side 4 cm has area:',opts:['8 sq cm','12 sq cm','16 sq cm','20 sq cm'],a:2}
  ]
};
const STUDENTS = [
  {name:'Ayesha Khan',cls:5,progress:86},
  {name:'Bilal Ahmed',cls:5,progress:72},
  {name:'Fatima Noor',cls:5,progress:94},
  {name:'Hamza Tariq',cls:5,progress:41},
  {name:'Zainab Ali',cls:6,progress:63},
  {name:'Usman Raza',cls:6,progress:55}
];
const ICONS = {
  book:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
  calc:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="2" width="16" height="20" rx="2"/><path d="M8 6h8M8 11h.01M12 11h.01M16 11h.01M8 15h.01M12 15h.01M16 15h.01M8 19h.01M12 19h.01M16 19h.01"/></svg>',
  flask:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6"/><path d="M10 3v6l-6 9a2 2 0 0 0 2 3h12a2 2 0 0 0 2-3l-6-9V3"/></svg>',
  globe:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20 15 15 0 0 1 0-20z"/></svg>',
  laptop:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M2 20h20"/></svg>',
  moon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z"/></svg>',
  landmark:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18M5 21V10l7-5 7 5v11M9 21v-6h6v6"/></svg>',
  map:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 6l7-3 8 3 7-3v15l-7 3-8-3-7 3z"/><path d="M8 3v15M16 6v15"/></svg>'
};
const NAV_ICONS = {
  overview:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/></svg>',
  library:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
  quiz:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3"/><path d="M12 17h.01"/></svg>',
  students:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/></svg>'
};

/* ---------- State helpers ---------- */
function loadState(){
  try{ return JSON.parse(localStorage.getItem(LS_KEY)) || {}; }
  catch(e){ return {}; }
}
function saveState(s){
  try{ localStorage.setItem(LS_KEY, JSON.stringify(s)); }
  catch(e){ /* storage full or blocked: app still works for this session */ }
}
let state = loadState();
let view = 'overview';
let libClass = null, libSubject = null, quizKey = null, quizAnswers = null;

/* ---------- DOM helpers ---------- */
const $ = id => document.getElementById(id);
function esc(t){ return String(t).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function pill(p){ return p>=80?'':p>=60?' warn':' late'; }

/* ---------- Auth ---------- */
function initLogin(){
  const sel = $('loginClass');
  sel.innerHTML = [3,4,5,6,7].map(c=>`<option value="${c}">Class ${c}</option>`).join('');
  $('loginForm').addEventListener('submit', e=>{
    e.preventDefault();
    state.user = {
      role: $('role').value,
      name: $('name').value.trim(),
      cls: +$('loginClass').value
    };
    state.scores = state.scores || {};
    saveState(state);
    enterApp();
  });
}
function enterApp(){
  $('loginView').hidden = true;
  $('appView').hidden = false;
  const u = state.user;
  $('userChip').innerHTML = `<span>${esc(u.name)}<br><small style="color:var(--muted);font-weight:600">${u.role === 'teacher' ? 'Teacher' : 'Student'}, Class ${u.cls}</small></span><span class="avatar" aria-hidden="true">${esc(u.name.charAt(0).toUpperCase())}</span>`;
  buildNav();
  go('overview');
}
function logout(){
  const keep = { scores: state.scores };
  state = keep; saveState(state);
  $('appView').hidden = true;
  $('loginView').hidden = false;
}

/* ---------- Navigation ---------- */
const PAGES = [
  ['overview','Overview', NAV_ICONS.overview],
  ['library','Library', NAV_ICONS.library],
  ['quiz','Quizzes', NAV_ICONS.quiz],
  ['students','Students', NAV_ICONS.students]
];
function buildNav(){
  $('sideNav').innerHTML = PAGES.map(p=>
    `<button class="side-link" data-view="${p[0]}" type="button">${p[2]}${p[1]}</button>`
  ).join('');
  $('sideNav').addEventListener('click', e=>{
    const b = e.target.closest('.side-link');
    if(b){ go(b.dataset.view); closeSidebar(); }
  });
}
function go(v){
  view = v; libSubject = null; quizKey = null;
  document.querySelectorAll('.side-link').forEach(b=>b.classList.toggle('active', b.dataset.view===v));
  const title = PAGES.find(p=>p[0]===v)[1];
  $('pageTitle').textContent = title;
  render();
}
function closeSidebar(){ $('sidebar').classList.remove('open'); $('menuBtn').setAttribute('aria-expanded','false'); }

/* ---------- Views ---------- */
function render(){
  const main = $('main');
  if(view==='overview') main.innerHTML = viewOverview();
  else if(view==='library') main.innerHTML = viewLibrary();
  else if(view==='quiz') main.innerHTML = viewQuizList();
  else main.innerHTML = viewStudents();
  wireView();
}

function viewOverview(){
  const u = state.user;
  const myStudents = u.role==='teacher' ? STUDENTS.filter(s=>s.cls===u.cls) : STUDENTS.filter(s=>s.cls===u.cls);
  const avg = myStudents.length ? Math.round(myStudents.reduce((a,s)=>a+s.progress,0)/myStudents.length) : 0;
  const done = myStudents.filter(s=>s.progress>=80).length;
  const behind = myStudents.filter(s=>s.progress<60).length;
  const chapters = Object.values(CHAPTERS).reduce((a,c)=>a+c.length,0);
  const scores = state.scores || {};
  const scoreRows = Object.keys(scores).map(k=>{
    const [cls,,ch] = k.split(':');
    return `<tr><td>Class ${cls}</td><td>Chapter ${ch}</td><td><span class="pill${pill(scores[k])}">${scores[k]}/${5}</span></td></tr>`;
  }).join('');
  return `
  <div class="kpis">
    <div class="kpi"><b>${myStudents.length}</b><span>students in Class ${u.cls}</span></div>
    <div class="kpi"><b>${avg}%</b><span>average progress</span></div>
    <div class="kpi"><b>${done}</b><span>finished this week</span></div>
    <div class="kpi"><b>${behind}</b><span>need extra help</span></div>
  </div>
  <div class="panel"><h3>Class ${u.cls} progress</h3><div class="table-scroll"><table>
    <thead><tr><th>Student</th><th>Progress</th><th>Status</th></tr></thead>
    <tbody>${myStudents.map(s=>`<tr><td>${esc(s.name)}</td><td>${s.progress}%</td><td><span class="pill${pill(s.progress)}">${s.progress>=80?'On track':s.progress>=60?'Keep going':'Needs help'}</span></td></tr>`).join('')}</tbody>
  </table></div></div>
  <div class="panel"><h3>Content on the shelf</h3>
    <p style="color:var(--muted)">${chapters} chapters with videos and notes are ready. Quizzes are attached to the chapters marked Quiz in the Library.</p></div>
  <div class="panel"><h3>My quiz results</h3>
    ${scoreRows ? `<div class="table-scroll"><table><thead><tr><th>Class</th><th>Quiz</th><th>Score</th></tr></thead><tbody>${scoreRows}</tbody></table></div>` : '<p class="empty">No quizzes taken yet. Open Quizzes and try one.</p>'}
  </div>`;
}

function viewLibrary(){
  if(!libClass) libClass = state.user.cls;
  if(libSubject){
    const key = libClass+':'+libSubject;
    const list = CHAPTERS[key];
    if(!list) return `<div class="panel"><button class="back-link" data-back="1" type="button"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>Back to subjects</button><h3>${esc(libSubject)}, Class ${libClass}</h3><p class="empty">Chapters for this subject are set up during onboarding. Try Class 5 Science or Mathematics to see the full demo.</p></div>`;
    return `<div class="panel"><button class="back-link" data-back="1" type="button"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>Back to subjects</button>
      <h3>${esc(libSubject)}, Class ${libClass}</h3><div class="row-list">
      ${list.map(c=>`<div class="chapter"><span class="num">${c.n}</span><div><b>${esc(c.title)}</b><small>${c.video} min video${c.has.includes('pdf')?', notes and PDF':''}</small></div>
        <div class="tags">${c.has.map(h=>`<span class="tag${h==='video'?' v':h==='quiz'?' q':''}">${h==='video'?'Video':h==='pdf'?'PDF':'Quiz'}</span>`).join('')}</div>
        ${c.has.includes('quiz')?`<button class="btn" style="padding:8px 16px;font-size:13px" data-quiz="${key}:${c.n}" type="button">Take quiz</button>`:''}
      </div>`).join('')}</div></div>`;
  }
  return `
  <div class="classes" style="justify-content:flex-start;margin-bottom:20px">
    ${[3,4,5,6,7].map(c=>`<button class="class-btn${c===libClass?' active':''}" data-cls="${c}" type="button">Class ${c}</button>`).join('')}
  </div>
  <div class="row-list">
    ${SUBJECTS[libClass].map(s=>`<button class="subject-btn" data-subj="${esc(s[1])}" type="button">${ICONS[s[0]]}<span><b>${esc(s[1])}</b><small>${s[2]} chapters, video + notes + quiz</small></span></button>`).join('')}
  </div>`;
}

function viewQuizList(){
  const keys = Object.keys(QUIZZES);
  return `<div class="panel"><h3>Available quizzes</h3><div class="row-list">
    ${keys.map(k=>{
      const [cls,subj,ch] = k.split(':');
      const score = (state.scores||{})[k];
      return `<div class="chapter"><span class="num">${ch}</span><div><b>${esc(subj)}, Chapter ${ch}</b><small>Class ${cls}, ${QUIZZES[k].length} questions</small></div>
      <div class="tags">${score!==undefined?`<span class="pill${pill(score*20)}">Best: ${score}/${QUIZZES[k].length}</span>`:''}</div>
      <button class="btn" style="padding:8px 16px;font-size:13px" data-quiz="${k}" type="button">Start</button></div>`;
    }).join('')}
  </div></div>`;
}

function viewQuiz(){
  const qs = QUIZZES[quizKey];
  return `<div class="panel" style="max-width:640px"><button class="back-link" data-back="1" type="button"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>Back to quizzes</button>
    <h3>${esc(quizKey.split(':')[1])}, Chapter ${quizKey.split(':')[2]}</h3>
    ${qs.map((q,i)=>`<div class="quiz-q"><p>${i+1}. ${esc(q.q)}</p>
      ${q.opts.map((o,j)=>`<button class="quiz-opt${quizAnswers[i]===j?' sel':''}" data-q="${i}" data-o="${j}" type="button">${esc(o)}</button>`).join('')}
    </div>`).join('')}
    <button class="btn" data-submit="1" type="button">Submit quiz</button>
  </div>`;
}

function viewQuizResult(){
  const qs = QUIZZES[quizKey];
  const score = qs.reduce((a,q,i)=>a+(quizAnswers[i]===q.a?1:0),0);
  const pct = Math.round(score/qs.length*100);
  return `<div class="panel" style="max-width:640px;text-align:center">
    <h3>Quiz complete</h3>
    <div class="result-score">${score}/${qs.length}</div>
    <p style="color:var(--muted);margin:8px 0 18px">${pct>=80?'Shabash! Excellent work.':pct>=50?'Good try. Revise the chapter video and attempt again.:'Watch the chapter video once more, then try again.'}</p>
    <p class="note" style="margin-bottom:14px">Your score is saved in this browser.</p>
    <button class="btn" data-back="1" type="button">Back to quizzes</button>
  </div>`;
}

function viewStudents(){
  const u = state.user;
  const list = u.role==='teacher' ? STUDENTS : STUDENTS.filter(s=>s.cls===u.cls);
  return `<div class="panel"><h3>${u.role==='teacher'?'All students':'Class '+u.cls+' classmates'}</h3>
  <div class="table-scroll"><table>
    <thead><tr><th>Name</th><th>Class</th><th>Progress</th><th>Status</th></tr></thead>
    <tbody>${list.map(s=>`<tr><td>${esc(s.name)}</td><td>${s.cls}</td><td>${s.progress}%</td><td><span class="pill${pill(s.progress)}">${s.progress>=80?'On track':s.progress>=60?'Keep going':'Needs help'}</span></td></tr>`).join('')}</tbody>
  </table></div>
  <p class="note">Demo data. Real student accounts arrive with the backend.</p></div>`;
}

/* ---------- Events ---------- */
function wireView(){
  const main = $('main');
  main.querySelectorAll('[data-cls]').forEach(b=>b.onclick=()=>{ libClass=+b.dataset.cls; libSubject=null; render(); });
  main.querySelectorAll('[data-subj]').forEach(b=>b.onclick=()=>{ libSubject=b.dataset.subj; render(); });
  main.querySelectorAll('[data-back]').forEach(b=>b.onclick=()=>{ quizKey=null; libSubject=null; go(view); });
  main.querySelectorAll('[data-quiz]').forEach(b=>b.onclick=()=>{ quizKey=b.dataset.quiz; quizAnswers=new Array(QUIZZES[quizKey].length).fill(-1); renderQuiz(); });
  main.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{ quizAnswers[+b.dataset.q]=+b.dataset.o; renderQuiz(); });
  main.querySelectorAll('[data-submit]').forEach(b=>b.onclick=submitQuiz);
}
function renderQuiz(){
  $('main').innerHTML = viewQuiz();
  wireView();
}
function submitQuiz(){
  const qs = QUIZZES[quizKey];
  if(quizAnswers.includes(-1)){
    alert('Please answer every question before submitting.');
    return;
  }
  const score = qs.reduce((a,q,i)=>a+(quizAnswers[i]===q.a?1:0),0);
  state.scores = state.scores || {};
  const prev = state.scores[quizKey] || 0;
  state.scores[quizKey] = Math.max(prev, score);
  saveState(state);
  $('main').innerHTML = viewQuizResult();
  wireView();
}

/* ---------- Boot ---------- */
$('logoutBtn').addEventListener('click', logout);
$('menuBtn').addEventListener('click', ()=>{
  const open = $('sidebar').classList.toggle('open');
  $('menuBtn').setAttribute('aria-expanded', String(open));
});
initLogin();
if(state.user && state.user.name){ enterApp(); } else { $('loginView').hidden = false; }