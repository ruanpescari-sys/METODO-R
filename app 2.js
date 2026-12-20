/* App de Treinamento Método R — versão externa (PWA)
   Sem Supabase configurado: roda em modo local (localStorage), ideal para testar.
   Com config.js preenchido: login do treinador via Supabase Auth e aluno pelo link de
   convite (?aluno=CODIGO, entra direto sem digitar nada) ou, como alternativa manual,
   digitando o código — ambos via RPC student_by_code (ver supabase/schema.sql). */
const CFG = window.METODO_R_CONFIG || {};
const $ = s => document.querySelector(s);
const uid = () => Math.random().toString(36).slice(2, 10);
const code6 = () => Array.from({length:6}, () => "ABCDEFGHJKMNPQRSTUVWXYZ23456789"[Math.floor(Math.random()*31)]).join("");
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const todayISO = () => new Date().toISOString().slice(0,10);
const normExName = n => String(n||"").trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/\s+/g," ");
const METHODS = ["Séries fixas","Pirâmide crescente","Pirâmide decrescente","Drop set","Rest-pause","Bi-set","Super série","Cluster"];
const GROUPS = ["Quadríceps","Glúteo","Posterior","Costas","Peitoral","Ombros","Bíceps","Tríceps","Panturrilha","Abdômen","Outro"];
const WEEKDAYS = ["Segunda","Terça","Quarta","Quinta","Sexta","Sábado","Domingo"];
const WEEKDAYS_SHORT = ["Seg","Ter","Qua","Qui","Sex","Sáb","Dom"];
const EXERCISE_LIBRARY = {
  "Quadríceps":["Agachamento livre","Agachamento no Smith","Leg press 45°","Hack machine","Cadeira extensora","Afundo com halteres","Passada caminhando","Agachamento búlgaro","Sissy squat"],
  "Glúteo":["Elevação pélvica","Hip thrust na máquina","Búlgaro com halteres","Cadeira abdutora","Abdução na polia","Coice na polia","Agachamento sumô","Elevação pélvica unilateral"],
  "Posterior":["Levantamento terra","Stiff","Mesa flexora","Cadeira flexora","Flexora em pé","Good morning","Nordic hamstring","Stiff unilateral"],
  "Costas":["Puxada alta","Puxada supinada","Remada baixa","Remada curvada","Remada unilateral","Pulldown braços estendidos","Barra fixa","Remada cavalinho","Face pull"],
  "Peitoral":["Supino reto com barra","Supino reto com halteres","Supino inclinado com halteres","Voador (peck deck)","Crucifixo na polia","Flexão de braço","Supino máquina"],
  "Ombros":["Desenvolvimento com halteres","Desenvolvimento máquina","Elevação lateral","Elevação frontal","Elevação lateral na polia","Crucifixo inverso","Remada alta"],
  "Bíceps":["Rosca direta com halteres","Rosca direta na barra","Rosca alternada","Rosca martelo","Rosca Scott","Rosca na polia"],
  "Tríceps":["Tríceps na polia","Tríceps corda","Tríceps testa","Tríceps francês","Mergulho no banco","Tríceps coice"],
  "Panturrilha":["Panturrilha em pé","Panturrilha sentado","Panturrilha no leg press","Panturrilha unilateral"],
  "Abdômen":["Prancha","Abdominal supra","Abdominal infra","Abdominal na polia","Elevação de pernas","Russian twist"],
  "Outro":["Exercício livre"]
};

function ex(name, group, sets=3, reps="8-12", rest=90, method="Séries fixas", video=""){
  return {id:uid(), name, group, sets, reps, rest, method, video, notes:""};
}
const BASE = {
  quad:[ex("Agachamento no Smith","Quadríceps",4,"8-12",120), ex("Leg press 45°","Quadríceps",3,"8-12",120), ex("Cadeira extensora","Quadríceps",3,"12-15",75)],
  glute:[ex("Elevação pélvica","Glúteo",4,"8-12",120), ex("Búlgaro com halteres","Glúteo",3,"10 cada perna",90), ex("Cadeira abdutora","Glúteo",3,"12-15",60)],
  post:[ex("Levantamento terra","Posterior",4,"6-10",150), ex("Stiff","Posterior",3,"8-12",120), ex("Cadeira flexora","Posterior",3,"12-15",75)],
  back:[ex("Puxada alta","Costas",4,"8-12",105), ex("Remada baixa","Costas",3,"8-12",90), ex("Pulldown braços estendidos","Costas",3,"12-15",75)],
  chest:[ex("Voador (peck deck)","Peitoral",3,"12-15",75), ex("Supino reto com halteres","Peitoral",3,"8-12",105)],
  sh:[ex("Desenvolvimento com halteres","Ombros",3,"8-12",90), ex("Elevação lateral","Ombros",3,"12-15",60)],
  arms:[ex("Rosca direta com halteres","Bíceps",3,"10-12",60), ex("Tríceps na polia","Tríceps",3,"10-12",60)],
  calf:[ex("Panturrilha em pé","Panturrilha",4,"12-15",60)],
  abs:[ex("Prancha","Abdômen",3,"30-45s",60)]
};
const cloneEx = arr => arr.map(e => ({...e, id:uid()}));
function divisionTemplates(){
  const d = (name, days) => ({id:uid(), name, days:days.map(([n,exs])=>({id:uid(),name:n,exercises:cloneEx(exs)}))});
  return [
    d("Full Body 3x",[["Full Body A",[...BASE.quad.slice(0,2),...BASE.chest.slice(1),...BASE.back.slice(0,1),...BASE.arms]],["Full Body B",[...BASE.glute.slice(0,2),...BASE.back.slice(1,2),...BASE.sh,...BASE.abs]],["Full Body C",[...BASE.post.slice(1),...BASE.quad.slice(2),...BASE.chest.slice(0,1),...BASE.calf]]]),
    d("AB",[["A — Superior",[...BASE.back.slice(0,2),...BASE.chest,...BASE.sh.slice(1),...BASE.arms]],["B — Inferior",[...BASE.quad,...BASE.glute.slice(0,1),...BASE.post.slice(2),...BASE.calf]]]),
    d("AB 2x",[["A — Superior",[...BASE.back.slice(0,2),...BASE.chest,...BASE.sh,...BASE.arms]],["B — Inferior",[...BASE.quad,...BASE.post.slice(1),...BASE.glute.slice(0,1),...BASE.calf,...BASE.abs]]]),
    d("Push Pull Legs",[["Push",[...BASE.chest,...BASE.sh,...BASE.arms.slice(1)]],["Pull",[...BASE.back,...BASE.arms.slice(0,1)]],["Legs",[...BASE.quad,...BASE.post.slice(2),...BASE.glute.slice(0,1),...BASE.calf]]]),
    d("Push Pull Legs + Upper/Lower",[["Push",[...BASE.chest,...BASE.sh,...BASE.arms.slice(1)]],["Pull",[...BASE.back,...BASE.arms.slice(0,1)]],["Legs",[...BASE.quad,...BASE.post.slice(2),...BASE.calf]],["Upper",[...BASE.back.slice(0,2),...BASE.chest.slice(0,1),...BASE.sh.slice(1),...BASE.arms]],["Lower",[...BASE.glute,...BASE.post.slice(1,2),...BASE.quad.slice(2)]]]),
    d("ABC",[["A — Peito/Tríceps",[...BASE.chest,...BASE.sh,...BASE.arms.slice(1)]],["B — Costas/Bíceps",[...BASE.back,...BASE.arms.slice(0,1)]],["C — Pernas",[...BASE.quad,...BASE.post.slice(2),...BASE.glute.slice(0,1),...BASE.calf]]]),
    d("ABCD",[["A — Peito/Ombro",[...BASE.chest,...BASE.sh]],["B — Costas",[...BASE.back]],["C — Quadríceps/Glúteo",[...BASE.quad,...BASE.glute.slice(0,2)]],["D — Posterior/Braços",[...BASE.post,...BASE.arms,...BASE.calf]]]),
    d("ABCDE",[["A — Peito",[...BASE.chest,...BASE.sh.slice(0,1)]],["B — Costas",[...BASE.back]],["C — Quadríceps",[...BASE.quad,...BASE.calf]],["D — Ombros/Braços",[...BASE.sh,...BASE.arms]],["E — Posterior/Glúteo",[...BASE.post,...BASE.glute]]]),
    d("Quadríceps e Glúteo 5x",[
      ["Quadríceps/ Glúteo Máximo",[...BASE.quad,...BASE.glute.slice(0,2)]],
      ["Superior Completo",[...BASE.back.slice(0,2),...BASE.chest.slice(0,1),...BASE.sh,...BASE.arms]],
      ["Posterior/ Glúteo Médio",[...BASE.post,...BASE.glute.slice(2),ex("Abdução na polia","Glúteo",3,"12-15 cada perna",60)]],
      ["Superior 2",[...BASE.back.slice(1),...BASE.chest,...BASE.sh.slice(1),...BASE.arms]],
      ["Reforço",[...BASE.quad.slice(1),...BASE.glute.slice(0,1),...BASE.post.slice(2),...BASE.calf]]
    ])
  ];
}

let DB = load();
let session = null; // {role:'trainer'|'student', studentId}
let currentStudentId = null;
let currentTab = "treino";
let selectedDayIdx = null;
let planViewMode = "dia";
let execState = null;
let execCommentPrefill = "";
let progressoExercicio = null; // exercício selecionado na aba Evolução (nome) // modo execução: {dayId, idx, tab:"series"|"comentarios"} // treinador: "dia" (abas por divisão) | "completo" (todos os dias juntos)
let collapsedPlanDays = new Set(); // planejamento completo: dias minimizados (chave alunoId:diaId)
try{ collapsedPlanDays = new Set(JSON.parse(localStorage.getItem("metodoRcollapsedDays")||"[]")); }catch(e){}
function saveCollapsedPlanDays(){ try{ localStorage.setItem("metodoRcollapsedDays", JSON.stringify([...collapsedPlanDays])); }catch(e){} }
function planDayKey(st,d){ return st.id+":"+d.id; }
let sb = null;
let trainerUser = null;
let chatSyncError = "";
let lastChatRefresh = {key:"", at:0};
try {
  if (CFG.supabaseUrl && CFG.supabaseAnonKey && window.supabase) {
    sb = window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseAnonKey);
  }
} catch(e){ console.warn("createClient", e); sb = null; }

function seed(){
  const divs = divisionTemplates();
  const student = makeStudent("Aluna exemplo", divs[8]);
  return {divisions:divs, students:[student], logs:[], checkins:[], photos:[], habits:[], comments:[], sessions:[], messages:[], assessments:[], videoLibrary:[], settings:{whatsappGroupUrl:"",whatsappGroupDisabled:false}};
}
function makeStudent(name, division){
  const days = division ? JSON.parse(JSON.stringify(division.days)) : [];
  days.forEach(day=>{day.id=uid(); day.exercises.forEach(e=>e.id=uid());});
  return {id:uid(), name, code:code6(), divisionName:division?division.name:"", days,
    week:[0,null,1,null,2,null,null].map(i=> i===null?null:(days[i]?days[i].id:null)),
    plan:"", dueDate:"", goal:"", restrictions:"", cycleStart:"", anamnesis:{}, billing:{block:false,amount:"",cycleMonths:1,payLink:"",lastPaidAt:"",history:[]}};
}
function load(){
  try{ const raw = localStorage.getItem("metodoRextermo"); if(raw){ const db=JSON.parse(raw); db.messages=db.messages||[]; db.assessments=db.assessments||[]; db.photos=db.photos||[]; db.videoLibrary=db.videoLibrary||[]; db.settings=Object.assign({whatsappGroupUrl:"",whatsappGroupDisabled:false},db.settings||{}); (db.students||[]).forEach(x=>{x.anamnesis=x.anamnesis||{}; x.billing=Object.assign({block:false,amount:"",cycleMonths:1,payLink:"",lastPaidAt:"",history:[]},x.billing||{});}); importLibraryFromStudents(db); return db; } }catch(e){}
  const s = seed(); localStorage.setItem("metodoRextermo", JSON.stringify(s)); return s;
}
function save(){ localStorage.setItem("metodoRextermo", JSON.stringify(DB)); }

/* ---------- Biblioteca de vídeos própria (reutilizável) ----------
   Treinador cadastra exercício + link uma vez; ao montar/substituir em
   qualquer aluno o vídeo entra sozinho. Links já usados nos alunos são
   importados automaticamente. Sincroniza em public.video_library
   (supabase/biblioteca-videos.sql); sem o SQL, fica salvo no aparelho. */
function videoLibrary(){ DB.videoLibrary=DB.videoLibrary||[]; return DB.videoLibrary; }
function libraryEntryFor(name){
  const k=normExName(name); if(!k) return null;
  return videoLibrary().find(x=>normExName(x.name)===k) || null;
}
function libraryVideoFor(name){ const x=libraryEntryFor(name); return x ? (x.video||"") : ""; }
function importLibraryFromStudents(db){
  db=db||DB; db.videoLibrary=db.videoLibrary||[];
  const seen=new Set(db.videoLibrary.map(x=>normExName(x.name)));
  let added=0;
  (db.students||[]).forEach(st=>(st.days||[]).forEach(d=>(d.exercises||[]).forEach(e=>{
    const url=String(e.video||"").trim(), k=normExName(e.name);
    if(!url || !k || seen.has(k)) return;
    seen.add(k); added++;
    db.videoLibrary.push({id:uid(), name:String(e.name).trim(), group:e.group||"Outro", video:url, syncState:"pendente"});
  })));
  return added;
}
function applyLibraryVideos(days){
  (days||[]).forEach(d=>(d.exercises||[]).forEach(e=>{ if(!e.video) e.video=libraryVideoFor(e.name); }));
}
let videoLibrarySyncError="";
async function syncLibraryEntry(entry){
  if(!entry) return false;
  if(!sb || !trainerUser){ entry.syncState="pendente"; save(); return false; }
  try{
    await ensureTrainer();
    const row={trainer_id:trainerUser.id, name:entry.name, muscle_group:entry.group||"Outro", video_url:entry.video||"", updated_at:new Date().toISOString()};
    if(isUuid(entry.remoteId)){
      const {error}=await sb.from("video_library").update(row).eq("id",entry.remoteId);
      if(error) throw error;
    } else {
      const {data:found}=await sb.from("video_library").select("id").eq("trainer_id",trainerUser.id).ilike("name",entry.name).maybeSingle();
      if(found && found.id){
        entry.remoteId=found.id;
        const {error}=await sb.from("video_library").update(row).eq("id",entry.remoteId);
        if(error) throw error;
      } else {
        const {data,error}=await sb.from("video_library").insert(row).select("id").single();
        if(error) throw error;
        entry.remoteId=data.id;
      }
    }
    entry.syncState="ok"; videoLibrarySyncError=""; save(); return true;
  }catch(err){
    console.warn("syncLibraryEntry",err);
    entry.syncState="erro";
    videoLibrarySyncError=/video_library|schema cache|does not exist|permission denied|404/i.test(String(err&&err.message||err))
      ? "Biblioteca ainda não ativada no banco: rode supabase/biblioteca-videos.sql no SQL Editor do Supabase. Por enquanto ela fica salva neste aparelho."
      : "Biblioteca não sincronizou: "+traduzErroSync(err);
    save(); return false;
  }
}
async function upsertLibraryEntry(name, group, video, opts){
  opts=opts||{};
  name=String(name||"").trim(); video=String(video||"").trim();
  if(!name || !video) return null;
  let entry=libraryEntryFor(name);
  if(entry){ entry.name=name; entry.group=group||entry.group||"Outro"; entry.video=video; }
  else { entry={id:uid(), name, group:group||"Outro", video, syncState:"pendente"}; videoLibrary().push(entry); }
  save();
  const ok=await syncLibraryEntry(entry);
  if(!opts.silent) toast(ok||!sb||!trainerUser ? "📚 “"+name+"” salvo na biblioteca de vídeos ✓" : "📚 Salvo neste aparelho. "+videoLibrarySyncError);
  return entry;
}
async function loadVideoLibrary(){
  if(!sb || !trainerUser) return;
  try{
    const {data,error}=await sb.from("video_library").select("*").eq("trainer_id",trainerUser.id).order("muscle_group").order("name");
    if(error) throw error;
    const pendingLocal=videoLibrary().filter(x=>x.syncState!=="ok" && !(data||[]).some(r=>normExName(r.name)===normExName(x.name)));
    DB.videoLibrary=(data||[]).map(r=>({id:r.id, remoteId:r.id, name:r.name, group:r.muscle_group||"Outro", video:r.video_url||"", syncState:"ok"})).concat(pendingLocal);
    videoLibrarySyncError="";
  }catch(err){
    console.warn("loadVideoLibrary",err);
    videoLibrarySyncError=/video_library|schema cache|does not exist|permission denied|404/i.test(String(err&&err.message||err))
      ? "Biblioteca ainda não ativada no banco: rode supabase/biblioteca-videos.sql no SQL Editor do Supabase. Por enquanto ela fica salva neste aparelho."
      : "Não carregou a biblioteca: "+traduzErroSync(err);
  }
  const imported=importLibraryFromStudents();
  save();
  for(const entry of videoLibrary().filter(x=>x.syncState!=="ok")) await syncLibraryEntry(entry);
  if(imported) save();
}
function oferecerSalvarNaBiblioteca(name, group, video){
  video=String(video||"").trim(); if(!video || !name) return;
  const atual=libraryEntryFor(name);
  if(atual && atual.video===video) return;
  if(confirm("Salvar este vídeo na sua biblioteca?\n\n“"+name+"” passa a entrar com vídeo automaticamente em qualquer aluno.")){
    upsertLibraryEntry(name, group, video);
  }
}
function swapLibraryOptions(group, currentName){
  const own=videoLibrary().filter(x=>(x.group||"Outro")===group);
  const names=[...(EXERCISE_LIBRARY[group]||[])];
  own.forEach(x=>{ if(!names.some(n=>normExName(n)===normExName(x.name))) names.push(x.name); });
  return names.map(n=>{
    const hasVideo=!!libraryVideoFor(n);
    return `<option value="${esc(n)}" ${n===currentName?"selected":""}>${esc(n)}${hasVideo?" ▶":""}</option>`;
  }).join("");
}
function toast(msg){ const t=$("#toast"); t.textContent=msg; t.classList.remove("hidden"); setTimeout(()=>t.classList.add("hidden"),6000); }
function student(){ return DB.students.find(s=>s.id===currentStudentId); }
function isTrainer(){ return session && session.role==="trainer"; }
/* Edição em andamento nunca é apagada por refresh de fundo (polling de 60s,
   voltar para o app, fim de sincronização): o re-render espera o usuário
   salvar, fechar o painel ou trocar de aba. Sem isso, o painel ⋮ aberto
   (sem campo focado) e o texto digitado sumiam "do nada" a cada minuto. */
let formDirty=false;            // digitou em algum campo e ainda não salvou/navegou
let backgroundRenderPending=false;
document.addEventListener("input",e=>{ if(e.target && e.target.closest && e.target.closest("#tabContent")) formDirty=true; },true);
document.addEventListener("change",e=>{ if(e.target && e.target.closest && e.target.closest("#tabContent")) formDirty=true; },true);
function editingInProgress(){
  const ae=document.activeElement;
  if(ae && (/INPUT|TEXTAREA|SELECT/.test(ae.tagName||"") || ae.isContentEditable)) return true;
  if(formDirty) return true;
  if(execState) return true;                       // tela de execução do treino
  const timer=$("#timerBar"); if(timer && !timer.classList.contains("hidden")) return true;
  const np=$("#notifPanel"); if(np && !np.classList.contains("hidden")) return true;
  if(document.querySelector("[data-ex-options-panel]:not(.hidden)")) return true;  // painel ⋮ do exercício
  const eo=$("#execOptsPanel"); if(eo && !eo.classList.contains("hidden")) return true;
  if(document.querySelector("[data-exec-menu-panel]:not(.hidden)")) return true;
  return false;
}
/* Re-render vindo de fundo (polling/sync/refresh): se estiver editando, adia. */
function renderBackground(){
  if(editingInProgress()){ backgroundRenderPending=true; renderNotifBadge(); return false; }
  backgroundRenderPending=false;
  const y=window.scrollY||0;
  render();
  if(y) window.scrollTo(0,y);
  return true;
}
let syncSoonTimer=null;
function syncSoon(st, msg){
  if(msg) toast(msg);
  clearTimeout(syncSoonTimer);
  syncSoonTimer=setTimeout(()=>{
    syncStudent(st,{silent:true}).then(ok=>{
      if(!ok && sb && trainerUser) toast("⚠️ Alterado no aparelho, mas não salvou no banco: "+(st.syncError||"toque em 💾 Salvar."));
    });
  }, 700);
}


/* ---------- Sincronização Supabase ---------- */
const isUuid = v => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v||"");
function traduzErroSync(err){
  const msg=String((err && err.message)||err||"erro desconhecido");
  if(/permission denied/i.test(msg)) return "sem permissão no banco de dados (faltam os GRANTs das tabelas). Rode o arquivo supabase/permissoes.sql no SQL Editor do Supabase e toque em 💾 Salvar no banco.";
  if(/row-level security|violates row-level/i.test(msg)) return "o banco bloqueou por segurança (RLS). Confira se entrou como treinador e toque em 💾 Salvar no banco.";
  if(/foreign key/i.test(msg)) return "registro ligado não encontrado no banco (treinador/aluno). Toque em 💾 Salvar no banco; se persistir, me avise.";
  if(/duplicate key|unique/i.test(msg)) return "já existe um registro com esse código no banco.";
  if(/fetch|network|failed to fetch|load failed|tempo esgotado/i.test(msg)) return "falha de conexão com o servidor. Confira a internet e toque em 💾 Salvar no banco.";
  return msg;
}
/* Só manda rodar o SQL quando o erro prova que falta coluna/tabela/função
   no banco (schema cache do PostgREST ou coluna inexistente). Permissão,
   RLS ou conexão têm mensagem própria — não é falso "rode o SQL". */
function faltaSchemaBanco(err, nomes){
  const msg=String((err && err.message)||err||"");
  const code=String((err && err.code)||"");
  if(["PGRST204","PGRST205","PGRST202","42703","42P01","42883"].includes(code)) return true;
  if(/schema cache|could not find the (table|function)|column .* does not exist|relation .* does not exist/i.test(msg)) return true;
  return (nomes||[]).some(n=>new RegExp(n+"[^.]*does not exist|does not exist[^.]*"+n,"i").test(msg));
}
async function ensureTrainer(){
  if(!sb || !trainerUser) throw new Error("Você não está logado como treinador.");
  const {error} = await sb.from("trainers").upsert({id:trainerUser.id, name:"Ruan Pescari", cref:"043464-G/PR"});
  if(error) throw error;
  return true;
}
async function syncStudent(st, opts){
  opts=opts||{};
  if(!st) return false;
  if(!sb || !trainerUser){
    st.syncState="erro"; st.syncError="Você não está logado como treinador (ou a conexão não carregou). Entre como treinador e toque em 💾 Salvar no banco.";
    save(); if(!opts.silent) toast("⚠️ "+st.name+" NÃO salvou no banco: "+st.syncError);
    return false;
  }
  st.syncState="enviando"; st.syncError=""; save(); if(opts.render!==false) renderBackground();
  try{
    await ensureTrainer();
    const base = {trainer_id:trainerUser.id, name:st.name, access_code:st.code,
      division_name:st.divisionName||"", plan:st.plan||"", due_date:st.dueDate||null,
      goal:st.goal||"", restrictions:st.restrictions||"", cycle_start:st.cycleStart||null};
    if(isUuid(st.remoteId)){
      const {error} = await sb.from("students").update(base).eq("id", st.remoteId);
      if(error) throw error;
    } else {
      const {data,error} = await sb.from("students").insert(base).select("id").single();
      if(error) throw error;
      st.remoteId = data.id;
    }
    // Dias e exercícios (upsert por remoteId; apaga os removidos)
    const {data:remoteDays} = await sb.from("workout_days").select("id").eq("student_id", st.remoteId);
    const keepDays = new Set();
    for(let di=0; di<st.days.length; di++){
      const day = st.days[di];
      if(isUuid(day.remoteId)){
        const {error} = await sb.from("workout_days").update({name:day.name, position:di}).eq("id", day.remoteId);
        if(error) throw error;
      } else {
        const {data,error} = await sb.from("workout_days").insert({student_id:st.remoteId, name:day.name, position:di}).select("id").single();
        if(error) throw error;
        day.remoteId = data.id;
      }
      keepDays.add(day.remoteId);
      const {data:remoteEx} = await sb.from("exercises").select("id").eq("day_id", day.remoteId);
      const keepEx = new Set();
      for(let ei=0; ei<day.exercises.length; ei++){
        const e = day.exercises[ei];
        const row = {day_id:day.remoteId, name:e.name, muscle_group:e.group||"Outro", method:e.method||"Séries fixas",
          sets:e.sets||3, rep_range:String(e.reps||"8-12"), rest_seconds:e.rest||90, video_url:e.video||"", notes:e.notes||"", position:ei};
        if(isUuid(e.remoteId)){
          const {error} = await sb.from("exercises").update(row).eq("id", e.remoteId);
          if(error) throw error;
        } else {
          const {data,error} = await sb.from("exercises").insert(row).select("id").single();
          if(error) throw error;
          e.remoteId = data.id;
        }
        keepEx.add(e.remoteId);
      }
      for(const re of (remoteEx||[])) if(!keepEx.has(re.id)) await sb.from("exercises").delete().eq("id", re.id);
    }
    for(const rd of (remoteDays||[])) if(!keepDays.has(rd.id)) await sb.from("workout_days").delete().eq("id", rd.id);
    const weekRemote = (st.week||[]).map(id=>{ const d=st.days.find(x=>x.id===id); return d && isUuid(d.remoteId) ? d.remoteId : null; });
    while(weekRemote.length<7) weekRemote.push(null);
    const {error:wErr} = await sb.from("students").update({week_schedule:weekRemote.slice(0,7)}).eq("id", st.remoteId);
    if(wErr) throw wErr;
    // Anamnese (coluna criada por supabase/avaliacoes.sql). Se ainda não rodou,
    // o resto já salvou: avisa sem marcar o aluno como não salvo.
    st.anamnesisSyncError="";
    if(st.anamnesis && Object.keys(st.anamnesis).length){
      const {error:aErr} = await sb.from("students").update({anamnesis:st.anamnesis}).eq("id", st.remoteId);
      if(aErr){
        st.anamnesisSyncError=faltaSchemaBanco(aErr,["anamnesis"])
          ? "a anamnese não salvou: rode supabase/avaliacoes.sql no Supabase."
          : "a anamnese não salvou: "+traduzErroSync(aErr);
        if(!opts.silent) toast("⚠️ Treino salvo, mas "+st.anamnesisSyncError);
        console.warn("anamnesis", aErr);
      }
    }
    st.billingSyncError="";
    if(st.billing && Object.keys(st.billing).length){
      const {error:bErr} = await sb.from("students").update({billing:st.billing}).eq("id", st.remoteId);
      if(bErr){
        st.billingSyncError=faltaSchemaBanco(bErr,["billing"])
          ? "a cobrança não salvou: rode supabase/melhorias.sql no Supabase."
          : "a cobrança não salvou: "+traduzErroSync(bErr);
        if(!opts.silent) toast("⚠️ Treino salvo, mas "+st.billingSyncError);
        console.warn("billing", bErr);
      }
    }
    st.syncState="ok"; st.syncError=""; st.syncedAt=new Date().toISOString(); st.syncedHash=studentFingerprint(st);
    save(); if(opts.render!==false) renderBackground();
    if(!opts.silent) toast("✅ "+st.name+" salvo no banco. Já pode enviar o convite.");
    return true;
  }catch(err){
    console.warn("syncStudent", err);
    st.syncState="erro"; st.syncError=traduzErroSync(err); save();
    if(opts.render!==false) renderBackground();
    if(!opts.silent) toast("⚠️ "+st.name+" NÃO salvou no banco: "+st.syncError);
    return false;
  }
}
/* Ícone 💾 Salvar no banco por aluno: estado + sincronização completa na hora */
function studentFingerprint(st){
  return JSON.stringify({name:st.name,code:st.code,divisionName:st.divisionName||"",plan:st.plan||"",
    dueDate:st.dueDate||"",goal:st.goal||"",restrictions:st.restrictions||"",cycleStart:st.cycleStart||"",billing:st.billing||{},
    anamnesis:st.anamnesis||{},week:st.week||[],
    days:(st.days||[]).map(d=>({name:d.name,exercises:(d.exercises||[]).map(e=>({name:e.name,group:e.group||"",
      method:e.method||"",sets:e.sets,reps:String(e.reps||""),rest:e.rest,video:e.video||"",notes:e.notes||""}))}))});
}
function pendingAssessmentsOf(st){
  return (DB.assessments||[]).filter(x=>(x.studentId===st.id || (x.studentCode && x.studentCode===st.code))
    && (!isUuid(x.remoteId) || x.syncState==="erro" || x.syncState==="pendente"));
}
function pendingPhotosOf(st){
  return (DB.photos||[]).filter(x=>(x.studentId===st.id || (x.studentCode && x.studentCode===st.code))
    && (!isUuid(x.remoteId) || x.syncState==="erro" || x.syncState==="pendente"));
}
function studentSaveState(st){
  if(!st) return "pendente";
  if(st.syncState==="enviando") return "enviando";
  const pending=pendingAssessmentsOf(st);
  const pendingPhotos=pendingPhotosOf(st);
  if(st.syncState==="erro" || st.anamnesisSyncError || st.billingSyncError || pending.some(x=>x.syncState==="erro") || pendingPhotos.some(x=>x.syncState==="erro")) return "erro";
  if(!isUuid(st.remoteId) || pending.length || pendingPhotos.length) return "pendente";
  if(st.syncedHash && st.syncedHash!==studentFingerprint(st)) return "pendente";
  return "salvo";
}
async function saveStudentToDb(st){
  if(!st) return false;
  if(st.syncState==="enviando"){ toast("⏳ "+st.name+" já está salvando no banco..."); return false; }
  if(studentSaveState(st)==="salvo"){ toast("✅ "+st.name+" já está salvo no banco."); return true; }
  const pending=pendingAssessmentsOf(st);
  const okStudent=await syncStudent(st,{silent:true});
  if(!okStudent){ render(); toast("⚠️ "+st.name+" NÃO salvou no banco: "+(st.syncError||"erro desconhecido")); return false; }
  let failed=0, firstError="";
  for(const x of pending){
    const ok=await syncAssessment(st,x,{silent:true});
    if(!ok){ failed++; if(!firstError) firstError=x.syncError||""; }
  }
  let failedPhotos=0, firstPhotoError="";
  for(const x of pendingPhotosOf(st)){
    const ok=await syncPhoto(st,x,{silent:true});
    if(!ok){ failedPhotos++; if(!firstPhotoError) firstPhotoError=x.syncError||""; }
  }
  save(); render();
  if(st.anamnesisSyncError){
    toast("⚠️ "+st.name+": treino salvo, mas "+st.anamnesisSyncError); return false;
  }
  if(failed){
    toast("⚠️ "+st.name+": treino salvo, mas "+failed+" avaliação(ões) não salvaram"+(firstError?": "+firstError:"."));
    return false;
  }
  if(st.billingSyncError){
    toast("⚠️ "+st.name+": treino salvo, mas "+st.billingSyncError); return false;
  }
  if(failedPhotos){
    toast("⚠️ "+st.name+": treino salvo, mas "+failedPhotos+" foto(s) não salvaram"+(firstPhotoError?": "+firstPhotoError:"."));
    return false;
  }
  toast("✅ "+st.name+" salvo no banco.");
  return true;
}
function saveDbButton(s){
  const state=studentSaveState(s);
  const map={salvo:["✅","Salvo","is-saved","já salvo no banco"],
    enviando:["⏳","Salvando","is-saving","salvando no banco"],
    erro:["⚠️","Salvar","is-error","não salvou — toque para salvar no banco"],
    pendente:["💾","Salvar","is-pending","toque para salvar no banco"]};
  const [icon,label,cls,desc]=map[state];
  return `<button class="btn shortcut save-db ${cls}" data-save-db="${s.id}" ${state==="enviando"?"disabled":""} aria-label="Salvar ${esc(s.name)} no banco (${desc})" title="Salvar no banco"><span aria-hidden="true">${icon}</span>${label}</button>`;
}
function bindSaveDbButtons(){
  document.querySelectorAll("[data-save-db]").forEach(b=>b.onclick=async ev=>{
    ev.stopPropagation();
    const s=DB.students.find(x=>x.id===b.dataset.saveDb); if(!s) return;
    b.disabled=true; b.innerHTML='<span aria-hidden="true">⏳</span>Salvando';
    await saveStudentToDb(s);
  });
}
async function syncPendingStudents(){
  if(!sb || !trainerUser) return;
  for(const st of DB.students){
    if(!isUuid(st.remoteId) || st.syncState==="erro") await syncStudent(st,{silent:true});
  }
  renderBackground();
}
async function loadRemoteStudents(){
  if(!sb || !trainerUser) return;
  try{ await ensureTrainer(); }catch(e){ toast("⚠️ Não acessou o banco: "+traduzErroSync(e)); return; }
  try{
    const {data:trainerRow}=await sb.from("trainers").select("whatsapp_group_url").eq("id",trainerUser.id).maybeSingle();
    if(trainerRow && trainerRow.whatsapp_group_url!==undefined){
      DB.settings=DB.settings||{}; if(trainerRow.whatsapp_group_url){ DB.settings.whatsappGroupUrl=trainerRow.whatsapp_group_url; DB.settings.whatsappGroupDisabled=false; }
    }
  }catch(e){ console.warn("whatsappGroup load",e); }
  const {data:students,error} = await sb.from("students").select("*").eq("trainer_id", trainerUser.id).order("created_at");
  if(error){ toast("⚠️ Não carregou alunos do banco: "+error.message); return; }
  if(!students || !students.length){ await syncPendingStudents(); return; } // banco vazio: envia alunos locais pendentes
  const ids = students.map(x=>x.id);
  const [{data:days},{data:logs},{data:sessions},{data:checkins},{data:habits},{data:comments},{data:chatMsgs},{data:assessments},{data:photos}] = await Promise.all([
    sb.from("workout_days").select("*").in("student_id", ids).order("position"),
    sb.from("set_logs").select("*").in("student_id", ids).order("log_date"),
    sb.from("workout_sessions").select("*").in("student_id", ids).order("session_date"),
    sb.from("checkins").select("*").in("student_id", ids).order("checkin_date"),
    sb.from("daily_habits").select("*").in("student_id", ids).order("habit_date"),
    sb.from("exercise_comments").select("*").in("student_id", ids).order("created_at"),
    sb.from("messages").select("*").in("student_id", ids).order("created_at"),
    sb.from("assessments").select("*").in("student_id", ids).order("assessed_at"),
    sb.from("progress_photos").select("*").in("student_id", ids).order("photo_date"),
  ]);
  const dayIds = (days||[]).map(d=>d.id);
  const {data:exercises} = dayIds.length ? await sb.from("exercises").select("*").in("day_id", dayIds).order("position") : {data:[]};
  const localIdByRemote = {};
  const localOnly = DB.students.filter(x=>!isUuid(x.remoteId) && !students.some(rs=>rs.access_code===x.code));
  /* Preserva o id local de cada aluno entre recarregamentos: gerar um id novo
     a cada polling fazia currentStudentId apontar para ninguém e a tela
     caía em "Nenhum aluno" no meio da edição. Aluno com edição ainda não
     salva no banco mantém a versão local (não é sobrescrito pelo refresh). */
  const prevByRemote={}, prevByCode={};
  DB.students.forEach(x=>{ if(isUuid(x.remoteId)) prevByRemote[x.remoteId]=x; if(x.code) prevByCode[x.code]=x; });
  const prevLogs=DB.logs||[], prevSessions=DB.sessions||[], prevCheckins=DB.checkins||[],
        prevHabits=DB.habits||[], prevComments=DB.comments||[];
  DB.students = students.map(rs=>{
    const prev = prevByRemote[rs.id] || prevByCode[rs.access_code];
    const localId = prev ? prev.id : uid(); localIdByRemote[rs.id]=localId;
    if(prev && studentSaveState(prev)!=="salvo"){ prev.remoteId=rs.id; return prev; }
    const myDays = (days||[]).filter(d=>d.student_id===rs.id).map(rd=>({
      id:rd.id, remoteId:rd.id, name:rd.name,
      exercises:(exercises||[]).filter(e=>e.day_id===rd.id).map(re=>({id:re.id, remoteId:re.id, name:re.name, group:re.muscle_group,
        sets:re.sets, reps:re.rep_range, rest:re.rest_seconds, method:re.method, video:re.video_url||"", notes:re.notes||""}))
    }));
    const fresh={id:localId, remoteId:rs.id, name:rs.name, code:rs.access_code, divisionName:rs.division_name||"",
      days:myDays, week:Array.isArray(rs.week_schedule)?rs.week_schedule:[null,null,null,null,null,null,null],
      plan:rs.plan||"", dueDate:rs.due_date||"", goal:rs.goal||"", restrictions:rs.restrictions||"", cycleStart:rs.cycle_start||"", anamnesis:rs.anamnesis||{}, billing:Object.assign({block:false,amount:"",cycleMonths:1,payLink:"",lastPaidAt:"",history:[]},rs.billing||{}), syncState:"ok", syncError:""};
    fresh.syncedHash=studentFingerprint(fresh);
    if(prev && prev.syncedAt) fresh.syncedAt=prev.syncedAt;
    return fresh;
  }).concat(localOnly);
  if(!DB.students.some(x=>x.id===currentStudentId))
    currentStudentId = DB.students[0] ? DB.students[0].id : null;
  const exLocal = id=>id; // ids de exercício remotos são os ids locais
  const studentIdsNow=new Set(DB.students.map(x=>x.id));
  const keepLocal=(arr,keyFn,remoteArr)=>{
    const keys=new Set(remoteArr.map(keyFn));
    return (arr||[]).filter(x=>!isUuid(x.id) && studentIdsNow.has(x.studentId) && !keys.has(keyFn(x)));
  };
  DB.logs = (logs||[]).map(l=>({id:l.id, studentId:localIdByRemote[l.student_id], exerciseId:exLocal(l.exercise_id),
    exerciseName:l.exercise_name, group:l.muscle_group, date:l.log_date, setIndex:l.set_index,
    load:+l.load_kg, reps:l.reps, rir:l.rir}));
  DB.logs = DB.logs.concat(keepLocal(prevLogs,x=>x.studentId+"|"+(x.exerciseId||x.exerciseName)+"|"+x.date+"|"+x.setIndex,DB.logs));
  DB.sessions = (sessions||[]).map(x=>({id:x.id, studentId:localIdByRemote[x.student_id], date:x.session_date, dayName:x.day_name, comment:x.comment||""}));
  DB.sessions = DB.sessions.concat(keepLocal(prevSessions,x=>x.studentId+"|"+x.date,DB.sessions));
  DB.checkins = (checkins||[]).map(c=>({id:c.id, studentId:localIdByRemote[c.student_id], date:c.checkin_date,
    weight:c.weight_kg, pain:c.muscle_pain, joint:c.joint_pain, sleep:c.sleep_score, thigh:c.thigh_cm, hip:c.hip_cm, waist:c.waist_cm, fat:c.body_fat_pct}));
  DB.checkins = DB.checkins.concat(keepLocal(prevCheckins,x=>x.studentId+"|"+x.date,DB.checkins));
  DB.habits = (habits||[]).map(h=>({id:h.id, studentId:localIdByRemote[h.student_id], date:h.habit_date,
    cardio:h.cardio_min, steps:h.steps, water:h.water_cups, sleepH:h.sleep_hours}));
  DB.habits = DB.habits.concat(keepLocal(prevHabits,x=>x.studentId+"|"+x.date,DB.habits));
  DB.comments = (comments||[]).map(c=>({id:c.id, studentId:localIdByRemote[c.student_id], exerciseId:c.exercise_id,
    author:c.author, text:c.body, date:String(c.created_at||"").slice(0,10)}));
  DB.comments = DB.comments.concat(keepLocal(prevComments,x=>x.id,DB.comments));
  if(chatMsgs) DB.messages = chatMsgs.map(m=>({id:m.id, studentId:localIdByRemote[m.student_id], sender:m.sender,
    body:m.body, createdAt:m.created_at, readAt:m.read_at||null}));
  if(assessments){
    const pendingLocal=(DB.assessments||[]).filter(x=>x.syncState==="erro" &&
      !assessments.some(r=>r.id===x.remoteId));
    DB.assessments = assessments.map(r=>assessmentFromRemote(r, localIdByRemote[r.student_id]))
      .concat(pendingLocal.map(x=>({...x, studentId:(DB.students.find(y=>y.code===x.studentCode)||{}).id||x.studentId})));
  }
  if(photos){
    const pendingLocalPhotos=(DB.photos||[]).filter(x=>(x.syncState==="erro"||x.syncState==="pendente") && !photos.some(r=>r.id===x.remoteId));
    DB.photos = photos.filter(r=>r.data_url).map(r=>({id:r.id, remoteId:r.id, studentId:localIdByRemote[r.student_id],
      date:r.photo_date, dataUrl:r.data_url, label:r.label||"", syncState:"ok"}))
      .concat(pendingLocalPhotos.map(x=>({...x, studentId:(DB.students.find(y=>y.code===x.studentCode)||{}).id||x.studentId})));
  }
  save();
  await loadVideoLibrary();
  await syncPendingStudents();
}
async function syncSetLog(st, e, si, load, reps, rir){
  if(!sb) return;
  try{
    if(session && session.role==="student"){
      const {data,error} = await sb.rpc("student_save_log",{p_code:st.code, p_exercise_id:isUuid(e.remoteId||e.id)?(e.remoteId||e.id):null,
        p_exercise_name:e.name, p_group:e.group, p_set_index:si, p_load:load, p_reps:reps, p_rir:rir});
      if(error || data===false) toast("⚠️ Série salva no aparelho, mas não sincronizou.");
    } else if(trainerUser && isUuid(st.remoteId)){
      const {error} = await sb.from("set_logs").upsert(
        {student_id:st.remoteId, exercise_id:isUuid(e.remoteId||e.id)?(e.remoteId||e.id):null, exercise_name:e.name,
         muscle_group:e.group, log_date:todayISO(), set_index:si, load_kg:load, reps, rir},
        {onConflict:"student_id,exercise_id,log_date,set_index"});
      if(error) toast("⚠️ Série salva no aparelho, mas não sincronizou.");
    }
  }catch(err){ console.warn("syncSetLog", err); }
}
async function syncDeleteSetLog(st, e, si){
  if(!sb) return;
  try{
    if(session && session.role==="student"){
      const {data,error} = await sb.rpc("student_delete_log",{p_code:st.code,
        p_exercise_id:isUuid(e.remoteId||e.id)?(e.remoteId||e.id):null,
        p_exercise_name:e.name, p_set_index:si});
      if(error || data===false) toast("⚠️ Série desfeita no aparelho, mas não sincronizou.");
    } else if(trainerUser && isUuid(st.remoteId)){
      let q=sb.from("set_logs").delete()
        .eq("student_id",st.remoteId).eq("log_date",todayISO()).eq("set_index",si);
      q=isUuid(e.remoteId||e.id)?q.eq("exercise_id",e.remoteId||e.id):q.eq("exercise_name",e.name);
      const {error} = await q;
      if(error) toast("⚠️ Série desfeita no aparelho, mas não sincronizou.");
    }
  }catch(err){ console.warn("syncDeleteSetLog", err); }
}
async function syncSession(st, dayName, comment){
  if(!sb || !trainerUser || !isUuid(st.remoteId)) return;
  const {error} = await sb.from("workout_sessions").upsert(
    {student_id:st.remoteId, session_date:todayISO(), day_name:dayName, comment},
    {onConflict:"student_id,session_date"});
  if(error) console.warn("syncSession", error);
}

/* ---------- Login ---------- */
function showLoginMsg(text, kind){
  const el=$("#loginMsg"); if(!el) return;
  el.textContent=text;
  el.className="msg"+(kind?" "+kind:"");
  if(text){ try{ el.scrollIntoView({behavior:"smooth", block:"center"}); }catch(e){} }
}
function traduzErroLogin(error){
  const code=(error && (error.code||error.error_code))||"";
  const msg=String((error && error.message)||error||"");
  if(code==="invalid_credentials"||/invalid login credentials/i.test(msg))
    return "E-mail ou senha incorretos. Confira se a senha é a mesma que você criou para o usuário no Supabase (Authentication → Users) e tente de novo.";
  if(code==="email_not_confirmed"||/email not confirmed/i.test(msg))
    return "Seu e-mail ainda não foi confirmado no Supabase. Abra Authentication → Users, toque no seu usuário e confirme o e-mail (ou recrie o usuário marcando Auto Confirm).";
  if(/rate limit|too many/i.test(msg))
    return "Muitas tentativas seguidas. Aguarde alguns minutos e tente novamente.";
  if(/fetch|network|failed to fetch|load failed/i.test(msg))
    return "Falha de conexão ao falar com o servidor. Confira sua internet, feche e abra o link de novo — se abriu pelo Instagram, abra no Safari/Chrome.";
  return "Não entrou: "+msg;
}
const comTimeout = (p, ms) => Promise.race([p, new Promise((_,rej)=>setTimeout(()=>rej(new Error("Tempo esgotado. Confira sua internet e tente de novo.")), ms))]);
$("#demoBtn").onclick = () => enter({role:"trainer"});
$("#trainerLoginBtn").onclick = async () => {
  const btn=$("#trainerLoginBtn");
  showLoginMsg("Entrando, aguarde..."); // feedback síncrono imediato, antes de qualquer await
  const email=$("#trainerEmail").value.trim(), pass=$("#trainerPass").value;
  if(!email || !pass){ showLoginMsg("Preencha o e-mail e a senha do treinador para entrar.", "err"); return; }
  if(!sb){ showLoginMsg("Não consegui carregar a conexão com o servidor. Feche e abra o link de novo — se abriu pelo Instagram, abra no Safari/Chrome.", "err"); return; }
  btn.disabled=true; const rotulo=btn.textContent; btn.textContent="Entrando...";
  showLoginMsg("Entrando, aguarde...");
  try{
    const {data,error} = await comTimeout(sb.auth.signInWithPassword({email,password:pass}), 20000);
    if(error){ showLoginMsg(traduzErroLogin(error), "err"); return; }
    trainerUser = data.user;
    showLoginMsg("Login feito! Carregando alunos...", "ok");
    try{ await comTimeout(loadRemoteStudents(), 20000); }
    catch(e){ console.warn("loadRemoteStudents", e); }
    enter({role:"trainer"});
  }catch(e){
    showLoginMsg(traduzErroLogin(e), "err");
  }finally{
    btn.disabled=false; btn.textContent=rotulo;
  }
};
/* ---------- Convite por link (aluno entra direto, sem digitar nada) ---------- */
function inviteLinkFor(s){
  try{
    const u=new URL(location.href);
    u.search=""; u.hash="";
    u.pathname=u.pathname.replace(/index\.html$/,""); // convite limpo na raiz ou em subpasta (GitHub Pages)
    u.searchParams.set("aluno", s.code);
    return u.toString();
  }catch(e){
    return location.href.split(/[?#]/)[0]+"?aluno="+encodeURIComponent(s.code);
  }
}
function inviteMessageFor(s){
  return `Olá, ${s.name}! Aqui é o Ruan, do Método R. 💪\n\nPreparei seu treino no App de Treinamento Método R. É só tocar neste link que ele abre direto no seu treino, sem digitar nada:\n${inviteLinkFor(s)}\n\nGuarde este link: ele é só seu, não compartilhe.\n\nDepois de abrir, para deixar o app na tela inicial:\n📱 iPhone: abra no Safari, toque em Compartilhar e depois em “Adicionar à Tela de Início”.\n📱 Android: abra no Chrome, toque no menu (⋮) e depois em “Adicionar à tela inicial” ou “Instalar app”.\n\nQualquer dúvida na execução, me chama por aqui. Bora treinar! 🔥`;
}
function studentSavedInDb(s){ return !!s && isUuid(s.remoteId) && s.syncState!=="erro"; }
async function enviarConvite(s){
  if(!s) return;
  if(sb && !trainerUser){
    alert("⚠️ Você está na demonstração local.\n\nEntre como treinador (e-mail e senha) para o aluno salvar no banco e o link de convite abrir no celular dele.");
    return;
  }
  if(sb && !studentSavedInDb(s)){
    if(s.syncState==="enviando"){ toast("⏳ Aguarde "+s.name+" terminar de salvar no banco..."); return; }
    toast("⏳ Salvando "+s.name+" no banco antes de enviar o convite...");
    const ok = await syncStudent(s,{silent:true});
    if(!ok || !studentSavedInDb(s)){
      alert("⚠️ "+s.name+" ainda NÃO salvou no banco, então o link de convite não abriria no celular do aluno.\n\n"+(s.syncError||"")+"\n\nToque em 💾 Salvar no banco no aluno e só envie o convite quando aparecer “✅ Salvo”.");
      render();
      return;
    }
    toast("✅ Salvo no banco. Agora é só enviar o convite.");
  }
  const text=inviteMessageFor(s);
  if(navigator.share){
    try{ await navigator.share({title:"Treino Método R", text}); return; }
    catch(e){ if(e && e.name==="AbortError") return; }
  }
  try{
    await navigator.clipboard.writeText(text);
    toast("📋 Convite copiado! Cole no WhatsApp do aluno.");
  }catch(e){
    prompt("Convite pronto — copie e envie no WhatsApp:", text);
  }
}
async function entrarComoAluno(rawCode, viaConvite){
  const abrirCodigoManual=()=>{ const d=$("#codeDetails"); if(d) d.open=true; };
  const code=String(rawCode||"").trim().toUpperCase();
  if(!code){
    abrirCodigoManual(); showLoginMsg(viaConvite ? "Este link de convite está incompleto. Peça um novo link ao Ruan." : "Digite seu código de acesso para entrar.", "err");
    return false;
  }
  showLoginMsg(viaConvite ? "Abrindo seu treino pelo convite, aguarde..." : "Procurando seu treino, aguarde...");
  if(sb){
    try{
      const {data,error} = await comTimeout(sb.rpc("student_by_code",{p_code:code}), 20000);
      if(error || !data){
        abrirCodigoManual(); showLoginMsg(viaConvite ? "Este convite não abriu seu treino. Peça um novo link ao Ruan — ou digite seu código abaixo." : "Código não encontrado. Confira o código com o Ruan e tente de novo.", "err");
        return false;
      }
      let st = DB.students.find(s=>s.code===code);
      if(!st){ st = {...makeStudent(data.name||"Aluno", null), code}; DB.students.push(st); }
      st.remoteId = data.id; st.name = data.name||st.name;
      st.syncState="ok"; st.syncError="";
      st.divisionName = data.division_name||""; st.plan = data.plan||""; st.dueDate = data.due_date||"";
      if(data.billing) st.billing=Object.assign({block:false,amount:"",cycleMonths:1,payLink:"",lastPaidAt:"",history:[]},data.billing);
      if(data.whatsapp_group_url!==undefined){ DB.settings=DB.settings||{}; if(data.whatsapp_group_url){ DB.settings.whatsappGroupUrl=data.whatsapp_group_url; DB.settings.whatsappGroupDisabled=false; } }
      if(data.anamnesis) st.anamnesis=data.anamnesis;
      if(data.goal) st.goal=data.goal; if(data.restrictions) st.restrictions=data.restrictions;
      st.days = (data.days||[]).map(d=>({id:d.id, remoteId:d.id, name:d.name,
        exercises:(d.exercises||[]).map(e=>({id:e.id, remoteId:e.id, name:e.name, group:e.muscle_group,
          sets:e.sets, reps:e.rep_range, rest:e.rest_seconds, method:e.method, video:e.video_url||"", notes:e.notes||""}))}));
      st.week = Array.isArray(data.week_schedule) ? data.week_schedule : [null,null,null,null,null,null,null];
      try{ localStorage.setItem("metodoRinviteCode", code); }catch(e){}
      save();
      enter({role:"student", studentId:st.id});
      refreshChat(st,true).then(()=>{ if(session && session.role==="student") renderBackground(); });
      refreshStudentAssessments(st);
      refreshPhotos(st);
      return true;
    }catch(e){
      showLoginMsg("Falha de conexão ao abrir seu treino. Confira sua internet e abra o link de novo — se abriu pelo WhatsApp/Instagram, abra no Safari/Chrome.", "err");
      return false;
    }
  }
  const st = DB.students.find(s=>s.code===code);
  if(!st){
    abrirCodigoManual(); showLoginMsg(viaConvite ? "Este convite não abriu seu treino nesta demonstração. Peça um novo link ao Ruan." : "Código não encontrado nesta demonstração. Código da aluna exemplo: "+DB.students[0].code, "err");
    return false;
  }
  try{ localStorage.setItem("metodoRinviteCode", code); }catch(e){}
  enter({role:"student", studentId:st.id});
  return true;
}
$("#studentLoginBtn").onclick = () => entrarComoAluno($("#studentCode").value, false);
const notifBtnEl=$("#notifBtn"); if(notifBtnEl) notifBtnEl.onclick=()=>toggleNotifPanel();
$("#logoutBtn").onclick = () => {
  session=null; trainerUser=null; clearInterval(notifPollTimer); notifBaselineDone=false;
  const np=$("#notifPanel"); if(np) np.classList.add("hidden"); renderNotifBadge();
  try{ localStorage.removeItem("metodoRinviteCode"); }catch(e){}
  try{ const u=new URL(location.href); u.searchParams.delete("aluno"); history.replaceState(null,"",u.toString()); }catch(e){}
  if(sb) sb.auth.signOut();
  $("#mainView").classList.add("hidden"); $("#loginView").classList.remove("hidden"); $("#logoutBtn").classList.add("hidden"); $("#roleLabel").textContent="Acesso";
};
function enter(sess){
  execState=null; execCommentPrefill="";
  session=sess;
  currentStudentId = sess.role==="student" ? sess.studentId : (DB.students[0] && DB.students[0].id);
  $("#loginView").classList.add("hidden"); $("#mainView").classList.remove("hidden"); $("#logoutBtn").classList.remove("hidden");
  $("#roleLabel").textContent = sess.role==="trainer" ? "Treinador" : "Aluno";
  currentTab = sess.role==="trainer" ? "painel" : "treino";
  render();
  startNotifPolling();
  subscribePushIfConfigured();
}

/* ---------- PWA install ---------- */
let deferredInstall=null;
window.addEventListener("beforeinstallprompt", e=>{ e.preventDefault(); deferredInstall=e; });
$("#installBtn").onclick = async () => {
  if(deferredInstall){ deferredInstall.prompt(); await deferredInstall.userChoice; deferredInstall=null; return; }
  alert("Para colocar na tela inicial:\n\niPhone (Safari): Compartilhar → Adicionar à Tela de Início → Adicionar.\nAndroid (Chrome): menu ⋮ → Adicionar à tela inicial / Instalar app.\n\nSe abriu dentro do Instagram/Facebook, abra o link no Safari ou Chrome primeiro.");
};
if("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(()=>{});

/* ---------- Timer: cronômetro grande no meio da tela ---------- */
let timerInt=null, timerLeft=0, timerTotal=0;
function fmtTimer(sec){ return Math.floor(sec/60)+":"+String(sec%60).padStart(2,"0"); }
function drawTimer(){
  $("#timerText").textContent=fmtTimer(Math.max(0,timerLeft));
  const pct=timerTotal>0?Math.max(0,Math.min(100,timerLeft/timerTotal*100)):0;
  const bar=$("#timerProgress"); if(bar) bar.style.width=pct+"%";
}
function closeTimer(){
  clearInterval(timerInt); timerInt=null;
  $("#timerBar").classList.add("hidden");
  $("#timerBar").classList.remove("done");
}
function startTimer(sec,label){
  clearInterval(timerInt);
  timerLeft=Math.max(0,Math.round(sec)||0); timerTotal=timerLeft;
  const bar=$("#timerBar");
  bar.classList.remove("hidden","done");
  bar.classList.remove("pop"); void bar.offsetWidth; bar.classList.add("pop");
  $("#timerLabel").textContent=label||"⏱ Descanso";
  drawTimer();
  if(timerLeft<=0){ finishTimer(); return; }
  timerInt=setInterval(()=>{
    timerLeft--;
    if(timerLeft<=0){ finishTimer(); return; }
    drawTimer();
  },1000);
}
function finishTimer(){
  clearInterval(timerInt); timerInt=null; timerLeft=0; drawTimer();
  const bar=$("#timerBar"); bar.classList.add("done");
  $("#timerLabel").textContent="Bora! Próxima série 💪";
  $("#timerText").textContent="0:00";
  if(navigator.vibrate) navigator.vibrate([200,100,200]);
  toast("⏱ Descanso acabou — bora pra próxima série 💪");
  setTimeout(()=>{ if(!timerInt) closeTimer(); },3000);
}
$("#timerStop").onclick=()=>closeTimer();
$("#timerPlus").onclick=()=>{
  if(!timerInt && timerLeft<=0){ startTimer(15); return; }
  timerLeft+=15; timerTotal=Math.max(timerTotal,timerLeft);
  $("#timerBar").classList.remove("done");
  drawTimer();
};


/* Grupo de dúvidas no WhatsApp: link padrão em config.js (aluno já vê o
   botão sem o treinador colar nada); se o treinador colar outro link nas
   configurações, o colado prevalece e sincroniza em
   trainers.whatsapp_group_url, chegando ao aluno pelo student_by_code.
   Apagar o campo e salvar desativa o botão neste aparelho. */
function whatsappGroupUrl(){
  if(DB.settings&&DB.settings.whatsappGroupDisabled) return "";
  const custom=String((DB.settings&&DB.settings.whatsappGroupUrl)||"").trim();
  if(/^https:\/\/chat\.whatsapp\.com\/[A-Za-z0-9]+/.test(custom)) return custom;
  const padrao=String(CFG.whatsappGroupUrl||"").trim();
  return /^https:\/\/chat\.whatsapp\.com\/[A-Za-z0-9]+/.test(padrao)?padrao:"";
}
function whatsappGroupButtonHtml(){
  const u=whatsappGroupUrl();
  if(isTrainer()||!u) return "";
  return `<a class="btn whatsapp-group-btn" href="${esc(u)}" target="_blank" rel="noopener">💬 Grupo de dúvidas no WhatsApp</a>`;
}
async function syncWhatsappGroup(){
  if(!sb||!trainerUser) return true; // demonstração local
  try{
    await ensureTrainer();
    const {error}=await sb.from("trainers").update({whatsapp_group_url:whatsappGroupUrl()||null}).eq("id",trainerUser.id);
    if(error) throw error;
    return true;
  }catch(e){
    console.warn("whatsappGroup",e);
    toast(faltaSchemaBanco(e,["whatsapp_group_url"])
      ? "⚠️ Link salvo neste aparelho, mas não no banco: rode supabase/melhorias.sql no Supabase."
      : "⚠️ Link salvo neste aparelho, mas não no banco: "+traduzErroSync(e));
    return false;
  }
}
function whatsappSettingsHtml(){
  if(!isTrainer()) return "";
  const u=whatsappGroupUrl();
  return `<details class="card section"><summary>💬 Grupo de dúvidas no WhatsApp ${u?"· ativo":"· desativado"}</summary>
    <p class="muted">O grupo já está ativo para os alunos com o link padrão.
    Para trocar, cole outro link de convite aqui e salve — o colado prevalece.
    Para desativar o botão, apague o campo e salve.</p>
    <label>Link de convite do grupo<input id="whatsGroupUrl" value="${esc(u)}" placeholder="https://chat.whatsapp.com/..."></label>
    <div class="row"><button class="btn primary" id="saveWhatsGroup">Salvar link do grupo</button>
    ${u?`<a class="btn" href="${esc(u)}" target="_blank" rel="noopener">Testar link</a>`:""}</div>
  </details>`;
}
function bindWhatsappSettings(){
  const b=$("#saveWhatsGroup"); if(!b) return;
  b.onclick=async()=>{
    const v=$("#whatsGroupUrl").value.trim();
    if(v && !/^https:\/\/chat\.whatsapp\.com\/[A-Za-z0-9]+/.test(v)){
      toast("⚠️ Esse link não parece de grupo do WhatsApp (chat.whatsapp.com/...)."); return;
    }
    DB.settings=DB.settings||{}; DB.settings.whatsappGroupUrl=v;
    DB.settings.whatsappGroupDisabled=!v; save(); render();
    const ok=await syncWhatsappGroup();
    if(ok) toast(v?"💬 Grupo de dúvidas ativo para os alunos.":"Botão do grupo desativado.");
    render();
  };
}

/* ---------- Cobrança, notificações e fotos de evolução ---------- */
function billingOf(st){ st.billing=Object.assign({block:false,amount:"",cycleMonths:1,payLink:"",lastPaidAt:"",history:[]},st.billing||{}); return st.billing; }
function dueDays(st){
  if(!st || !st.dueDate) return null;
  const hoje=new Date(); hoje.setHours(12,0,0,0);
  return Math.round((new Date(st.dueDate+"T12:00")-hoje)/86400000);
}
function dataBR2(iso){ return iso?String(iso).slice(0,10).split("-").reverse().join("/"):""; }
function billingStatus(st){
  const d=dueDays(st);
  if(d===null) return {key:"sem",label:"sem vencimento",days:null};
  if(d<0) return {key:"vencido",label:"vencido há "+(-d)+" dia(s)",days:d};
  if(d===0) return {key:"hoje",label:"vence hoje",days:d};
  if(d<=7) return {key:"proximo",label:"vence em "+d+" dia(s)",days:d};
  return {key:"ok",label:"vence "+dataBR2(st.dueDate),days:d};
}
function isBlocked(st){
  return !!st && billingOf(st).block && dueDays(st)!==null && dueDays(st)<0;
}
function payLinkFor(st){ return (billingOf(st).payLink||"").trim() || CFG.paymentUrl || ""; }
function addMonthsISO(iso, months){
  const base=iso?new Date(iso+"T12:00"):new Date();
  const hoje=new Date(); hoje.setHours(12,0,0,0);
  const start=base>hoje?base:hoje;
  start.setMonth(start.getMonth()+Math.max(1,+months||1));
  return start.toISOString().slice(0,10);
}
function markPaid(st){
  const b=billingOf(st);
  b.lastPaidAt=todayISO();
  b.history=[{paidAt:todayISO(),plan:st.plan||"",amount:b.amount||"",previousDue:st.dueDate||""}].concat(b.history||[]).slice(0,24);
  st.dueDate=addMonthsISO(st.dueDate,b.cycleMonths);
  save();
}
function billingCardHtml(st){
  const b=billingOf(st), s=billingStatus(st);
  if(isTrainer()){
    return `<details class="card section" open><summary>💳 Plano e cobrança · ${esc(s.label)}</summary>
    <div class="grid">
      <label>Plano<input id="plan" value="${esc(st.plan)}" placeholder="Ex.: Online mensal"></label>
      <label>Valor (R$)<input id="billAmount" inputmode="decimal" value="${esc(b.amount)}" placeholder="Ex.: 200"></label>
      <label>Vencimento<input id="due" type="date" value="${esc(st.dueDate)}"></label>
      <label>Renova a cada<select id="billCycle">
        ${[1,3,6,12].map(m=>`<option value="${m}" ${+b.cycleMonths===m?"selected":""}>${m===1?"1 mês":m+" meses"}</option>`).join("")}
      </select></label>
    </div>
    <label>Link de pagamento deste aluno (opcional)<input id="billPayLink" value="${esc(b.payLink)}" placeholder="Vazio = site Método R (Pix/cartão)"></label>
    <label class="check-row"><input type="checkbox" id="billBlock" ${b.block?"checked":""}> Bloqueio suave após o vencimento (aluno vê aviso + pagar, sem treino)</label>
    <div class="row">
      <button class="btn primary" id="savePlan">Salvar cobrança</button>
      <button class="btn" id="markPaid">✅ Marcar como pago e renovar</button>
    </div>
    <p class="muted">${b.lastPaidAt?"Último pagamento: "+dataBR2(b.lastPaidAt)+" · ":""}Aviso automático 7 dias antes e no vencimento.</p>
    ${(b.history||[]).length?`<table>${b.history.slice(0,6).map(h=>`<tr><td>${dataBR2(h.paidAt)}</td><td>${esc(h.plan||"plano")}</td><td>${h.amount?"R$ "+esc(h.amount):"-"}</td></tr>`).join("")}</table>`:""}
    </details>`;
  }
  if(!st.plan && !st.dueDate) return "";
  return `<div class="card billing-card">
    <h2>💳 Meu plano</h2>
    <p>${esc(st.plan||"Método R")}${b.amount?" · R$ "+esc(b.amount):""}<br>
    <strong class="due-${s.key}">${esc(s.label)}${st.dueDate?" ("+dataBR2(st.dueDate)+")":""}</strong></p>
    ${s.days!==null&&s.days<=7?`<a class="btn primary big pay-btn" href="${esc(payLinkFor(st))}" target="_blank" rel="noopener">Pagar agora (Pix/cartão)</a>
    <p class="muted">Pagou? Me manda o comprovante no chat que eu renovo seu vencimento.</p>`:""}
  </div>`;
}
function bindBilling(st){
  const sp=$("#savePlan");
  if(sp) sp.onclick=()=>{
    st.plan=$("#plan").value.trim(); st.dueDate=$("#due").value;
    const b=billingOf(st);
    b.amount=$("#billAmount").value.trim(); b.cycleMonths=+$("#billCycle").value||1;
    b.payLink=$("#billPayLink").value.trim(); b.block=$("#billBlock").checked;
    save(); render(); syncStudent(st);
    toast("💳 Cobrança de "+st.name+" salva.");
  };
  const mp=$("#markPaid");
  if(mp) mp.onclick=async()=>{
    // Salva o que estiver na tela antes de renovar.
    if($("#plan")){ st.plan=$("#plan").value.trim(); st.dueDate=$("#due").value;
      const b=billingOf(st); b.amount=$("#billAmount").value.trim();
      b.cycleMonths=+$("#billCycle").value||1; b.payLink=$("#billPayLink").value.trim(); b.block=$("#billBlock").checked; }
    markPaid(st); render();
    toast("✅ "+st.name+" marcado como pago. Novo vencimento: "+dataBR2(st.dueDate)+".");
    await syncStudent(st,{silent:true});
    if(st.billingSyncError) toast("⚠️ Pago registrado no aparelho, mas "+st.billingSyncError);
    render();
  };
}

/* Notificações: dentro do app sempre; do navegador quando o aparelho permite.
   Push com o app fechado exige servidor de push (VAPID) — ver README. */
let knownMsgIds=new Set(), knownSessionIds=new Set(), notifPollTimer=null, notifBaselineDone=false;
function notifiedKeys(){
  try{ return new Set(JSON.parse(localStorage.getItem("metodoRnotified")||"[]")); }catch(e){ return new Set(); }
}
function markNotified(key){
  const set=notifiedKeys(); set.add(key);
  try{ localStorage.setItem("metodoRnotified", JSON.stringify([...set].slice(-300))); }catch(e){}
}
function browserNotify(title, body, key){
  if(notifiedKeys().has(key)) return;
  markNotified(key);
  try{
    if("Notification" in window && Notification.permission==="granted"){
      if(navigator.serviceWorker && navigator.serviceWorker.ready){
        navigator.serviceWorker.ready.then(reg=>reg.showNotification(title,{body,icon:"icons/icon.svg",tag:key})).catch(()=>{ try{ new Notification(title,{body}); }catch(e){} });
      } else new Notification(title,{body});
    }
  }catch(e){}
}
function collectAlerts(){
  const alerts=[];
  if(!session) return alerts;
  if(isTrainer()){
    DB.students.forEach(s=>{
      const unread=(DB.messages||[]).filter(m=>m.studentId===s.id&&m.sender==="student"&&!m.readAt).length;
      if(unread) alerts.push({key:"chat:"+s.id+":"+unread,icon:"💬",text:unread+" mensagem(ns) de "+s.name,tab:"chat",studentId:s.id});
      const st=billingStatus(s);
      if(st.days!==null&&st.days<=7) alerts.push({key:"due:"+s.id+":"+s.dueDate,icon:"💳",text:s.name+" "+st.label,tab:"acompanhamento",studentId:s.id});
    });
    const recent=(DB.sessions||[]).filter(x=>(Date.now()-new Date(x.date+"T12:00"))/86400000<=2)
      .sort((a,b)=>String(b.date).localeCompare(String(a.date))).slice(0,8);
    recent.forEach(x=>{
      const s=DB.students.find(y=>y.id===x.studentId); if(!s) return;
      alerts.push({key:"session:"+x.id,icon:"🏋️",text:s.name+" finalizou "+(x.dayName||"o treino")+" ("+dataBR2(x.date)+")",tab:"progresso",studentId:s.id});
    });
  } else {
    const st=student();
    if(st){
      const unread=(DB.messages||[]).filter(m=>m.studentId===st.id&&m.sender==="trainer"&&!m.readAt).length;
      if(unread) alerts.push({key:"chat:trainer:"+unread,icon:"💬",text:unread+" mensagem(ns) do Ruan",tab:"chat",studentId:st.id});
      const s=billingStatus(st);
      if(s.days!==null&&s.days<=7) alerts.push({key:"due:me:"+st.dueDate,icon:"💳",text:"Seu plano "+s.label,tab:"acompanhamento",studentId:st.id});
    }
  }
  return alerts;
}
function renderNotifBadge(){
  const btn=$("#notifBtn"); if(!btn) return;
  const n=session?collectAlerts().length:0;
  btn.innerHTML="🔔"+(n?` <span class="chat-badge">${n}</span>`:"");
  btn.classList.toggle("hidden",!session);
}
function toggleNotifPanel(force){
  const panel=$("#notifPanel"); if(!panel) return;
  const open=force!==undefined?force:panel.classList.contains("hidden");
  if(!open){ panel.classList.add("hidden"); return; }
  const alerts=collectAlerts();
  const perm=("Notification" in window)?Notification.permission:"unsupported";
  panel.innerHTML=`<div class="notif-head"><strong>🔔 Avisos</strong>
    <button class="btn small ghost" id="notifClose" aria-label="Fechar avisos">✕</button></div>
    ${alerts.length?alerts.map((a,i)=>`<button class="btn notif-item" data-alert="${i}">${a.icon} ${esc(a.text)}</button>`).join("")
      :'<p class="muted">Nenhum aviso agora.</p>'}
    ${perm==="default"?'<button class="btn primary" id="notifPerm">Ativar notificações do aparelho</button>':""}
    ${perm==="denied"?'<p class="muted">Notificações do aparelho bloqueadas no navegador; os avisos continuam aqui dentro do app.</p>':""}
    ${perm==="granted"?'<p class="muted">Notificações do aparelho ativadas (com o app aberto ou em segundo plano).</p>':""}`;
  panel.classList.remove("hidden");
  $("#notifClose").onclick=()=>panel.classList.add("hidden");
  panel.querySelectorAll("[data-alert]").forEach(b=>b.onclick=()=>{
    const a=alerts[+b.dataset.alert]; if(!a) return;
    if(a.studentId) currentStudentId=a.studentId;
    currentTab=a.tab; panel.classList.add("hidden"); render(); window.scrollTo(0,0);
  });
  const pb=$("#notifPerm");
  if(pb) pb.onclick=async()=>{
    try{ const r=await Notification.requestPermission();
      toast(r==="granted"?"🔔 Notificações ativadas.":"Notificações não ativadas; os avisos ficam dentro do app.");
      if(r==="granted") subscribePushIfConfigured();
    }catch(e){ toast("Este aparelho não liberou notificações; os avisos ficam dentro do app."); }
    toggleNotifPanel(true);
  };
}
/* Push real (app fechado): só assina se houver chave VAPID configurada em
   config.js e um servidor enviando. Sem isso, nada é prometido. */
async function subscribePushIfConfigured(){
  if(!CFG.vapidPublicKey || !("serviceWorker" in navigator) || !("PushManager" in window)) return false;
  try{
    const reg=await navigator.serviceWorker.ready;
    const key=Uint8Array.from(atob(CFG.vapidPublicKey.replace(/-/g,"+").replace(/_/g,"/")),c=>c.charCodeAt(0));
    const sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:key});
    if(sb && trainerUser) await sb.from("push_subscriptions").upsert({trainer_id:trainerUser.id,subscription:sub.toJSON()});
    else if(sb && student()) await sb.rpc("student_save_push",{p_code:student().code,p_subscription:sub.toJSON()});
    return true;
  }catch(e){ console.warn("push",e); return false; }
}
function snapshotKnown(){
  knownMsgIds=new Set((DB.messages||[]).map(m=>m.id));
  knownSessionIds=new Set((DB.sessions||[]).map(x=>x.id));
  notifBaselineDone=true;
}
function detectNewEvents(){
  if(!session || !notifBaselineDone) return;
  (DB.messages||[]).forEach(m=>{
    if(knownMsgIds.has(m.id)) return;
    knownMsgIds.add(m.id);
    const mine=isTrainer()?m.sender==="trainer":m.sender==="student";
    if(mine) return;
    const s=DB.students.find(x=>x.id===m.studentId);
    browserNotify("Método R 💬", isTrainer()?((s?s.name:"Aluno")+": "+m.body.slice(0,80)):("Ruan: "+m.body.slice(0,80)), "msg:"+m.id);
    toast("💬 Nova mensagem"+(isTrainer()&&s?" de "+s.name:" do Ruan")+".");
  });
  if(isTrainer()) (DB.sessions||[]).forEach(x=>{
    if(knownSessionIds.has(x.id)) return;
    knownSessionIds.add(x.id);
    const s=DB.students.find(y=>y.id===x.studentId);
    browserNotify("Método R 🏋️",(s?s.name:"Aluno")+" finalizou "+(x.dayName||"o treino")+".","session:"+x.id);
    toast("🏋️ "+(s?s.name:"Aluno")+" finalizou o treino.");
  });
  // Vencimento: avisa 1x por vencimento (7 dias antes e no dia/atrasado).
  collectAlerts().filter(a=>a.key.startsWith("due:")).forEach(a=>browserNotify("Método R 💳",a.text,a.key));
  renderNotifBadge();
}
/* Aluno sempre vê a versão salva pelo treinador: recarrega do banco ao abrir,
   ao voltar para o app e a cada minuto com o app aberto. */
async function refreshStudentData(){
  const st=student();
  if(!st || !sb || !session || session.role!=="student") return false;
  try{
    const {data,error}=await comTimeout(sb.rpc("student_by_code",{p_code:st.code}),20000);
    if(error||!data) return false;
    st.name=data.name||st.name; st.divisionName=data.division_name||"";
    st.plan=data.plan||""; st.dueDate=data.due_date||"";
    if(data.billing) st.billing=Object.assign({block:false,amount:"",cycleMonths:1,payLink:"",lastPaidAt:"",history:[]},data.billing);
    if(data.whatsapp_group_url!==undefined){ DB.settings=DB.settings||{}; if(data.whatsapp_group_url){ DB.settings.whatsappGroupUrl=data.whatsapp_group_url; DB.settings.whatsappGroupDisabled=false; } }
    if(data.anamnesis) st.anamnesis=data.anamnesis;
    if(data.goal) st.goal=data.goal; if(data.restrictions) st.restrictions=data.restrictions;
    st.days=(data.days||[]).map(d=>({id:d.id,remoteId:d.id,name:d.name,
      exercises:(d.exercises||[]).map(e=>({id:e.id,remoteId:e.id,name:e.name,group:e.muscle_group,
        sets:e.sets,reps:e.rep_range,rest:e.rest_seconds,method:e.method,video:e.video_url||"",notes:e.notes||""}))}));
    st.week=Array.isArray(data.week_schedule)?data.week_schedule:[null,null,null,null,null,null,null];
    save();
    await Promise.all([refreshChat(st,true),refreshStudentAssessments(st),refreshPhotos(st)]);
    return true;
  }catch(e){ console.warn("refreshStudentData",e); return false; }
}
async function pollNotifications(){
  if(!session || document.hidden) return;
  try{
    if(isTrainer() && sb && trainerUser) await loadRemoteStudents();
    else if(session.role==="student") await refreshStudentData();
  }catch(e){ console.warn("poll",e); }
  detectNewEvents();
  // Nunca re-renderiza por cima de edição em andamento (painel ⋮ aberto,
  // campo focado, texto não salvo, execução, cronômetro): adia o refresh.
  renderBackground();
}
function startNotifPolling(){
  clearInterval(notifPollTimer);
  snapshotKnown();
  renderNotifBadge();
  detectNewEvents();
  notifPollTimer=setInterval(pollNotifications,60000);
}
document.addEventListener("visibilitychange",()=>{
  if(!document.hidden && session) pollNotifications();
});

/* Fotos de evolução: comprimidas no aparelho e sincronizadas (antes/depois). */
let compareA=null, compareB=null;
function photosOf(st){
  return (DB.photos||[]).filter(p=>p.studentId===st.id||(p.studentCode&&p.studentCode===st.code))
    .sort((a,b)=>String(a.date).localeCompare(String(b.date)));
}
async function syncPhoto(st, photo, opts){
  opts=opts||{};
  if(!sb){ photo.syncState="ok"; save(); return true; } // demonstração local
  try{
    if(session && session.role==="student"){
      const {data,error}=await comTimeout(sb.rpc("student_save_photo",
        {p_code:st.code,p_date:photo.date,p_data_url:photo.dataUrl,p_label:photo.label||""}),30000);
      if(error||!data) throw error||new Error("student_save_photo retornou vazio");
      photo.remoteId=data; photo.id=data;
    } else if(trainerUser && isUuid(st.remoteId)){
      const row={student_id:st.remoteId,photo_date:photo.date,data_url:photo.dataUrl,label:photo.label||""};
      if(isUuid(photo.remoteId)){
        const {error}=await sb.from("progress_photos").update(row).eq("id",photo.remoteId);
        if(error) throw error;
      } else {
        const {data,error}=await sb.from("progress_photos").insert(row).select("id").single();
        if(error) throw error;
        photo.remoteId=data.id; photo.id=data.id;
      }
    } else throw new Error("Aluno ainda não salvo no banco.");
    photo.syncState="ok"; photo.syncError=""; photo.studentCode=st.code;
    save(); return true;
  }catch(e){
    console.warn("syncPhoto",e);
    photo.syncState="erro";
    photo.syncError=faltaSchemaBanco(e,["progress_photos","student_save_photo","data_url"])
      ?"rode supabase/melhorias.sql no Supabase.":traduzErroSync(e);
    save();
    if(!opts.silent) toast("⚠️ Foto salva neste aparelho, mas não no banco: "+photo.syncError);
    return false;
  }
}
async function refreshPhotos(st){
  if(!st||!sb||!session) return false;
  try{
    let rows=null;
    if(session.role==="student"){
      const {data,error}=await comTimeout(sb.rpc("student_photos",{p_code:st.code}),20000);
      if(error) throw error; rows=data||[];
    } else if(trainerUser && isUuid(st.remoteId)){
      const {data,error}=await sb.from("progress_photos").select("*").eq("student_id",st.remoteId).order("photo_date");
      if(error) throw error; rows=data||[];
    } else return false;
    const pending=(DB.photos||[]).filter(p=>(p.studentId===st.id||p.studentCode===st.code)
      &&(p.syncState==="erro"||p.syncState==="pendente")&&!rows.some(r=>r.id===p.remoteId));
    DB.photos=(DB.photos||[]).filter(p=>p.studentId!==st.id&&p.studentCode!==st.code)
      .concat(rows.filter(r=>r.data_url).map(r=>({id:r.id,remoteId:r.id,studentId:st.id,studentCode:st.code,
        date:r.photo_date,dataUrl:r.data_url,label:r.label||"",syncState:"ok"})))
      .concat(pending);
    save(); return true;
  }catch(e){ console.warn("refreshPhotos",e); return false; }
}
function compressPhoto(file){
  return new Promise((resolve,reject)=>{
    const url=URL.createObjectURL(file), img=new Image();
    img.onload=()=>{
      try{
        const max=900, scale=Math.min(1,max/Math.max(img.width,img.height));
        const c=document.createElement("canvas");
        c.width=Math.max(1,Math.round(img.width*scale)); c.height=Math.max(1,Math.round(img.height*scale));
        c.getContext("2d").drawImage(img,0,0,c.width,c.height);
        URL.revokeObjectURL(url);
        resolve(c.toDataURL("image/jpeg",0.75));
      }catch(e){ reject(e); }
    };
    img.onerror=reject; img.src=url;
  });
}
function photosCardHtml(st){
  const photos=photosOf(st);
  if(photos.length){
    if(!photos.some(p=>p.id===compareA)) compareA=photos[0].id;
    if(!photos.some(p=>p.id===compareB)) compareB=photos[photos.length-1].id;
  }
  const a=photos.find(p=>p.id===compareA), b=photos.find(p=>p.id===compareB);
  const fig=(p,tag)=>p?`<figure class="compare-fig"><span class="compare-tag">${tag}</span>
    <img src="${p.dataUrl}" alt="Foto de evolução de ${dataBR2(p.date)}">
    <figcaption>${dataBR2(p.date)}${p.label?" · "+esc(p.label):""}</figcaption></figure>`:"";
  return `<div class="card photos-card"><h2>📷 Antes / depois</h2>
    ${photos.length>=2?`<div class="compare-grid">${fig(a,"Antes")}${fig(b,"Depois")}</div>
      <p class="muted">Toque em duas fotos abaixo para comparar.</p>`
      :photos.length===1?`<div class="compare-grid single">${fig(a,"Foto")}</div>
      <p class="muted">Adicione outra foto para comparar o antes/depois.</p>`
      :'<p class="muted">Nenhuma foto ainda. Adicione a primeira 👇</p>'}
    <div class="row photo-add">
      <label>Data<input id="photoDate" type="date" value="${todayISO()}"></label>
      <label>Foto<input id="photoFile" type="file" accept="image/*"></label>
    </div>
    ${photos.length?`<div class="photos">${photos.map(p=>`<figure style="margin:0">
      <button class="photo-thumb ${p.id===compareA||p.id===compareB?"selected":""}" data-compare="${p.id}" aria-label="Comparar foto de ${dataBR2(p.date)}">
      <img src="${p.dataUrl}" alt="Foto de evolução"></button>
      <figcaption class="muted">${dataBR2(p.date)}${p.syncState==="erro"?' · <span class="sync-warn">⚠️ só neste aparelho</span>':""}
      <button class="btn small ghost" data-del-photo="${p.id}">Excluir</button></figcaption></figure>`).join("")}</div>`:""}
  </div>`;
}
function bindPhotos(st){
  const input=$("#photoFile");
  if(input) input.onchange=async e=>{
    const file=e.target.files[0]; if(!file) return;
    try{
      const dataUrl=await compressPhoto(file);
      const photo={id:uid(),studentId:st.id,studentCode:st.code,
        date:($("#photoDate")&&$("#photoDate").value)||todayISO(),dataUrl,label:"",syncState:"pendente"};
      DB.photos=DB.photos||[]; DB.photos.push(photo); save(); render();
      const ok=await syncPhoto(st,photo);
      if(ok) toast("📷 Foto de evolução salva.");
      render();
    }catch(err){ toast("⚠️ Não consegui ler essa foto. Tente outra imagem."); }
  };
  document.querySelectorAll("[data-compare]").forEach(btn=>btn.onclick=()=>{
    const id=btn.dataset.compare;
    if(id===compareA||id===compareB) return;
    // Mantém a mais antiga como "antes": troca o lado mais distante no tempo.
    const photos=photosOf(st);
    const idx=x=>photos.findIndex(p=>p.id===x);
    if(idx(id)<idx(compareA)) compareA=id;
    else if(idx(id)>idx(compareB)) compareB=id;
    else compareB=id;
    if(idx(compareA)>idx(compareB)){ const t=compareA; compareA=compareB; compareB=t; }
    render();
  });
  document.querySelectorAll("[data-del-photo]").forEach(btn=>btn.onclick=async()=>{
    const photo=(DB.photos||[]).find(p=>p.id===btn.dataset.delPhoto); if(!photo) return;
    if(!confirm("Excluir a foto de "+dataBR2(photo.date)+"?")) return;
    DB.photos=DB.photos.filter(p=>p.id!==photo.id); save(); render();
    try{
      if(sb && isUuid(photo.remoteId)){
        if(session && session.role==="student") await sb.rpc("student_delete_photo",{p_code:st.code,p_id:photo.remoteId});
        else if(trainerUser) await sb.from("progress_photos").delete().eq("id",photo.remoteId);
      }
    }catch(e){ console.warn("delPhoto",e); }
    toast("Foto excluída.");
  });
}

/* ---------- Render ---------- */
const TABS_TRAINER=[["painel","Início"],["alunos","Alunos"],["treino","Treino"],["avaliacao","Avaliação"],["chat","Chat"],["progresso","Evolução"],["acompanhamento","Check-in"],["divisoes","Divisões"],["biblioteca","📚 Vídeos"]];
const TABS_STUDENT=[["treino","Hoje"],["avaliacao","Avaliação"],["progresso","Evolução"],["chat","Chat"],["acompanhamento","Check-in"]];
function unreadChatCount(){
  if(!session) return 0;
  return (DB.messages||[]).filter(m=>!m.readAt && (isTrainer() ? m.sender==="student" : (m.sender==="trainer" && m.studentId===currentStudentId))).length;
}
function render(){
  formDirty=false; backgroundRenderPending=false;
  const tabs = isTrainer()?TABS_TRAINER:TABS_STUDENT;
  const unread=unreadChatCount();
  $("#tabs").innerHTML = tabs.map(([id,label])=>`<button class="btn ${currentTab===id?"active":""}" data-tab="${id}">${label}${id==="chat"&&unread?` <span class="chat-badge">${unread}</span>`:""}</button>`).join("");
  document.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>{currentTab=b.dataset.tab;render();});
  renderDue(); renderNotifBadge();
  const el=$("#tabContent");
  if(currentTab==="painel") el.innerHTML=viewPainel(), bindPainel();
  else if(currentTab==="alunos") el.innerHTML=viewAlunos(), bindAlunos();
  else if(currentTab==="divisoes") el.innerHTML=viewDivisoes(), bindDivisoes();
  else if(currentTab==="biblioteca") el.innerHTML=viewBiblioteca(), bindBiblioteca();
  else if(currentTab==="treino") el.innerHTML=viewTreino(), bindTreino();
  else if(currentTab==="chat") el.innerHTML=viewChat(), bindChat();
  else if(currentTab==="progresso"){ el.innerHTML=viewProgresso(); drawCharts(); const pst=student(); if(pst) bindPhotos(pst); }
  else if(currentTab==="avaliacao") el.innerHTML=viewAvaliacao(), bindAvaliacao();
  else if(currentTab==="acompanhamento") el.innerHTML=viewAcomp(), bindAcomp();
}
function renderDue(){
  const st=student(), b=$("#dueBanner");
  if(!st || !st.dueDate || isTrainer()){ b.classList.add("hidden"); return; }
  const s=billingStatus(st);
  if(s.days!==null && s.days<=7){
    b.classList.remove("hidden");
    b.innerHTML = (s.days<0 ? "⚠️ Plano "+s.label+"." : "⏰ Seu plano "+s.label+" ("+dataBR2(st.dueDate)+").")
      +` <a href="${esc(payLinkFor(st))}" target="_blank" rel="noopener">Pagar agora (Pix/cartão)</a>`;
  } else b.classList.add("hidden");
}
function studentPicker(){
  if(!isTrainer() || DB.students.length<2) return "";
  return `<div class="picker"><label>Aluno
    <select id="studentSel">${DB.students.map(s=>`<option value="${s.id}" ${s.id===currentStudentId?"selected":""}>${esc(s.name)}</option>`).join("")}</select></label></div>`;
}
function bindStudentPicker(){
  const sel=$("#studentSel"); if(sel) sel.onchange=()=>{currentStudentId=sel.value;selectedDayIdx=null;evalDraft=null;render();};
}

/* Ícones por aluno: Treino · Avaliação · Evolução */
function studentShortcuts(s){
  return `<div class="student-shortcuts" role="navigation" aria-label="Atalhos de ${esc(s.name)}">
    <button class="btn shortcut" data-goto="treino" data-student="${s.id}" aria-label="Treino de ${esc(s.name)}"><span aria-hidden="true">🏋️</span>Treino</button>
    <button class="btn shortcut" data-goto="avaliacao" data-student="${s.id}" aria-label="Avaliação de ${esc(s.name)}"><span aria-hidden="true">📋</span>Avaliação</button>
    <button class="btn shortcut" data-goto="progresso" data-student="${s.id}" aria-label="Gráficos de evolução de ${esc(s.name)}"><span aria-hidden="true">📈</span>Evolução</button>
    ${saveDbButton(s)}
  </div>`;
}
function profileShortcuts(st, active){
  const item=(tab,icon,label)=>`<button class="btn shortcut ${active===tab?"active":""}" data-goto="${tab}" data-student="${st.id}" aria-label="${label} de ${esc(st.name)}" aria-current="${active===tab}"><span aria-hidden="true">${icon}</span>${label}</button>`;
  return `<div class="student-shortcuts profile-shortcuts" role="navigation" aria-label="Perfil de ${esc(st.name)}">
    ${item("treino","🏋️","Treino")}${item("avaliacao","📋","Avaliação")}${item("progresso","📈","Evolução")}${isTrainer()?saveDbButton(st):""}
  </div>`;
}
function bindShortcuts(){
  bindSaveDbButtons();
  document.querySelectorAll("[data-goto]").forEach(b=>b.onclick=()=>{
    if(b.dataset.student) currentStudentId=b.dataset.student;
    selectedDayIdx=null; evalDraft=null; planViewMode="dia";
    currentTab=b.dataset.goto; render(); window.scrollTo(0,0);
  });
}

/* Painel */
function viewPainel(){
  const today=todayISO();
  const trainedToday=new Set(DB.sessions.filter(s=>s.date===today).map(s=>s.studentId));
  const lastDate=id=>DB.sessions.filter(s=>s.studentId===id).map(s=>s.date).sort().pop();
  const inactive=DB.students.filter(s=>{const d=lastDate(s.id); return !d || (Date.now()-new Date(d))/86400000>=4;});
  const dueSoon=DB.students.filter(s=>{const d=dueDays(s); return d!==null&&d<=7;});
  const attention=[...inactive.map(s=>({s,label:"inativo há 4+ dias"})),
    ...dueSoon.map(s=>({s,label:"💳 "+billingStatus(s).label+(isBlocked(s)?" · bloqueado":"")}))];
  return `<div class="card">
    <h2>Alunos</h2>
    <p class="muted summary-line">${DB.students.length} aluno(s) · ${trainedToday.size} treinaram hoje${dueSoon.length?` · ${dueSoon.length} vencem em até 7 dias`:""}</p>
    ${DB.students.map(s=>`<div class="student-card"><button class="btn student-open" data-open="${s.id}"><span><strong>${esc(s.name)}</strong><br><small>${esc(s.divisionName||"Sem divisão")}</small></span><span aria-hidden="true">›</span></button>${studentShortcuts(s)}</div>`).join("")||'<p class="muted">Nenhum aluno ainda. Adicione na aba Alunos.</p>'}
  </div>
  ${whatsappSettingsHtml()}
  ${attention.length?`<div class="card"><h2>Precisam de atenção</h2>
    ${attention.map(({s,label})=>`<div class="list-item"><span>${esc(s.name)} <small class="muted">${esc(label)}</small></span><button class="btn small" data-open="${s.id}">Abrir</button></div>`).join("")}
  </div>`:""}`;
}
function bindPainel(){ bindShortcuts(); bindWhatsappSettings(); document.querySelectorAll("[data-open]").forEach(b=>b.onclick=()=>{currentStudentId=b.dataset.open;selectedDayIdx=null;planViewMode="dia";currentTab="treino";render();window.scrollTo(0,0);}); }

/* Alunos */
function viewAlunos(){
  return `<div class="card"><h2>Alunos</h2>
  <input id="searchStudent" placeholder="Buscar aluno pelo nome">
  <div id="studentList">${DB.students.map(s=>studentRow(s)).join("")}</div></div>
  <details class="card section"><summary>＋ Novo aluno</summary>
    <label>Nome <input id="newName" placeholder="Nome do aluno"></label>
    <label>Divisão inicial <select id="newDivision">${DB.divisions.map(d=>`<option value="${d.id}">${esc(d.name)}</option>`).join("")}<option value="">Começar do zero (sem treino)</option></select></label>
    <div class="row"><button id="addStudent" class="btn primary">Adicionar</button>
    <button id="copyStudent" class="btn">Copiar treino do selecionado</button></div>
  </details>`;
}
function studentRow(s){
  const saved=studentSaveState(s)==="salvo";
  return `<div class="list-item student-row" data-name="${esc(s.name.toLowerCase())}">
  <button class="student-main" data-open="${s.id}" aria-label="Ver planejamento de ${esc(s.name)}"><strong>${esc(s.name)}</strong><br><small class="muted">${esc(s.divisionName||"Sem divisão")}${s.dueDate?" · vence "+esc(s.dueDate.split("-").reverse().join("/")):""}</small><br>
  ${saved ? "" : s.syncState==="enviando" ? '<span class="sync-warn">⏳ salvando no banco…</span>' : '<span class="sync-warn">⚠️ toque em 💾 Salvar</span>'+((s.syncError||s.anamnesisSyncError)?'<br><small class="muted">'+esc(s.syncError||s.anamnesisSyncError)+'</small>':"")}
  </button>
  <span class="row student-actions">
  <button class="btn small ${saved?"primary":""}" data-invite="${s.id}">📩 Enviar convite</button>
  <details class="more-inline"><summary>Mais</summary><button class="btn small danger" data-del="${s.id}">Excluir aluno</button></details></span>
  ${studentShortcuts(s)}</div>`;
}
function bindAlunos(){
  bindPainel();
  $("#searchStudent").oninput=e=>{const q=e.target.value.toLowerCase();document.querySelectorAll("#studentList .list-item").forEach(i=>i.style.display=i.dataset.name.includes(q)?"":"none");};
  $("#addStudent").onclick=()=>{
    const name=$("#newName").value.trim(); if(!name) return toast("Digite o nome do aluno");
    const div=DB.divisions.find(d=>d.id===$("#newDivision").value);
    const st=makeStudent(name, div||null); applyLibraryVideos(st.days); DB.students.push(st); currentStudentId=st.id; selectedDayIdx=null; currentTab="treino"; save(); render(); syncStudent(st);
  };
  $("#copyStudent").onclick=()=>{
    const src=student(); if(!src) return;
    const name=$("#newName").value.trim()||("Cópia de "+src.name);
    const st=JSON.parse(JSON.stringify(src)); st.id=uid(); st.name=name; st.code=code6(); st.dueDate="";
    st.days.forEach(d=>{d.id=uid();d.exercises.forEach(e=>e.id=uid());});
    delete st.remoteId; st.days.forEach(d=>{delete d.remoteId; d.exercises.forEach(e=>delete e.remoteId);}); applyLibraryVideos(st.days); DB.students.push(st); currentStudentId=st.id; selectedDayIdx=null; currentTab="treino"; save(); render(); syncStudent(st);
  };
  document.querySelectorAll("[data-invite]").forEach(b=>b.onclick=()=>{
    const s=DB.students.find(x=>x.id===b.dataset.invite);
    enviarConvite(s);
  });
  document.querySelectorAll("[data-del]").forEach(b=>b.onclick=()=>{
    const s=DB.students.find(x=>x.id===b.dataset.del);
    if(confirm("Excluir "+s.name+" e todos os registros?")){ if(sb&&trainerUser&&isUuid(s.remoteId)) sb.from("students").delete().eq("id",s.remoteId).then(()=>{}); DB.students=DB.students.filter(x=>x.id!==s.id); currentStudentId=DB.students[0]?.id; save(); render(); }
  });
}

/* Divisões */
function viewDivisoes(){
  return studentPicker()+`<div class="card"><h2>Modelos de divisão</h2><p class="muted">Escolha o modelo e toque em Aplicar — os treinos do aluno ficam divididos pelos dias desse modelo.</p>
  ${DB.divisions.map(d=>`<div class="list-item"><span><strong>${esc(d.name)}</strong><br><small class="muted">${d.days.length} treinos: ${d.days.map(x=>esc(x.name)).join(" · ")}</small></span>
    <span class="row" style="flex:0 0 auto"><button class="btn small" data-rename-div="${d.id}">Renomear</button>
    <button class="btn small primary" data-apply-div="${d.id}">Aplicar</button></span></div>`).join("")}
  </div>`;
}
function bindDivisoes(){
  bindStudentPicker();
  document.querySelectorAll("[data-rename-div]").forEach(b=>b.onclick=()=>{
    const d=DB.divisions.find(x=>x.id===b.dataset.renameDiv);
    const n=prompt("Novo nome da divisão:", d.name); if(n){d.name=n;save();render();}
  });
  document.querySelectorAll("[data-apply-div]").forEach(b=>b.onclick=()=>{
    const st=student(); if(!st) return toast("Adicione um aluno primeiro");
    const d=DB.divisions.find(x=>x.id===b.dataset.applyDiv);
    if(st.days.length && !confirm("Substituir o treino atual de "+st.name+"? Registros de carga são preservados.")) return;
    const fresh=makeStudent(st.name,d);
    applyLibraryVideos(fresh.days); st.days=fresh.days; st.week=fresh.week; st.divisionName=d.name; save(); currentTab="treino"; selectedDayIdx=null; render(); syncStudent(st);
  });
}


/* Biblioteca de vídeos: cadastra uma vez, usa em todos os alunos */
let bibliotecaBusca="", bibliotecaGrupo="", bibliotecaEditId=null;
function bibliotecaFiltrada(){
  const q=normExName(bibliotecaBusca);
  return videoLibrary()
    .filter(x=>(!bibliotecaGrupo || (x.group||"Outro")===bibliotecaGrupo) && (!q || normExName(x.name).includes(q)))
    .sort((a,b)=>(a.group||"").localeCompare(b.group||"") || a.name.localeCompare(b.name));
}
function bibliotecaListaHtml(){
  const list=bibliotecaFiltrada();
  if(!list.length) return `<p class="muted">${videoLibrary().length?"Nenhum exercício encontrado nessa busca.":"Biblioteca vazia ainda. Cadastre o primeiro exercício acima — ou cole um link num exercício de um aluno e aceite salvar na biblioteca."}</p>`;
  let html="", grupoAtual=null;
  list.forEach(x=>{
    if(x.group!==grupoAtual){ grupoAtual=x.group; html+=`<h3 class="lib-group">${esc(grupoAtual||"Outro")}</h3>`; }
    html+=`<div class="list-item lib-item">
      <span class="lib-main"><strong>${esc(x.name)}</strong>${x.syncState==="erro"?` <span class="sync-warn">⚠️ só neste aparelho</span>`:x.syncState==="pendente"?` <span class="muted">💾 pendente</span>`:""}<br>
      <a class="video-link" href="${esc(x.video)}" target="_blank" rel="noopener">▶️ ${esc(x.video)}</a></span>
      <span class="row lib-actions">
        <button class="btn small" data-lib-edit="${x.id}">✏️ Editar</button>
        <button class="btn small danger" data-lib-del="${x.id}">Excluir</button>
      </span></div>`;
  });
  return html;
}
function viewBiblioteca(){
  const editando=bibliotecaEditId?videoLibrary().find(x=>x.id===bibliotecaEditId):null;
  return `<div class="card"><h2>📚 Biblioteca de vídeos</h2>
  <p class="muted">Cadastre exercício + vídeo uma vez. Ao montar ou substituir em qualquer aluno, o vídeo entra sozinho. Links já usados nos alunos entram aqui automaticamente.</p>
  ${videoLibrarySyncError?`<p class="msg err">${esc(videoLibrarySyncError)}</p>`:""}
  <div class="lib-form">
    <label>Exercício<input id="libName" placeholder="Ex.: Elevação pélvica" value="${esc(editando?editando.name:"")}"></label>
    <label>Grupamento<select id="libGroup">${GROUPS.map(g=>`<option value="${esc(g)}" ${editando&&editando.group===g?"selected":""}>${esc(g)}</option>`).join("")}</select></label>
    <label>Link do vídeo<input id="libVideo" type="url" inputmode="url" placeholder="Cole o link (YouTube, Instagram ou MP4)" value="${esc(editando?editando.video:"")}"></label>
    <div class="row">
      <button class="btn primary" id="libSave">${editando?"💾 Salvar alterações":"➕ Adicionar à biblioteca"}</button>
      ${editando?`<button class="btn" id="libCancel">Cancelar</button>`:""}
      <button class="btn" id="libImport">↻ Importar links dos alunos</button>
    </div>
  </div>
  <p class="muted summary-line">${videoLibrary().length} exercício(s) com vídeo na biblioteca</p>
  <div class="row lib-filters">
    <input id="libSearch" placeholder="Buscar exercício" value="${esc(bibliotecaBusca)}" aria-label="Buscar na biblioteca">
    <select id="libGroupFilter" aria-label="Filtrar por grupamento"><option value="">Todos os grupamentos</option>${GROUPS.map(g=>`<option value="${esc(g)}" ${bibliotecaGrupo===g?"selected":""}>${esc(g)}</option>`).join("")}</select>
  </div>
  <div id="libList">${bibliotecaListaHtml()}</div>
  </div>`;
}
function bindBiblioteca(){
  const refreshList=()=>{ const el=$("#libList"); if(el){ el.innerHTML=bibliotecaListaHtml(); bindLibItems(); } };
  const bindLibItems=()=>{
    document.querySelectorAll("[data-lib-edit]").forEach(b=>b.onclick=()=>{
      bibliotecaEditId=b.dataset.libEdit; render(); window.scrollTo(0,0);
      const n=$("#libName"); if(n) n.focus();
    });
    document.querySelectorAll("[data-lib-del]").forEach(b=>b.onclick=async ()=>{
      const x=videoLibrary().find(y=>y.id===b.dataset.libDel); if(!x) return;
      if(!confirm("Excluir “"+x.name+"” da biblioteca? Os alunos que já têm o vídeo continuam com ele.")) return;
      DB.videoLibrary=videoLibrary().filter(y=>y.id!==x.id);
      if(bibliotecaEditId===x.id) bibliotecaEditId=null;
      save(); render();
      if(sb && trainerUser && isUuid(x.remoteId)){
        const {error}=await sb.from("video_library").delete().eq("id",x.remoteId);
        if(error) toast("⚠️ Excluído neste aparelho, mas não sincronizou: "+traduzErroSync(error));
      }
      toast("Excluído da biblioteca.");
    });
  };
  bindLibItems();
  const search=$("#libSearch");
  if(search) search.oninput=()=>{ bibliotecaBusca=search.value; refreshList(); };
  const gf=$("#libGroupFilter");
  if(gf) gf.onchange=()=>{ bibliotecaGrupo=gf.value; refreshList(); };
  const cancel=$("#libCancel");
  if(cancel) cancel.onclick=()=>{ bibliotecaEditId=null; render(); };
  const imp=$("#libImport");
  if(imp) imp.onclick=async ()=>{
    const added=importLibraryFromStudents(); save();
    for(const entry of videoLibrary().filter(x=>x.syncState!=="ok")) await syncLibraryEntry(entry);
    render();
    toast(added?("↻ "+added+" link(s) importado(s) dos alunos ✓"):"Nenhum link novo nos alunos — a biblioteca já está em dia ✓");
  };
  const saveBtn=$("#libSave");
  if(saveBtn) saveBtn.onclick=async ()=>{
    const name=$("#libName").value.trim(), group=$("#libGroup").value;
    let url=$("#libVideo").value.trim();
    if(!name) return toast("Digite o nome do exercício.");
    if(url && !/^https?:\/\//i.test(url)) url="https://"+url;
    let ok=false;
    try{ const u=new URL(url); ok=(u.protocol==="http:"||u.protocol==="https:") && u.hostname.includes("."); }catch(e){}
    if(!ok){ toast("Cole um link de vídeo válido (YouTube, Instagram ou MP4)."); $("#libVideo").focus(); return; }
    if(bibliotecaEditId){
      const x=videoLibrary().find(y=>y.id===bibliotecaEditId);
      if(x && normExName(x.name)!==normExName(name)){
        const outro=libraryEntryFor(name);
        if(outro && outro.id!==x.id){ toast("Já existe “"+outro.name+"” na biblioteca."); return; }
        x.name=name;
      }
      if(x){ x.group=group; x.video=url; save(); await syncLibraryEntry(x); }
      bibliotecaEditId=null;
    } else {
      await upsertLibraryEntry(name, group, url, {silent:true});
    }
    render();
    toast(videoLibrarySyncError ? "📚 Salvo neste aparelho. "+videoLibrarySyncError : "📚 “"+name+"” na biblioteca ✓ Agora entra com vídeo em qualquer aluno.");
  };
}

/* Treino */
function todayDayId(st){
  const dow=(new Date().getDay()+6)%7; return st.week[dow];
}
function weekDayName(st,i){ const d=st.days.find(x=>x.id===st.week[i]); return d?d.name:"Descanso"; }
function viewWeekRoutine(st,dow){
  return `<div class="week-list" id="weekList" aria-label="Rotina da semana">
  ${WEEKDAYS.map((w,i)=>{
    const d=st.days.find(x=>x.id===st.week[i]);
    return `<div class="week-row ${i===dow?"today":""} ${d?"":"is-rest"}" data-week-row="${i}">
      <span class="week-weekday">${WEEKDAYS_SHORT[i]}${i===dow?`<small>hoje</small>`:""}</span>
      <div class="week-slot" data-week-slot="${i}">
        ${isTrainer()?`<span class="drag-handle" data-drag-week="${i}" role="button" tabindex="0" aria-label="Arrastar ${d?esc(d.name):"descanso"} de ${w} para outro dia da semana" title="Arraste para trocar de dia">⠿</span>`:""}
        <strong class="week-training">${d?esc(d.name):"😌 Descanso"}</strong>
      </div>
      ${isTrainer()?`<select class="week-select" data-week="${i}" aria-label="Treino de ${w}"><option value="">Descanso</option>${st.days.map(x=>`<option value="${x.id}" ${st.week[i]===x.id?"selected":""}>${esc(x.name)}</option>`).join("")}</select>`:""}
    </div>`;
  }).join("")}</div>
  ${isTrainer()?`<p class="muted week-hint">Arraste ⠿ para trocar o treino de dia — soltar sobre outro dia troca os dois. O menu ao lado atribui ou deixa descanso.</p>`:""}`;
}
function moverTreinoSemana(st, from, to){
  if(from===to || from<0 || to<0 || from>6 || to>6) return false;
  while(st.week.length<7) st.week.push(null);
  const tmp=st.week[from]||null; st.week[from]=st.week[to]||null; st.week[to]=tmp;
  save(); render();
  syncSoon(st, weekDayName(st,to)+" → "+WEEKDAYS[to]+" ✓");
  return true;
}
function moverExercicio(st, cardDay, fromIdx, toIdx){
  if(fromIdx===toIdx || fromIdx<0 || toIdx<0 || fromIdx>=cardDay.exercises.length || toIdx>=cardDay.exercises.length) return false;
  const item=cardDay.exercises.splice(fromIdx,1)[0];
  cardDay.exercises.splice(toIdx,0,item);
  save(); render();
  syncSoon(st, item.name+" agora é o "+(toIdx+1)+"º exercício ✓");
  return true;
}
/* Arrastar com o dedo/mouse (pointer events): fantasma segue o ponteiro,
   alvo destacado, rolagem automática perto das bordas. */
function startPointerDrag(ev, ghostText, onHover, onDrop){
  ev.preventDefault();
  const ghost=document.createElement("div");
  ghost.className="drag-ghost"; ghost.textContent=ghostText;
  document.body.appendChild(ghost);
  document.body.classList.add("dragging");
  let moved=false, lastX=ev.clientX, lastY=ev.clientY;
  const place=(x,y)=>{ ghost.style.left=(x+14)+"px"; ghost.style.top=(y-18)+"px"; };
  place(lastX,lastY);
  const onMove=e=>{
    if(e.cancelable) e.preventDefault();
    moved=true; lastX=e.clientX; lastY=e.clientY; place(lastX,lastY);
    if(lastY<70) window.scrollBy(0,-14); else if(lastY>window.innerHeight-70) window.scrollBy(0,14);
    onHover(lastX,lastY);
  };
  const cleanup=()=>{
    ghost.remove(); document.body.classList.remove("dragging");
    document.removeEventListener("pointermove",onMove);
    document.removeEventListener("pointerup",onUp);
    document.removeEventListener("pointercancel",onCancel);
  };
  const onUp=()=>{ const wasMoved=moved; cleanup(); if(wasMoved) onDrop(lastX,lastY); };
  const onCancel=()=>{ cleanup(); onHover(-1,-1); };
  document.addEventListener("pointermove",onMove,{passive:false});
  document.addEventListener("pointerup",onUp);
  document.addEventListener("pointercancel",onCancel);
}
function bindWeekDrag(st){
  if(!isTrainer()) return;
  document.querySelectorAll("[data-drag-week]").forEach(handle=>{
    handle.addEventListener("keydown",ev=>{
      const from=+handle.dataset.dragWeek;
      if(ev.key==="ArrowUp" && from>0){ ev.preventDefault(); moverTreinoSemana(st,from,from-1); }
      if(ev.key==="ArrowDown" && from<6){ ev.preventDefault(); moverTreinoSemana(st,from,from+1); }
    });
    handle.addEventListener("pointerdown",ev=>{
      if(ev.button!==undefined && ev.button!==0) return;
      const from=+handle.dataset.dragWeek;
      const row=handle.closest("[data-week-row]"); if(row) row.classList.add("drag-source");
      let target=from;
      const rows=[...document.querySelectorAll("[data-week-row]")];
      const clear=()=>rows.forEach(r=>r.classList.remove("drop-target","drag-source"));
      startPointerDrag(ev, "⠿ "+weekDayName(st,from),
        (x,y)=>{
          const el=x>=0?document.elementFromPoint(x,y):null;
          const r=el&&el.closest?el.closest("[data-week-row]"):null;
          target=r?+r.dataset.weekRow:from;
          rows.forEach(rr=>rr.classList.toggle("drop-target", +rr.dataset.weekRow===target && target!==from));
          if(x<0) clear();
        },
        ()=>{ const to=target; clear(); moverTreinoSemana(st,from,to); });
    });
  });
}
function methodBadge(e){
  return `<span class="method-badge" data-method-badge title="Método utilizado neste exercício">${esc(e.method||"Séries fixas")}</span>`;
}
function divisionBadge(st){
  if(!st||!st.divisionName) return "";
  return `<p class="division-badge" title="Modelo de divisão deste aluno">📋 Divisão: <strong>${esc(st.divisionName)}</strong>${st.days&&st.days.length?` · ${st.days.length} treino${st.days.length>1?"s":""}`:""}${isTrainer()?` <button class="btn small ghost division-rename" data-rename-student-division aria-label="Renomear divisão" title="Renomear divisão (mantém a estrutura)">✏️</button>`:""}</p>`;
}
function exerciseOptionsButton(e){
  if(!isTrainer()) return "";
  return `<button class="btn small ex-options-btn" data-ex-options aria-expanded="false" aria-label="Opções de ${esc(e.name)}: sequência, descanso e substituir" title="Sequência, descanso e substituir">⋮</button>`;
}
function exerciseQuickTools(e,i,total){
  if(!isTrainer()) return "";
  const pos=(typeof i==="number" && total)?` · ${i+1}º de ${total}`:"";
  return `<div class="ex-options-panel hidden" data-ex-options-panel aria-label="Opções de ${esc(e.name)}">
    <div class="ex-opt-section">
      <span class="ex-opt-title">↕️ Sequência do treino${pos}</span>
      <div class="ex-tools">
        <span class="drag-handle" data-drag-ex role="button" tabindex="0" aria-label="Arrastar ${esc(e.name)} para mudar a ordem" title="Arraste para mudar a ordem">⠿</span>
        <button class="btn small" data-up aria-label="Mover ${esc(e.name)} para cima">↑ Subir</button>
        <button class="btn small" data-down aria-label="Mover ${esc(e.name)} para baixo">↓ Descer</button>
      </div>
    </div>
    <div class="ex-opt-section">
      <span class="ex-opt-title">⏱ Tempo de descanso</span>
      <div class="ex-tools">
        <span class="rest-stepper" title="Intervalo entre séries">
          <button class="btn small" data-rest-minus aria-label="Diminuir intervalo de ${esc(e.name)}">− 15s</button>
          <label><input type="number" min="0" max="600" step="15" value="${e.rest||0}" data-rest-input aria-label="Intervalo de ${esc(e.name)} em segundos">s</label>
          <button class="btn small" data-rest-plus aria-label="Aumentar intervalo de ${esc(e.name)}">+ 15s</button>
        </span>
      </div>
    </div>
    <div class="ex-opt-section">
      <span class="ex-opt-title">🏋️ Técnica avançada (método)</span>
      <label class="method-label"><select data-method-select aria-label="Método de ${esc(e.name)}">${(METHODS.includes(e.method)?METHODS:[e.method||"Séries fixas",...METHODS]).map(m=>`<option value="${esc(m)}" ${m===(e.method||"Séries fixas")?"selected":""}>${esc(m)}</option>`).join("")}</select></label>
    </div>
    <div class="ex-opt-section">
      <span class="ex-opt-title">⇄ Substituir exercício</span>
      <div class="swap-panel" data-swap-panel>
        <label>Grupamento<select data-swap-group>${GROUPS.map(g=>`<option value="${esc(g)}" ${g===e.group?"selected":""}>${esc(g)}</option>`).join("")}</select></label>
        <label>Exercício da biblioteca<select data-swap-lib></select></label>
        <label>Ou nome livre<input data-swap-name placeholder="Digite outro exercício" aria-label="Nome livre do novo exercício"></label>
        <label class="check-line"><input type="checkbox" data-swap-keep-video> Manter o vídeo atual</label>
        <p class="muted swap-note">Mantém séries, reps, método e intervalo — tudo editável depois.</p>
        <div class="row">
          <button class="btn small primary" data-swap-apply>⇄ Substituir</button>
          <button class="btn small" data-edit-ex>✏️ Editar exercício</button>
        </div>
      </div>
    </div>
  </div>`;
}
function viewTreino(){
  const st=student(); if(!st) return `<div class="card">Nenhum aluno. ${isTrainer()?"Adicione na aba Alunos.":""}</div>`;
  if(!isTrainer() && isBlocked(st)){
    const s=billingStatus(st);
    return `<div class="card blocked-card"><h2>⏸️ Treino pausado</h2>
      <p>Seu plano está <strong>${esc(s.label)}</strong>${st.dueDate?" ("+dataBR2(st.dueDate)+")":""}.
      Renove para liberar seu treino na hora.</p>
      <a class="btn primary big pay-btn" href="${esc(payLinkFor(st))}" target="_blank" rel="noopener">Pagar agora (Pix/cartão)</a>
      <p class="muted">Já pagou? Me chama no chat com o comprovante que eu libero.</p>
      <button class="btn" data-goto="chat" data-student="${st.id}">💬 Falar com o Ruan</button>${whatsappGroupButtonHtml()}</div>`;
  }
  if(selectedDayIdx===null || selectedDayIdx<0 || selectedDayIdx>=st.days.length){
    const tid=todayDayId(st); selectedDayIdx=Math.max(0, st.days.findIndex(d=>d.id===tid));
  }
  const day=st.days[selectedDayIdx];
  const dow=(new Date().getDay()+6)%7;
  if(execState && day && execState.dayId===day.id && day.exercises.length) return viewExecucao(st,day);
  return studentPicker()+whatsappGroupButtonHtml()+`
  <div class="card plan-head">
    <h2>${esc(st.name)}</h2>
    ${divisionBadge(st)}
    ${isTrainer()?`<div class="row plan-actions">
      <button class="btn primary big-action" id="inviteStudentTop">📩 Enviar convite</button>
    </div>
    <div class="row plan-toggle" role="tablist" aria-label="Modo de visualização do planejamento">
      <button class="btn big-action ${planViewMode==="dia"?"active":""}" id="planModeDia" role="tab" aria-selected="${planViewMode==="dia"}">Por dia</button>
      <button class="btn big-action ${planViewMode==="completo"?"active":""}" id="planModeCompleto" role="tab" aria-selected="${planViewMode==="completo"}">📋 Planejamento completo</button>
    </div>
    <details class="more"><summary>Mais opções</summary>
      <div class="row plan-actions">
        <button class="btn big-action" id="editDivision">✏️ Editar / trocar divisão</button>
        <button class="btn big-action" id="editExercisesTop">✏️ Editar exercícios</button>
        <button class="btn big-action" id="addDayTop">➕ Novo dia de treino</button>
        ${day?`<button class="btn big-action" id="renameDay">✏️ Renomear este treino</button><button class="btn big-action" id="addDay">+ Novo treino separado</button>`:""}
        <button class="btn big-action" id="printPdf">🖨️ PDF do planejamento</button>
        <a class="btn big-action" style="text-decoration:none;text-align:center" href="${CFG.paymentUrl}" target="_blank" rel="noopener">Planos e pagamentos</a>
      </div>
    </details>`:""}
    ${profileShortcuts(st,"treino")}
    ${st.days.length && (!isTrainer()||planViewMode==="dia")?`<div class="day-chips" role="tablist" aria-label="Treinos separados por dia">${st.days.map((d,i)=>`<button class="btn day-chip ${i===selectedDayIdx?"active":""}" data-day-chip="${i}" role="tab" aria-selected="${i===selectedDayIdx}"><strong>${esc(d.name)}</strong>${st.week.includes(d.id)?`<small>${WEEKDAYS.filter((w,wi)=>st.week[wi]===d.id).join(", ")}</small>`:""}</button>`).join("")}</div>`
    :st.days.length?"":`<div class="empty-plan"><h3>Sem planejamento ainda</h3>
      ${isTrainer()?`<button class="btn primary big-action" id="emptyDivision">📋 Escolher divisão pronta</button>
      <button class="btn big-action" id="emptyAddDay">➕ Criar primeiro dia</button>`:""}</div>`}
    <details class="more" open><summary>Programação da semana</summary>
    ${viewWeekRoutine(st,dow)}
    ${!isTrainer()?`<div class="row" style="margin-top:10px">
      <button class="btn" id="printPdf">🖨️ PDF do planejamento</button>
      <a class="btn" style="text-decoration:none;text-align:center" href="${CFG.paymentUrl}" target="_blank" rel="noopener">Planos e pagamentos</a>
    </div>`:""}
    </details>
  </div>
  ${isTrainer()&&planViewMode==="completo"&&st.days.length?viewPlanejamentoCompleto(st)
  :day?`<div class="card day-panel" id="dayCard">${divisionBadge(st)}${isTrainer()?`<input class="day-name-input" data-plan-day-name="${selectedDayIdx}" value="${esc(day.name)}" aria-label="Nome do treino (editável)" title="Nome do treino — toque para editar">`:`<h2>${esc(day.name)}</h2>`}
    <button class="btn primary big exec-start" id="startExec">▶️ Executar treino</button>
    <div id="exList">${day.exercises.map((e,i)=>exerciseCard(st,day,e,i)).join("")||'<p class="muted">Sem exercícios neste dia.</p>'}</div>
    ${isTrainer()?`<button class="btn" id="addExercise">➕ Acrescentar exercício</button>`:""}
    <div class="finish-box"><button class="btn primary big" id="finishWorkout">✅ Finalizar treino</button>
    <input id="sessionComment" placeholder="Comentário do treino (opcional)" aria-label="Comentário do treino"></div>
  </div>`:'<div class="card">Hoje é descanso. 😌</div>'}
  <div class="print-only"><h1>Planejamento — ${esc(st.name)}${st.divisionName?" · "+esc(st.divisionName):""}</h1>
  <section class="print-week"><h2>Rotina da semana</h2>
    <table><tr><th>Dia</th><th>Treino</th></tr>
    ${WEEKDAYS.map((w,i)=>`<tr><td>${w}</td><td>${esc(weekDayName(st,i))}</td></tr>`).join("")}</table></section>
  ${st.days.map(d=>`<section class="print-day"><h2>${esc(d.name)}${st.week.includes(d.id)?" — "+WEEKDAYS.filter((w,wi)=>st.week[wi]===d.id).join(", "):""}</h2>
    <table><tr><th>Exercício</th><th>Grupamento</th><th>Séries</th><th>Reps</th><th>Descanso</th><th>Método</th><th>Vídeo</th></tr>
    ${d.exercises.map(e=>`<tr><td>${esc(e.name)}</td><td>${esc(e.group)}</td><td>${e.sets}</td><td>${esc(e.reps)}</td><td>${e.rest}s</td><td>${esc(e.method)}</td><td>${e.video?esc(e.video):"sem link"}</td></tr>`).join("")}</table></section>`).join("")}
  </div>`;
}
function videoLinkRow(e){
  const url=String(e.video||"").trim();
  if(!url && !isTrainer()) return "";
  const linkHtml=url
    ? `<a class="video-link" href="${esc(url)}" target="_blank" rel="noopener" title="Abrir vídeo de execução">▶️ ${esc(url)}</a>`
    : `<span class="video-link-empty">sem link</span>`;
  return `<details class="more video-details"><summary>${url?"▶️ Vídeo de execução":"🔗 Vídeo (sem link)"}</summary>
    <div class="video-link-row">${linkHtml}
    ${isTrainer()?`<span class="video-link-edit"><input type="url" inputmode="url" data-video-input value="${esc(url)}" placeholder="Cole o link do vídeo" aria-label="Link do vídeo de ${esc(e.name)}"><button class="btn small primary" data-save-video title="Salvar só o link">💾 Salvar link</button>${url?`<button class="btn small" data-save-library title="Salvar este exercício e vídeo na biblioteca reutilizável">📚 Biblioteca</button>`:""}</span>`:""}
    </div></details>`;
}
function planExerciseRow(st,day,e,i){
  return `<div class="ex plan-ex" data-ex="${e.id}" data-day-id="${day.id}">
    <div class="row ex-head"><strong style="flex:1">${i+1}. ${esc(e.name)}</strong>
    ${methodBadge(e)}<button class="btn small evo-open-btn" data-evo-ex="${esc(e.name)}" aria-label="Evolução de ${esc(e.name)}" title="Ver gráficos de evolução deste exercício">📈</button><button class="btn small exec-open-btn" data-exec-ex="${i}" aria-label="Executar ${esc(e.name)}" title="Executar este exercício">▶</button>${exerciseOptionsButton(e)}</div>
    <p class="muted ex-meta">${esc(e.group)} · ${e.sets} séries · ${esc(e.reps)} reps · descanso ${e.rest}s</p>
    ${exerciseQuickTools(e,i,day.exercises.length)}
    ${videoLinkRow(e)}
    <details class="more"><summary>Mais opções</summary><div class="row">
      <button class="btn small danger" data-remove-ex>Retirar</button>
    </div></details>
  </div>`;
}
function viewPlanejamentoCompleto(st){
  const totalEx=st.days.reduce((a,d)=>a+d.exercises.length,0);
  const totalSets=st.days.reduce((a,d)=>a+d.exercises.reduce((x,e)=>x+(+e.sets||0),0),0);
  const allCollapsed=st.days.length>0 && st.days.every(d=>collapsedPlanDays.has(planDayKey(st,d)));
  const anyCollapsed=st.days.some(d=>collapsedPlanDays.has(planDayKey(st,d)));
  return `<div class="card plan-full" id="planFullCard">
    <h2>Planejamento completo</h2>
    ${divisionBadge(st)}
    <p class="muted summary-line">${st.days.length} dias · ${totalEx} exercícios · ${totalSets} séries</p>
    <div class="row plan-collapse-bar">
      <button class="btn big-action" id="collapseAllDays" ${allCollapsed?"disabled":""}>➖ Minimizar todos</button>
      <button class="btn big-action" id="expandAllDays" ${anyCollapsed?"":"disabled"}>➕ Maximizar todos</button>
    </div>
    ${st.days.map((d,di)=>{
      const collapsed=collapsedPlanDays.has(planDayKey(st,d));
      const daySets=d.exercises.reduce((x,e)=>x+(+e.sets||0),0);
      const weekDays=st.week.includes(d.id)?WEEKDAYS.filter((w,wi)=>st.week[wi]===d.id).join(", "):"";
      return `<section class="plan-day-section ${collapsed?"collapsed":"expanded"}" data-plan-day="${d.id}">
      <div class="row plan-day-head">
        <button class="btn small plan-day-toggle" data-toggle-plan-day="${di}" aria-expanded="${!collapsed}" aria-label="${collapsed?"Maximizar":"Minimizar"} ${esc(d.name)}">${collapsed?"▸ Maximizar":"▾ Minimizar"}</button>
        <span class="plan-day-num">${di+1}.</span>
        <input class="plan-day-name" data-plan-day-name="${di}" value="${esc(d.name)}" aria-label="Nome do dia ${di+1} (editável)" title="Nome do dia — toque para editar">
        <span class="badge">${d.exercises.length} exercício(s) · ${daySets} séries${weekDays?" · "+weekDays:""}</span>
        ${collapsed?"":`<button class="btn small primary" data-add-ex-plan="${di}">➕ Exercício</button>`}
      </div>
      ${collapsed?"":`<div class="plan-day-body">${d.exercises.map((e,i)=>planExerciseRow(st,d,e,i)).join("")||'<p class="muted">Sem exercícios neste dia.</p>'}</div>`}
    </section>`;}).join("")}
    <button class="btn primary big-action" id="addDayFull">➕ Novo dia de treino</button>
  </div>`;
}
function lastLog(studentId, exerciseName){
  return DB.logs.filter(l=>l.studentId===studentId && l.exerciseName===exerciseName && l.date!==todayISO())
    .sort((a,b)=>a.date.localeCompare(b.date)).pop();
}
function videoEmbed(url){
  if(!url) return "";
  const yt=url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/shorts\/)([\w-]{6,})/);
  if(yt) return `<iframe class="video" src="https://www.youtube.com/embed/${yt[1]}" allowfullscreen loading="lazy"></iframe>`;
  if(/\.mp4($|\?)/.test(url)) return `<video class="video" src="${esc(url)}" controls playsinline></video>`;
  return `<p><a href="${esc(url)}" target="_blank" rel="noopener">▶️ Assistir vídeo de execução</a></p>`;
}
function exerciseCard(st,day,e,i){
  const last=lastLog(st.id,e.name);
  const todayLogs=DB.logs.filter(l=>l.studentId===st.id&&l.exerciseId===e.id&&l.date===todayISO());
  const vl=todayLogs.reduce((a,l)=>a+(+l.load||0)*(+l.reps||0),0);
  const comments=DB.comments.filter(c=>c.studentId===st.id&&c.exerciseId===e.id).slice(-3);
  return `<div class="ex" data-ex="${e.id}" data-day-id="${day.id}">
    <div class="row ex-head"><strong style="flex:1">${i+1}. ${esc(e.name)}</strong>
    ${methodBadge(e)}<button class="btn small evo-open-btn" data-evo-ex="${esc(e.name)}" aria-label="Evolução de ${esc(e.name)}" title="Ver gráficos de evolução deste exercício">📈</button>${exerciseOptionsButton(e)}</div>
    <p class="muted ex-meta">${e.sets} séries · ${esc(e.reps)} reps · descanso ${e.rest}s${last?` · última: ${last.load} kg × ${last.reps}`:""}${vl?` · volume load hoje: <strong>${vl} kg</strong>`:""}</p>
    ${exerciseQuickTools(e,i,day.exercises.length)}
    ${videoLinkRow(e)}
    ${e.video?`<details class="more video-details"><summary>▶️ Assistir execução</summary>${videoEmbed(e.video)}</details>`:""}
    ${Array.from({length:e.sets},(_,si)=>{
      const log=todayLogs.find(l=>l.setIndex===si)||{};
      const done=!!todayLogs.find(l=>l.setIndex===si);
      return `<div class="setrow ${done?"done":""}"><span>Série ${si+1}</span>
        <label>Carga kg<input type="number" step="0.5" min="0" data-f="load" data-si="${si}" value="${log.load??(last?last.load:"")}"></label>
        <label>Reps<input type="number" min="0" data-f="reps" data-si="${si}" value="${log.reps??""}"></label>
        <button class="btn small primary set-check ${done?"done":""}" data-save-set="${si}" aria-pressed="${done}" aria-label="${done?"Série "+(si+1)+" registrada — tocar para desfazer":"Registrar série "+(si+1)}" title="${done?"Série registrada ✓ — toque para desfazer":"Salvar série e iniciar descanso"}">✓</button></div>`;
    }).join("")}
    <details class="more"><summary>💬 Comentar${comments.length?" ("+comments.length+")":""}${isTrainer()?" · mais opções":""}</summary>
      <div class="row">
        <input placeholder="Comentário / link do seu vídeo de execução" data-comment>
        <button class="btn small" data-send-comment>Enviar</button>
      </div>
      ${comments.map(c=>`<p class="muted">💬 ${esc(c.author)}: ${esc(c.text)}</p>`).join("")}
      ${isTrainer()?`<div class="row" style="margin-top:8px"><button class="btn small danger" data-remove-ex>Retirar</button></div>`:""}
    </details>
  </div>`;
}

/* ---------- Modo execução: um exercício por vez (estilo limpo) ---------- */
function execVideoHtml(e){
  const url=e.video||"";
  const yt=url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/shorts\/)([\w-]{6,})/);
  if(yt) return `<button class="exec-video" data-exec-video="${yt[1]}" aria-label="Assistir vídeo de execução de ${esc(e.name)}">
    <img src="https://img.youtube.com/vi/${yt[1]}/hqdefault.jpg" alt="">
    <span class="exec-play">▶</span><span class="exec-video-label">Vídeo de execução</span></button>`;
  if(/\.mp4($|\?)/.test(url)) return `<video class="video exec-video-el" src="${esc(url)}" controls playsinline></video>`;
  if(url) return `<a class="exec-video exec-video-link" href="${esc(url)}" target="_blank" rel="noopener">
    <span class="exec-play">▶</span><span class="exec-video-label">Assistir vídeo de execução</span></a>`;
  return `<div class="exec-video exec-video-empty"><span class="exec-video-icon">🏋️</span>
    <span class="exec-video-label">${esc(e.group)} · sem vídeo de execução</span></div>`;
}
function viewExecucao(st,day){
  const total=day.exercises.length;
  execState.idx=Math.max(0,Math.min(execState.idx,total-1));
  const idx=execState.idx, e=day.exercises[idx];
  const last=lastLog(st.id,e.name);
  const todayLogs=DB.logs.filter(l=>l.studentId===st.id&&l.exerciseId===e.id&&l.date===todayISO())
    .sort((a,b)=>a.setIndex-b.setIndex);
  const logBySi={}; todayLogs.forEach(l=>logBySi[l.setIndex]=l);
  const nSets=Math.max(e.sets, todayLogs.length);
  const activeSi=Array.from({length:nSets},(_,si)=>si).find(si=>!logBySi[si]);
  const allDone=activeSi===undefined;
  const comments=DB.comments.filter(c=>c.studentId===st.id&&c.exerciseId===e.id);
  const tab=execState.tab||"series";
  const rows=Array.from({length:nSets},(_,si)=>{
    const log=logBySi[si]||{};
    const done=!!logBySi[si];
    return `<div class="exec-set ${done?"done":""} ${si===activeSi?"active":""}" data-exec-set="${si}">
      <span class="exec-set-num">${done?"✓":si+1}</span>
      <label>Reps<input type="number" min="0" inputmode="numeric" data-exec-f="reps" data-si="${si}"
        placeholder="${esc(String(e.reps).split("-")[0])}" value="${log.reps??""}"></label>
      <label>Peso (kg)<input type="number" step="0.5" min="0" inputmode="decimal" data-exec-f="load" data-si="${si}"
        placeholder="${last?last.load:"0"}" value="${log.load??(si===activeSi&&last?last.load:"")}"></label>
      <button class="btn small exec-set-menu-btn" data-exec-menu="${si}" aria-label="Opções da série ${si+1}" aria-expanded="false">⋮</button>
      <div class="exec-set-menu hidden" data-exec-menu-panel="${si}">
        <button class="btn small" data-exec-rest="${si}">⏱ Descanso ${e.rest||90}s</button>
        ${done?`<button class="btn small danger" data-exec-clear="${si}">Limpar série</button>`:""}
      </div>
    </div>`;
  }).join("");
  return `<div class="card exec-card">
    <div class="exec-top">
      <button class="btn small" id="execBack">← Lista</button>
      <div class="exec-title"><strong>Executando Treino</strong><small>${st.divisionName?esc(st.divisionName)+" · ":""}${esc(day.name)}</small></div>
      <span class="exec-pos">${idx+1}/${total}</span>
    </div>
    <div class="exec-progress">${day.exercises.map((x,i)=>`<button class="exec-seg ${i===idx?"now":i<idx?"past":""}" data-exec-goto="${i}" aria-label="Ir para ${esc(x.name)}"></button>`).join("")}</div>
    ${execVideoHtml(e)}
    <div class="exec-name-row"><h2>${esc(e.name)}</h2>${methodBadge(e)}<button class="btn small evo-open-btn" data-evo-ex="${esc(e.name)}" aria-label="Evolução de ${esc(e.name)}" title="Ver gráficos de evolução deste exercício">📈 Evolução</button></div>
    <p class="muted exec-meta">${e.sets} séries · ${esc(e.reps)} reps · ${esc(e.group)}${last?` · última: ${last.load} kg × ${last.reps}`:""}</p>
    <div class="exec-tabs" role="tablist">
      <button class="exec-tab ${tab==="series"?"active":""}" data-exec-tab="series" role="tab" aria-selected="${tab==="series"}">Séries</button>
      <button class="exec-tab ${tab==="comentarios"?"active":""}" data-exec-tab="comentarios" role="tab" aria-selected="${tab==="comentarios"}">Comentários${comments.length?" ("+comments.length+")":""}</button>
    </div>
    ${tab==="series"?`
    <div class="exec-sets">${rows}</div>
    <button class="btn ghost exec-rest-chip" id="execRest">⏱ Descanso entre séries: ${e.rest||90}s</button>
    <div class="exec-register-row">
      ${allDone
        ? (idx<total-1
          ? `<button class="btn primary big exec-register" id="execNext">Próximo exercício →</button>`
          : `<button class="btn primary big exec-register" id="execFinish">✅ Finalizar treino</button>`)
        : `<button class="btn primary big exec-register" id="execRegister">Registrar Série</button>`}
      <button class="btn exec-opts-btn" id="execOptsBtn" aria-expanded="false"
        aria-label="Opções do exercício: trocar, sequência, descanso e técnica avançada"
        title="Trocar exercício, sequência, descanso e técnica avançada">⋮</button>
    </div>
    <div class="hidden" id="execOptsPanel">
      ${isTrainer()?`<div class="ex-options-panel exec-seq-panel">
        <div class="ex-opt-section"><span class="ex-opt-title">↕️ Sequência do treino — mude a qualquer momento</span>
        ${day.exercises.map((x,i)=>`<div class="exec-seq-row ${i===idx?"now":""}">
          <span class="exec-seq-name">${i+1}. ${esc(x.name)}${i===idx?" · executando":""}</span>
          <button class="btn small" data-exec-seq-up="${i}" ${i===0?"disabled":""} aria-label="Subir ${esc(x.name)}">↑</button>
          <button class="btn small" data-exec-seq-down="${i}" ${i===total-1?"disabled":""} aria-label="Descer ${esc(x.name)}">↓</button>
        </div>`).join("")}</div>
      </div>`+exerciseQuickTools(e,idx,total).replace("ex-options-panel hidden","ex-options-panel"):`<div class="ex-options-panel exec-student-opts">
        <div class="ex-opt-section"><span class="ex-opt-title">🏋️ Técnica avançada (método)</span>
          <p class="exec-opt-info">${esc(e.method||"Séries fixas")}</p></div>
        <div class="ex-opt-section"><span class="ex-opt-title">⏱ Descanso entre séries</span>
          <p class="exec-opt-info">${e.rest||90}s</p></div>
        <div class="ex-opt-section"><span class="ex-opt-title">⇄ Trocar exercício</span>
          <p class="muted">Quem troca o exercício e a sequência é o Ruan, para não bagunçar seu planejamento. Peça por aqui:</p>
          <button class="btn small primary" id="execAskSwap">Pedir troca ao treinador</button></div>
      </div>`}
    </div>
    `:`<div class="exec-comments">
      ${comments.map(c=>`<p class="exec-comment">💬 <strong>${esc(c.author)}:</strong> ${esc(c.text)}</p>`).join("")||'<p class="muted">Nenhum comentário ainda neste exercício.</p>'}
      <div class="row"><input placeholder="Comentário / link do seu vídeo de execução" data-exec-comment value="${esc(execCommentPrefill)}">
      <button class="btn small" data-exec-send-comment>Enviar</button></div>
    </div>`}
    <div class="exec-nav">
      <button class="btn" id="execPrev" ${idx===0?"disabled":""}>← Anterior</button>
      <button class="btn" id="execNextEx" ${idx===total-1?"disabled":""}>Próximo →</button>
    </div>
  </div>`;
}
function bindExecucao(st,day){
  const idx=execState.idx, e=day.exercises[idx]; if(!e) return;
  const back=$("#execBack"); if(back) back.onclick=()=>{execState=null;render();window.scrollTo(0,0);};
  document.querySelectorAll("[data-exec-goto]").forEach(b=>b.onclick=()=>{execState.idx=+b.dataset.execGoto;render();window.scrollTo(0,0);});
  document.querySelectorAll("[data-exec-tab]").forEach(b=>b.onclick=()=>{execState.tab=b.dataset.execTab;render();});
  const prev=$("#execPrev"); if(prev) prev.onclick=()=>{execState.idx--;execState.tab="series";render();window.scrollTo(0,0);};
  const nextEx=$("#execNextEx"); if(nextEx) nextEx.onclick=()=>{execState.idx++;execState.tab="series";render();window.scrollTo(0,0);};
  const next=$("#execNext"); if(next) next.onclick=()=>{execState.idx++;execState.tab="series";render();window.scrollTo(0,0);};
  const rest=$("#execRest"); if(rest) rest.onclick=()=>startTimer(e.rest||90);
  const vid=document.querySelector("[data-exec-video]");
  if(vid) vid.onclick=()=>{ vid.outerHTML=`<iframe class="video exec-video-el" src="https://www.youtube.com/embed/${vid.dataset.execVideo}?autoplay=1" allowfullscreen allow="autoplay"></iframe>`; };
  document.querySelectorAll("[data-exec-menu]").forEach(btn=>btn.onclick=()=>{
    const panel=document.querySelector(`[data-exec-menu-panel="${btn.dataset.execMenu}"]`);
    const abrir=panel.classList.contains("hidden");
    document.querySelectorAll("[data-exec-menu-panel]").forEach(p=>p.classList.add("hidden"));
    document.querySelectorAll("[data-exec-menu]").forEach(b=>b.setAttribute("aria-expanded","false"));
    if(abrir){ panel.classList.remove("hidden"); btn.setAttribute("aria-expanded","true"); }
  });
  document.querySelectorAll("[data-exec-rest]").forEach(b=>b.onclick=()=>startTimer(e.rest||90));
  document.querySelectorAll("[data-exec-clear]").forEach(b=>b.onclick=()=>{
    const si=+b.dataset.execClear;
    DB.logs=DB.logs.filter(l=>!(l.studentId===st.id&&l.exerciseId===e.id&&l.date===todayISO()&&l.setIndex===si));
    save(); toast("Série "+(si+1)+" limpa"); render();
  });
  const reg=$("#execRegister");
  if(reg) reg.onclick=()=>{
    const get=(f,si)=>{const el=document.querySelector(`[data-exec-f="${f}"][data-si="${si}"]`);return el?el.value:"";};
    const todayLogs=DB.logs.filter(l=>l.studentId===st.id&&l.exerciseId===e.id&&l.date===todayISO());
    const logBySi={}; todayLogs.forEach(l=>logBySi[l.setIndex]=l);
    let si=null;
    for(let i=0;i<Math.max(e.sets,todayLogs.length);i++){
      const reps=parseInt(get("reps",i))||0;
      if(reps && (!logBySi[i] || logBySi[i].reps!==reps || (logBySi[i].load||0)!==(parseFloat(get("load",i))||0))){ si=i; break; }
    }
    if(si===null) return toast("Informe as repetições da série");
    const load=parseFloat(get("load",si))||0, reps=parseInt(get("reps",si))||0, rir=null;
    const prevBest=Math.max(0,...DB.logs.filter(l=>l.studentId===st.id&&l.exerciseName===e.name).map(l=>l.load||0));
    DB.logs=DB.logs.filter(l=>!(l.studentId===st.id&&l.exerciseId===e.id&&l.date===todayISO()&&l.setIndex===si));
    DB.logs.push({id:uid(),studentId:st.id,exerciseId:e.id,exerciseName:e.name,group:e.group,date:todayISO(),setIndex:si,load,reps,rir});
    save(); syncSetLog(st,e,si,load,reps,rir);
    const top=parseInt(String(e.reps).split("-").pop());
    toast(load>prevBest && prevBest>0 ? "🏆 Recorde de carga!" : (top && reps>=top ? "Topo da faixa! Sugestão: aumente a carga na próxima. 📈" : "Série "+(si+1)+" registrada ✓"));
    render();
    const row=document.querySelector(`[data-exec-set="${si}"]`);
    if(row){ row.classList.add("just-done"); }
    startTimer(e.rest||90,"✓ Série "+(si+1)+" registrada · Descanso");
  };
  const fin=$("#execFinish");
  if(fin) fin.onclick=()=>{
    DB.sessions=DB.sessions.filter(s=>!(s.studentId===st.id&&s.date===todayISO()));
    DB.sessions.push({id:uid(),studentId:st.id,date:todayISO(),dayName:day.name,comment:""});
    save(); syncSession(st, day.name, ""); toast("Treino finalizado! 🎉");
    execState=null; currentTab="progresso"; render(); window.scrollTo(0,0);
  };
  /* ⋮ ao lado de Registrar Série: trocar, sequência, descanso, técnica */
  const optsBtn=$("#execOptsBtn"), optsPanel=$("#execOptsPanel");
  if(optsBtn && optsPanel) optsBtn.onclick=()=>{
    const abrir=optsPanel.classList.contains("hidden");
    optsPanel.classList.toggle("hidden",!abrir);
    optsBtn.setAttribute("aria-expanded",String(abrir));
    if(abrir) optsPanel.scrollIntoView({behavior:"smooth",block:"nearest"});
  };
  const askSwap=$("#execAskSwap");
  if(askSwap) askSwap.onclick=()=>{
    execCommentPrefill="Ruan, posso trocar o exercício "+e.name+"? Motivo: ";
    execState.tab="comentarios"; render();
    const inp=document.querySelector("[data-exec-comment]"); if(inp) inp.focus();
  };
  if(isTrainer()){
    const moverSeq=(from,to)=>{
      if(from===idx) execState.idx=to;
      else if(from<idx && to>=idx) execState.idx=idx-1;
      else if(from>idx && to<=idx) execState.idx=idx+1;
      moverExercicio(st,day,from,to);
      const b=$("#execOptsBtn"); if(b && $("#execOptsPanel").classList.contains("hidden")) b.click();
    };
    optsPanel.querySelectorAll("[data-exec-seq-up]").forEach(b=>b.onclick=()=>{const i=+b.dataset.execSeqUp; if(i>0) moverSeq(i,i-1);});
    optsPanel.querySelectorAll("[data-exec-seq-down]").forEach(b=>b.onclick=()=>{const i=+b.dataset.execSeqDown; if(i<day.exercises.length-1) moverSeq(i,i+1);});
    const up=optsPanel.querySelector("[data-up]"), down=optsPanel.querySelector("[data-down]");
    if(up) up.onclick=()=>{ if(idx>0){ execState.idx=idx-1; moverExercicio(st,day,idx,idx-1); } };
    if(down) down.onclick=()=>{ if(idx<day.exercises.length-1){ execState.idx=idx+1; moverExercicio(st,day,idx,idx+1); } };
    const restInput=optsPanel.querySelector("[data-rest-input]");
    const setRest=v=>{
      const nv=Math.max(0,Math.min(600,Math.round(+v||0)));
      if(nv===e.rest){ if(restInput) restInput.value=e.rest; return; }
      e.rest=nv; save();
      if(restInput) restInput.value=nv;
      const chip=$("#execRest"); if(chip) chip.textContent="⏱ Descanso entre séries: "+nv+"s";
      syncSoon(st,"⏱ Descanso de "+e.name+": "+nv+"s ✓");
    };
    const restMinus=optsPanel.querySelector("[data-rest-minus]"), restPlus=optsPanel.querySelector("[data-rest-plus]");
    if(restMinus) restMinus.onclick=()=>setRest((e.rest||0)-15);
    if(restPlus) restPlus.onclick=()=>setRest((e.rest||0)+15);
    if(restInput){
      restInput.onchange=()=>setRest(restInput.value);
      restInput.onkeydown=ev=>{ if(ev.key==="Enter"){ ev.preventDefault(); restInput.blur(); } };
    }
    const methodSel=optsPanel.querySelector("[data-method-select]");
    if(methodSel) methodSel.onchange=()=>{
      if(!methodSel.value || methodSel.value===e.method) return;
      e.method=methodSel.value; save();
      const badge=document.querySelector(".exec-name-row [data-method-badge]");
      if(badge) badge.textContent=e.method;
      syncSoon(st,"🏋️ Técnica de "+e.name+": "+e.method+" ✓");
    };
    const swapPanel=optsPanel.querySelector("[data-swap-panel]");
    if(swapPanel){
      const groupSel=swapPanel.querySelector("[data-swap-group]");
      const libSel=swapPanel.querySelector("[data-swap-lib]");
      const nameInput=swapPanel.querySelector("[data-swap-name]");
      const keepVideo=swapPanel.querySelector("[data-swap-keep-video]");
      const fillLib=()=>{ libSel.innerHTML=swapLibraryOptions(groupSel.value, e.name); };
      fillLib(); groupSel.onchange=fillLib;
      const apply=swapPanel.querySelector("[data-swap-apply]");
      if(apply) apply.onclick=()=>{
        const novoNome=(nameInput.value||"").trim()||libSel.value;
        if(!novoNome) return toast("Escolha um exercício da biblioteca ou digite o nome.");
        const antigo=e.name;
        e.name=novoNome; e.group=groupSel.value;
        const videoBiblioteca=libraryVideoFor(novoNome);
        let notaVideo="";
        if(keepVideo.checked && e.video){ notaVideo=" Vídeo atual mantido."; }
        else if(videoBiblioteca){ e.video=videoBiblioteca; notaVideo=" ▶ Vídeo da biblioteca entrou sozinho."; }
        else if(novoNome!==antigo && e.video){ e.video=""; notaVideo=" Sem vídeo na biblioteca: cole o link do novo exercício."; }
        save(); render();
        syncSoon(st,"⇄ "+antigo+" → "+novoNome+" ✓"+notaVideo);
      };
    }
    const editBtn=optsPanel.querySelector("[data-edit-ex]");
    if(editBtn) editBtn.onclick=()=>{
      const name=prompt("Nome:",e.name); if(name===null) return; e.name=name;
      e.group=prompt("Grupamento:",e.group)||e.group;
      e.sets=Math.max(1,parseInt(prompt("Séries:",e.sets))||e.sets);
      e.reps=prompt("Faixa de repetições (ex.: 8-12):",e.reps)||e.reps;
      e.rest=Math.max(0,parseInt(prompt("Descanso (segundos):",e.rest))||e.rest);
      e.method=prompt("Técnica avançada (método) ("+METHODS.join(", ")+"):",e.method)||e.method;
      e.video=prompt("Link do vídeo de execução (YouTube/Instagram/MP4):",e.video||libraryVideoFor(e.name))??e.video;
      oferecerSalvarNaBiblioteca(e.name, e.group, e.video);
      save(); render(); syncStudent(st); toast("Exercício atualizado e sincronizando ✓");
    };
  }
  const send=document.querySelector("[data-exec-send-comment]");
  if(send) send.onclick=()=>{
    const inp=document.querySelector("[data-exec-comment]");
    const text=inp.value.trim(); if(!text) return;
    DB.comments.push({id:uid(),studentId:st.id,exerciseId:e.id,author:isTrainer()?"Treinador":st.name,text,date:todayISO()});
    execCommentPrefill="";
    save(); toast("Comentário enviado"); render();
  };
}

function bindTreino(){
  bindStudentPicker(); bindShortcuts(); bindEvoButtons();
  const st=student(); if(!st) return;
  document.querySelectorAll("[data-week]").forEach(sel=>sel.onchange=()=>{st.week[+sel.dataset.week]=sel.value||null;save();render();syncSoon(st,WEEKDAYS[+sel.dataset.week]+": "+weekDayName(st,+sel.dataset.week)+" ✓");});
  bindWeekDrag(st);
  const daySel=$("#daySel"); if(daySel) daySel.onchange=()=>{selectedDayIdx=+daySel.value;render();};
  const print=$("#printPdf"); if(print) print.onclick=()=>window.print();
  document.querySelectorAll("[data-rename-student-division]").forEach(b=>b.onclick=()=>{const n=prompt("Nome da divisão (mantém a estrutura):",st.divisionName||"");if(n&&n.trim()){st.divisionName=n.trim();save();render();syncStudent(st);toast("Divisão renomeada ✓");}});
  const rename=$("#renameDay"); if(rename) rename.onclick=()=>{const d=st.days[selectedDayIdx];if(!d) return;const n=prompt("Nome do treino:",d.name);if(n){d.name=n;save();render();syncStudent(st);}};
  const criarDia=()=>{const n=prompt("Nome do novo dia de treino:","Novo treino");if(n){st.days.push({id:uid(),name:n,exercises:[]});selectedDayIdx=st.days.length-1;save();render();syncStudent(st);}};
  const addDay=$("#addDay"); if(addDay) addDay.onclick=criarDia;
  const addDayTop=$("#addDayTop"); if(addDayTop) addDayTop.onclick=criarDia;
  const emptyAddDay=$("#emptyAddDay"); if(emptyAddDay) emptyAddDay.onclick=criarDia;
  const irDivisoes=()=>{currentTab="divisoes";render();window.scrollTo(0,0);};
  const editDivision=$("#editDivision"); if(editDivision) editDivision.onclick=irDivisoes;
  const emptyDivision=$("#emptyDivision"); if(emptyDivision) emptyDivision.onclick=irDivisoes;
  document.querySelectorAll("[data-day-chip]").forEach(b=>b.onclick=()=>{selectedDayIdx=+b.dataset.dayChip;render();const c=$("#dayCard"); if(c) c.scrollIntoView({behavior:"smooth",block:"start"});});
  const inviteTop=$("#inviteStudentTop"); if(inviteTop) inviteTop.onclick=()=>enviarConvite(st);
  const editTop=$("#editExercisesTop"); if(editTop) editTop.onclick=()=>{
    if(!st.days.length){ toast("Primeiro escolha uma divisão ou crie um dia de treino."); return; }
    const c=$("#dayCard"); if(c) c.scrollIntoView({behavior:"smooth",block:"start"});
    toast("Toque em ⋮ ao lado do exercício: sequência, descanso, substituir e editar.");
  };
  const modeDia=$("#planModeDia"); if(modeDia) modeDia.onclick=()=>{planViewMode="dia";render();};
  const modeCompleto=$("#planModeCompleto"); if(modeCompleto) modeCompleto.onclick=()=>{planViewMode="completo";render();const c=$("#planFullCard"); if(c) c.scrollIntoView({behavior:"smooth",block:"start"});};
  const acrescentarExercicioEm=(targetDay)=>{
    const name=prompt("Nome do exercício:"); if(!name) return;
    const group=prompt("Grupamento ("+GROUPS.join(", ")+"):","Quadríceps")||"Outro";
    const novo=ex(name,group);
    novo.sets=Math.max(1,parseInt(prompt("Séries:","3"))||3);
    novo.reps=prompt("Faixa de repetições (ex.: 8-12):","8-12")||"8-12";
    novo.rest=Math.max(0,parseInt(prompt("Descanso (segundos):","90"))||90);
    novo.method=prompt("Método ("+METHODS.join(", ")+"):","Séries fixas")||"Séries fixas";
    novo.video=prompt("Link do vídeo de execução (YouTube/Instagram/MP4) — pode deixar vazio:",libraryVideoFor(novo.name))||"";
    oferecerSalvarNaBiblioteca(novo.name, novo.group, novo.video);
    targetDay.exercises.push(novo); save(); render(); syncStudent(st);
    toast("Exercício acrescentado ✓");
  };
  document.querySelectorAll("[data-toggle-plan-day]").forEach(b=>b.onclick=()=>{
    const d=st.days[+b.dataset.togglePlanDay]; if(!d) return;
    const key=planDayKey(st,d);
    if(collapsedPlanDays.has(key)) collapsedPlanDays.delete(key); else collapsedPlanDays.add(key);
    saveCollapsedPlanDays(); render();
  });
  const collapseAll=$("#collapseAllDays");
  if(collapseAll) collapseAll.onclick=()=>{st.days.forEach(d=>collapsedPlanDays.add(planDayKey(st,d)));saveCollapsedPlanDays();render();};
  const expandAll=$("#expandAllDays");
  if(expandAll) expandAll.onclick=()=>{st.days.forEach(d=>collapsedPlanDays.delete(planDayKey(st,d)));saveCollapsedPlanDays();render();};
  document.querySelectorAll("[data-plan-day-name]").forEach(inp=>{
    inp.onchange=()=>{
      const d=st.days[+inp.dataset.planDayName]; if(!d) return;
      const n=inp.value.trim();
      if(!n){ inp.value=d.name; toast("O nome do dia não pode ficar vazio."); return; }
      if(n===d.name) return;
      d.name=n; save(); render(); syncStudent(st); toast("Nome atualizado ✓");
    };
    inp.onkeydown=e=>{ if(e.key==="Enter"){ e.preventDefault(); inp.blur(); } };
  });
  document.querySelectorAll("[data-add-ex-plan]").forEach(b=>b.onclick=()=>{
    const d=st.days[+b.dataset.addExPlan]; if(d) acrescentarExercicioEm(d);
  });
  const addDayFull=$("#addDayFull"); if(addDayFull) addDayFull.onclick=criarDia;
  const day=st.days[selectedDayIdx];
  if(execState && day && execState.dayId===day.id){ bindExecucao(st,day); return; }
  const startExec=$("#startExec");
  if(startExec && day) startExec.onclick=()=>{execState={dayId:day.id,idx:0,tab:"series"};render();window.scrollTo(0,0);};
  document.querySelectorAll("[data-exec-ex]").forEach(b=>b.onclick=()=>{if(day){execState={dayId:day.id,idx:+b.dataset.execEx,tab:"series"};render();window.scrollTo(0,0);}});
  const acrescentarExercicio=()=>{ if(day) acrescentarExercicioEm(day); };
  const acrescentarExercicioOld=()=>{
    const name=prompt("Nome do exercício:"); if(!name) return;
    const group=prompt("Grupamento ("+GROUPS.join(", ")+"):","Quadríceps")||"Outro";
    const novo=ex(name,group);
    novo.sets=Math.max(1,parseInt(prompt("Séries:","3"))||3);
    novo.reps=prompt("Faixa de repetições (ex.: 8-12):","8-12")||"8-12";
    novo.method=prompt("Método ("+METHODS.join(", ")+"):","Séries fixas")||"Séries fixas";
    novo.video=prompt("Link do vídeo de execução (YouTube/Instagram/MP4) — pode deixar vazio:",libraryVideoFor(novo.name))||"";
    oferecerSalvarNaBiblioteca(novo.name, novo.group, novo.video);
    day.exercises.push(novo); save(); render(); syncStudent(st);
    toast("Exercício acrescentado ✓");
  };
  const addEx=$("#addExercise"); if(addEx) addEx.onclick=acrescentarExercicio;
  const addExTop=$("#addExerciseTop"); if(addExTop) addExTop.onclick=acrescentarExercicio;
  document.querySelectorAll(".ex").forEach(card=>{
    const cardDay=st.days.find(d=>d.id===card.dataset.dayId)||day; if(!cardDay) return;
    const e=cardDay.exercises.find(x=>x.id===card.dataset.ex); if(!e) return;
    card.querySelectorAll("[data-save-set]").forEach(btn=>btn.onclick=()=>{
      const si=+btn.dataset.saveSet;
      const get=f=>card.querySelector(`[data-f="${f}"][data-si="${si}"]`).value;
      const load=parseFloat(get("load"))||0, reps=parseInt(get("reps"))||0, rir=null;
      const existing=DB.logs.find(l=>l.studentId===st.id&&l.exerciseId===e.id&&l.date===todayISO()&&l.setIndex===si);
      /* Já registrada (verde) e sem mudar carga/reps: tocar desfaz e volta ao amarelo.
         Se mudou algum valor, tocar atualiza o registro e continua verde. */
      if(existing && (existing.load||0)===load && (existing.reps||0)===reps){
        DB.logs=DB.logs.filter(l=>l!==existing);
        save(); syncDeleteSetLog(st,e,si);
        toast("Série "+(si+1)+" desfeita"); render(); return;
      }
      if(!reps) return toast("Informe as repetições");
      const prevBest=Math.max(0,...DB.logs.filter(l=>l.studentId===st.id&&l.exerciseName===e.name).map(l=>l.load||0));
      DB.logs=DB.logs.filter(l=>!(l.studentId===st.id&&l.exerciseId===e.id&&l.date===todayISO()&&l.setIndex===si));
      DB.logs.push({id:uid(),studentId:st.id,exerciseId:e.id,exerciseName:e.name,group:e.group,date:todayISO(),setIndex:si,load,reps,rir});
      save(); syncSetLog(st,e,si,load,reps,rir);
      const top=parseInt(String(e.reps).split("-").pop());
      toast(load>prevBest && prevBest>0 ? "🏆 Recorde de carga!" : (top && reps>=top ? "Topo da faixa! Sugestão: aumente a carga na próxima. 📈" : "Série salva ✓"));
      startTimer(e.rest||90); render();
    });
    const send=card.querySelector("[data-send-comment]");
    if(send) send.onclick=()=>{
      const text=card.querySelector("[data-comment]").value.trim(); if(!text) return;
      DB.comments.push({id:uid(),studentId:st.id,exerciseId:e.id,author:isTrainer()?"Treinador":st.name,text,date:todayISO()});
      save(); toast("Comentário enviado"); render();
    };
    const edit=card.querySelector("[data-edit-ex]");
    if(edit) edit.onclick=()=>{
      const name=prompt("Nome:",e.name); if(name===null) return; e.name=name;
      e.group=prompt("Grupamento:",e.group)||e.group;
      e.sets=Math.max(1,parseInt(prompt("Séries:",e.sets))||e.sets);
      e.reps=prompt("Faixa de repetições (ex.: 8-12):",e.reps)||e.reps;
      e.rest=Math.max(0,parseInt(prompt("Descanso (segundos):",e.rest))||e.rest);
      e.method=prompt("Método ("+METHODS.join(", ")+"):",e.method)||e.method;
      e.video=prompt("Link do vídeo de execução (YouTube/Instagram/MP4):",e.video||libraryVideoFor(e.name))??e.video;
      oferecerSalvarNaBiblioteca(e.name, e.group, e.video);
      save(); render(); syncStudent(st); toast("Exercício atualizado e sincronizando ✓");
    };
    const saveLibrary=card.querySelector("[data-save-library]");
    if(saveLibrary) saveLibrary.onclick=()=>upsertLibraryEntry(e.name, e.group, e.video);
    const saveVideo=card.querySelector("[data-save-video]");
    if(saveVideo){
      const inp=card.querySelector("[data-video-input]");
      const salvarLink=()=>{
        let url=(inp.value||"").trim();
        if(url && !/^https?:\/\//i.test(url)) url="https://"+url;
        if(url){
          let ok=false;
          try{ const u=new URL(url); ok=(u.protocol==="http:"||u.protocol==="https:") && u.hostname.includes("."); }catch(err){}
          if(!ok){ toast("Link inválido — cole um link completo (YouTube, Instagram ou MP4)."); inp.focus(); return; }
        }
        if(url===(e.video||"")){ toast(url?"Esse já é o link atual ✓":"Este exercício já está sem link."); return; }
        e.video=url; save(); render(); syncStudent(st);
        toast(url?"🔗 Link do vídeo atualizado e sincronizando ✓":"Link removido — exercício sem vídeo.");
        if(url) oferecerSalvarNaBiblioteca(e.name, e.group, url);
      };
      saveVideo.onclick=salvarLink;
      if(inp) inp.onkeydown=ev=>{ if(ev.key==="Enter"){ ev.preventDefault(); salvarLink(); } };
    }
    const up=card.querySelector("[data-up]"), down=card.querySelector("[data-down]"), rem=card.querySelector("[data-remove-ex]");
    const idx=()=>cardDay.exercises.findIndex(x=>x.id===e.id);
    if(up) up.onclick=()=>{const i=idx(); if(i>0) moverExercicio(st,cardDay,i,i-1);};
    if(down) down.onclick=()=>{const i=idx(); if(i<cardDay.exercises.length-1) moverExercicio(st,cardDay,i,i+1);};
    if(rem) rem.onclick=()=>{if(confirm("Retirar "+e.name+"?")){cardDay.exercises=cardDay.exercises.filter(x=>x.id!==e.id);save();render();syncStudent(st);}};
    /* Intervalo ali mesmo: − / + de 15s ou digitar */
    const restInput=card.querySelector("[data-rest-input]");
    const setRest=v=>{
      const nv=Math.max(0,Math.min(600,Math.round(+v||0)));
      if(nv===e.rest){ if(restInput) restInput.value=e.rest; return; }
      e.rest=nv; save();
      if(restInput) restInput.value=nv;
      const meta=card.querySelector(".ex-meta");
      if(meta) meta.textContent=meta.textContent.replace(/descanso \d+s/,"descanso "+nv+"s");
      syncSoon(st,"⏱ Intervalo de "+e.name+": "+nv+"s ✓");
    };
    const restMinus=card.querySelector("[data-rest-minus]"), restPlus=card.querySelector("[data-rest-plus]");
    if(restMinus) restMinus.onclick=()=>setRest((e.rest||0)-15);
    if(restPlus) restPlus.onclick=()=>setRest((e.rest||0)+15);
    if(restInput){
      restInput.onchange=()=>setRest(restInput.value);
      restInput.onkeydown=ev=>{ if(ev.key==="Enter"){ ev.preventDefault(); restInput.blur(); } };
    }
    /* Aba de opções ao lado do exercício (⋮): sequência, descanso, substituir.
       Abrir uma fecha as outras, para a tela ficar limpa. */
    const optBtn=card.querySelector("[data-ex-options]"), optPanel=card.querySelector("[data-ex-options-panel]");
    if(optBtn && optPanel){
      optBtn.onclick=()=>{
        const abrir=optPanel.classList.contains("hidden");
        document.querySelectorAll("[data-ex-options-panel]").forEach(p=>p.classList.add("hidden"));
        document.querySelectorAll("[data-ex-options]").forEach(b=>b.setAttribute("aria-expanded","false"));
        if(abrir){
          optPanel.classList.remove("hidden");
          optBtn.setAttribute("aria-expanded","true");
          optPanel.scrollIntoView({behavior:"smooth",block:"nearest"});
        }
      };
    }
    /* Método utilizado: trocar no painel atualiza o selo ao lado do exercício */
    const methodSel=card.querySelector("[data-method-select]");
    if(methodSel) methodSel.onchange=()=>{
      if(!methodSel.value || methodSel.value===e.method) return;
      e.method=methodSel.value; save();
      const badge=card.querySelector("[data-method-badge]");
      if(badge) badge.textContent=e.method;
      syncSoon(st,"🏋️ Método de "+e.name+": "+e.method+" ✓");
    };
    /* Substituir exercício: biblioteca por grupamento ou nome livre */
    const swapPanel=card.querySelector("[data-swap-panel]");
    if(swapPanel){
      const groupSel=swapPanel.querySelector("[data-swap-group]");
      const libSel=swapPanel.querySelector("[data-swap-lib]");
      const nameInput=swapPanel.querySelector("[data-swap-name]");
      const keepVideo=swapPanel.querySelector("[data-swap-keep-video]");
      const fillLib=()=>{ libSel.innerHTML=swapLibraryOptions(groupSel.value, e.name); };
      fillLib();
      groupSel.onchange=fillLib;
      const apply=swapPanel.querySelector("[data-swap-apply]");
      if(apply) apply.onclick=()=>{
        const novoNome=(nameInput.value||"").trim()||libSel.value;
        if(!novoNome) return toast("Escolha um exercício da biblioteca ou digite o nome.");
        const antigo=e.name;
        e.name=novoNome; e.group=groupSel.value;
        const videoBiblioteca=libraryVideoFor(novoNome);
        let notaVideo="";
        if(keepVideo.checked && e.video){ notaVideo=" Vídeo atual mantido."; }
        else if(videoBiblioteca){ e.video=videoBiblioteca; notaVideo=" ▶ Vídeo da biblioteca entrou sozinho."; }
        else if(novoNome!==antigo && e.video){ e.video=""; notaVideo=" Sem vídeo na biblioteca: cole o link do novo exercício."; }
        save(); render();
        syncSoon(st,"⇄ "+antigo+" → "+novoNome+" ✓"+notaVideo);
      };
    }
    /* Arrastar para mudar a ordem (mesmo dia) */
    const dragHandle=card.querySelector("[data-drag-ex]");
    if(dragHandle){
      dragHandle.addEventListener("keydown",ev=>{
        const i=idx();
        if(ev.key==="ArrowUp" && i>0){ ev.preventDefault(); moverExercicio(st,cardDay,i,i-1); }
        if(ev.key==="ArrowDown" && i<cardDay.exercises.length-1){ ev.preventDefault(); moverExercicio(st,cardDay,i,i+1); }
      });
      dragHandle.addEventListener("pointerdown",ev=>{
        if(ev.button!==undefined && ev.button!==0) return;
        const from=idx(); if(from<0) return;
        card.classList.add("drag-source");
        let insertAt=from;
        const cards=[...document.querySelectorAll('.ex[data-day-id="'+cardDay.id+'"]')];
        const clear=()=>cards.forEach(c=>c.classList.remove("drop-before","drop-after","drag-source"));
        startPointerDrag(ev, "⠿ "+e.name,
          (x,y)=>{
            cards.forEach(c=>c.classList.remove("drop-before","drop-after"));
            if(x<0){ clear(); return; }
            const el=document.elementFromPoint(x,y);
            const target=el&&el.closest?el.closest(".ex"):null;
            if(!target || target.dataset.dayId!==cardDay.id){ insertAt=from; return; }
            const t=cardDay.exercises.findIndex(x2=>x2.id===target.dataset.ex);
            if(t<0){ insertAt=from; return; }
            const r=target.getBoundingClientRect();
            const after=y>r.top+r.height/2;
            target.classList.add(after?"drop-after":"drop-before");
            insertAt=after?t+1:t;
            if(insertAt>from) insertAt--;
          },
          ()=>{ const to=insertAt; clear(); moverExercicio(st,cardDay,from,to); });
      });
    }
  });
  const finish=$("#finishWorkout");
  if(finish) finish.onclick=()=>{
    const comment=$("#sessionComment").value.trim();
    DB.sessions=DB.sessions.filter(s=>!(s.studentId===st.id&&s.date===todayISO()));
    DB.sessions.push({id:uid(),studentId:st.id,date:todayISO(),dayName:day.name,comment});
    save(); syncSession(st, day.name, comment); toast("Treino finalizado! 🎉"); currentTab="progresso"; render();
  };
}


/* ---------- Chat treinador ↔ aluno ---------- */
function chatMessagesFor(st){
  return (DB.messages||[]).filter(m=>m.studentId===st.id)
    .sort((a,b)=>String(a.createdAt||"").localeCompare(String(b.createdAt||"")));
}
function traduzErroChat(err){
  const msg=String((err && err.message)||err||"");
  if(/messages|student_messages|student_send_message|schema cache|does not exist|permission denied|404/i.test(msg))
    return "Chat ainda não ativado no banco: rode o arquivo supabase/chat.sql no SQL Editor do Supabase e toque em Atualizar.";
  if(/fetch|network|failed to fetch|load failed|tempo esgotado/i.test(msg))
    return "Falha de conexão ao carregar o chat. Confira a internet e toque em Atualizar.";
  return "Não carregou o chat: "+msg;
}
async function refreshChat(st, force){
  if(!st || !sb || !session) return false;
  const key=session.role+":"+st.id;
  if(!force && lastChatRefresh.key===key && Date.now()-lastChatRefresh.at<5000) return false;
  lastChatRefresh={key, at:Date.now()};
  try{
    let rows=null;
    if(session.role==="student"){
      const {data,error} = await comTimeout(sb.rpc("student_messages",{p_code:st.code}), 20000);
      if(error) throw error;
      if(!data) throw new Error("student_messages retornou vazio");
      rows=data;
    } else if(trainerUser && isUuid(st.remoteId)){
      const {data,error} = await comTimeout(sb.from("messages").select("*").eq("student_id",st.remoteId).order("created_at"), 20000);
      if(error) throw error;
      rows=data||[];
      // Abrir a conversa marca as mensagens do aluno como lidas.
      const unreadIds=rows.filter(m=>m.sender==="student"&&!m.read_at).map(m=>m.id);
      if(unreadIds.length){
        const now=new Date().toISOString();
        await sb.from("messages").update({read_at:now}).in("id",unreadIds);
        rows=rows.map(m=>unreadIds.includes(m.id)?{...m,read_at:now}:m);
      }
    } else return false;
    const remoteIds=new Set(rows.map(m=>m.id));
    const pendingLocal=(DB.messages||[]).filter(m=>m.studentId===st.id && m.failed && !remoteIds.has(m.id));
    DB.messages=(DB.messages||[]).filter(m=>m.studentId!==st.id)
      .concat(rows.map(m=>({id:m.id, studentId:st.id, sender:m.sender, body:m.body, createdAt:m.created_at, readAt:m.read_at||null})))
      .concat(pendingLocal);
    chatSyncError="";
    save();
    return true;
  }catch(e){
    console.warn("refreshChat", e);
    chatSyncError=traduzErroChat(e);
    return false;
  }
}
async function syncChatMessage(st, msg){
  if(!sb) return true; // demonstração local
  try{
    if(session && session.role==="student"){
      const {data,error} = await comTimeout(sb.rpc("student_send_message",{p_code:st.code,p_body:msg.body}), 20000);
      if(error || !data) throw error || new Error("student_send_message retornou vazio");
      msg.id=data.id; msg.createdAt=data.created_at; msg.readAt=data.read_at||null;
    } else if(trainerUser && isUuid(st.remoteId)){
      const {data,error} = await comTimeout(sb.from("messages")
        .insert({student_id:st.remoteId,sender:"trainer",body:msg.body}).select("*").single(), 20000);
      if(error) throw error;
      msg.id=data.id; msg.createdAt=data.created_at; msg.readAt=data.read_at||null;
    } else throw new Error("Aluno ainda não salvo no banco.");
    msg.failed=false; chatSyncError="";
    save();
    return true;
  }catch(e){
    console.warn("syncChatMessage", e);
    msg.failed=true; chatSyncError=traduzErroChat(e);
    save();
    return false;
  }
}
function fmtChatTime(iso){
  if(!iso) return "";
  const d=new Date(iso);
  if(isNaN(d)) return "";
  const hoje=new Date().toDateString()===d.toDateString();
  const hora=d.toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"});
  return hoje ? hora : d.toLocaleDateString("pt-BR",{day:"2-digit",month:"2-digit"})+" "+hora;
}
function viewChat(){
  const st=student(); if(!st) return `<div class="card">Nenhum aluno.</div>`;
  const msgs=chatMessagesFor(st);
  const mySender=isTrainer()?"trainer":"student";
  const convList=isTrainer()?`<div class="chat-list">${DB.students.map(s=>{
      const ms=chatMessagesFor(s); const last=ms[ms.length-1];
      const unread=ms.filter(m=>m.sender==="student"&&!m.readAt).length;
      return `<button class="btn chat-conv ${s.id===st.id?"active":""}" data-chat-open="${s.id}">
        <span class="chat-conv-main"><strong>${esc(s.name)}</strong>
        <small>${last?esc(last.body.slice(0,60)):"Sem mensagens"}</small></span>
        ${unread?`<span class="chat-badge">${unread}</span>`:""}
        ${last?`<small class="muted">${fmtChatTime(last.createdAt)}</small>`:""}</button>`;
    }).join("")}</div>`:"";
  return `<div class="card chat-card">
    ${whatsappGroupButtonHtml()}
    <div class="row chat-head"><h2 style="flex:1">${isTrainer()?esc(st.name):"Ruan · Método R"}</h2>
    <button class="btn small ghost" id="chatRefresh">↻ Atualizar</button></div>
    ${convList}
    ${chatSyncError?`<p class="msg err">${esc(chatSyncError)}</p>`:""}
    ${isTrainer()&&sb&&!studentSavedInDb(st)?`<p class="msg err">⚠️ ${esc(st.name)} ainda não salvou no banco — toque em 💾 Salvar no banco no aluno para o chat funcionar no celular dele.</p>`:""}
    <div class="chat-msgs" id="chatMsgs">
      ${msgs.map(m=>`<div class="chat-row ${m.sender===mySender?"mine":"theirs"}">
        <div class="chat-bubble">${esc(m.body)}<small>${fmtChatTime(m.createdAt)}${m.failed?' · <span class="chat-failed">⚠️ não enviou</span> <button class="btn small" data-retry-msg="'+m.id+'">Reenviar</button>':""}</small></div>
      </div>`).join("")||`<p class="muted chat-empty">${isTrainer()?"Sem mensagens com "+esc(st.name)+" ainda.":"Nenhuma mensagem ainda. Manda a primeira 👇"}</p>`}
    </div>
    <form class="chat-composer" id="chatForm">
      <input id="chatInput" placeholder="Escreva sua mensagem..." autocomplete="off" maxlength="2000" aria-label="Mensagem">
      <button class="btn primary" id="chatSend" type="submit">Enviar</button>
    </form>
  </div>`;
}
function scrollChatBottom(){ const el=$("#chatMsgs"); if(el) el.scrollTop=el.scrollHeight; }
function bindChat(){
  const st=student(); if(!st) return;
  document.querySelectorAll("[data-chat-open]").forEach(b=>b.onclick=()=>{
    currentStudentId=b.dataset.chatOpen; chatSyncError=""; render();
  });
  const refresh=$("#chatRefresh");
  if(refresh) refresh.onclick=async()=>{
    refresh.disabled=true; refresh.textContent="Atualizando...";
    await refreshChat(st,true);
    if(currentTab==="chat") render();
  };
  const form=$("#chatForm");
  if(form) form.onsubmit=async(ev)=>{
    ev.preventDefault();
    const input=$("#chatInput"); const body=input.value.trim(); if(!body) return;
    const msg={id:uid(), studentId:st.id, sender:isTrainer()?"trainer":"student",
      body:body.slice(0,2000), createdAt:new Date().toISOString(), readAt:null, failed:false};
    DB.messages=DB.messages||[]; DB.messages.push(msg);
    input.value=""; save(); render(); scrollChatBottom();
    const ok=await syncChatMessage(st,msg);
    if(currentTab==="chat") render();
    if(!ok) toast("⚠️ Mensagem não enviou. Toque em Reenviar na conversa.");
  };
  document.querySelectorAll("[data-retry-msg]").forEach(b=>b.onclick=async()=>{
    const msg=(DB.messages||[]).find(m=>m.id===b.dataset.retryMsg); if(!msg) return;
    b.disabled=true; b.textContent="Enviando...";
    const ok=await syncChatMessage(st,msg);
    if(currentTab==="chat") render();
    if(!ok) toast("⚠️ Ainda não enviou. Confira a conexão e tente de novo.");
  });
  scrollChatBottom();
  // Mostra mensagens novas ao abrir a aba (sem push por enquanto).
  refreshChat(st,false).then(changed=>{ detectNewEvents(); if(changed && currentTab==="chat" && renderBackground()) scrollChatBottom(); });
}

/* Evolução corporal (avaliações + check-ins) */
function bodySeries(st){
  const pts=[];
  assessmentsOf(st).forEach(x=>pts.push({date:x.date, weight:x.weight, bodyFat:x.bodyFat,
    leanMass:x.leanMass, fatMass:x.fatMass, waist:x.circ?x.circ.cintura:null}));
  (DB.checkins||[]).filter(c=>c.studentId===st.id).forEach(c=>pts.push({date:c.date,
    weight:c.weight, bodyFat:c.fat, leanMass:null, fatMass:null, waist:c.waist}));
  return pts.sort((a,b)=>String(a.date).localeCompare(String(b.date)));
}
function evolutionSummaryHtml(st){
  const list=assessmentsOf(st);
  const last=list[list.length-1];
  if(!last) return isTrainer()?"":`<div class="eval-summary"><p class="muted">Sua avaliação aparecerá aqui automaticamente após o Ruan registrar.</p>
    <div class="student-shortcuts"><button class="btn shortcut" data-goto="avaliacao" data-student="${st.id}"><span aria-hidden="true">📋</span>Avaliação</button>
    <button class="btn shortcut" data-goto="progresso" data-student="${st.id}"><span aria-hidden="true">📈</span>Evolução</button></div></div>`;
  const prev=list[list.length-2];
  const dFat=prev&&last.bodyFat!=null&&prev.bodyFat!=null?last.bodyFat-prev.bodyFat:null;
  return `<div class="eval-summary">
    <div class="grid">
      <div class="kpi"><b>${last.bodyFat!=null?fmt1(last.bodyFat)+"%":"-"}</b>% de gordura${dFat!=null?fmtDelta(dFat,"%"):""}</div>
      <div class="kpi"><b>${last.leanMass!=null?fmt1(last.leanMass)+" kg":"-"}</b>massa magra</div>
      <div class="kpi"><b>${last.weight?fmt1(last.weight)+" kg":"-"}</b>peso · ${dataBR(last.date)}</div>
    </div>
    <div class="student-shortcuts">
      <button class="btn shortcut" data-goto="avaliacao" data-student="${st.id}"><span aria-hidden="true">📋</span>Avaliação</button>
      <button class="btn shortcut" data-goto="progresso" data-student="${st.id}"><span aria-hidden="true">📈</span>Gráficos de evolução</button>
    </div></div>`;
}
function bodyChartsHtml(st){
  const pts=bodySeries(st);
  const serie=(key)=>pts.filter(x=>x[key]!=null&&x[key]!=="");
  const chart=(id,title,key,unit)=>{
    const d=serie(key); if(d.length<2) return "";
    const last=d[d.length-1], first=d[0];
    return `<h3>${title}</h3><canvas class="chart" id="${id}"></canvas>
      <p class="muted">${dataBR(first.date)}: ${fmt1(first[key])}${unit} → ${dataBR(last.date)}: ${fmt1(last[key])}${unit}${fmtDelta(last[key]-first[key],unit)}</p>`;
  };
  const html=chart("chartPeso","Peso (kg)","weight"," kg")
    +chart("chartGordura","% de gordura","bodyFat","%")
    +chart("chartMassaMagra","Massa magra (kg)","leanMass"," kg")
    +chart("chartMassaGorda","Massa gorda (kg)","fatMass"," kg")
    +chart("chartCintura","Cintura (cm)","waist"," cm");
  if(html) return `<div class="card"><h2>📈 Evolução corporal</h2>${html}</div>`;
  const last=assessmentsOf(st).slice(-1)[0];
  return `<div class="card"><h2>📈 Evolução corporal</h2><p class="muted">${last
    ?"Primeira avaliação registrada em "+dataBR(last.date)+". Os gráficos aparecem a partir da segunda avaliação."
    :"Os gráficos de peso, % de gordura, massa magra/gorda e cintura aparecem aqui após as avaliações."}</p></div>`;
}


/* Evolução por exercício: gráficos de carga, volume load e reps ao longo do tempo */
const exKey=name=>String(name||"").trim().toLocaleLowerCase("pt-BR");
function exerciseOptionsFor(st){
  const map=new Map();
  const add=(name,group)=>{
    const k=exKey(name); if(!k) return;
    if(!map.has(k)) map.set(k,{name:String(name).trim(),group:group||"",logs:0,last:""});
    const o=map.get(k); if(group && !o.group) o.group=group;
  };
  (st.days||[]).forEach(d=>(d.exercises||[]).forEach(e=>add(e.name,e.group)));
  DB.logs.filter(l=>l.studentId===st.id).forEach(l=>{
    add(l.exerciseName,l.group);
    const o=map.get(exKey(l.exerciseName)); o.logs++; if(l.date>o.last) o.last=l.date;
  });
  return [...map.values()].sort((a,b)=>(b.logs-a.logs)||a.name.localeCompare(b.name,"pt-BR"));
}
function exerciseSeries(st,name){
  const byDate={};
  DB.logs.filter(l=>l.studentId===st.id && exKey(l.exerciseName)===exKey(name)).forEach(l=>{
    const d=byDate[l.date]||(byDate[l.date]={date:l.date,sets:0,reps:0,volume:0,maxLoad:0,bestReps:0});
    const load=+l.load||0, reps=+l.reps||0;
    d.sets++; d.reps+=reps; d.volume+=load*reps;
    if(load>d.maxLoad || (load===d.maxLoad && reps>d.bestReps)){ d.maxLoad=load; d.bestReps=reps; }
  });
  return Object.values(byDate).sort((a,b)=>a.date.localeCompare(b.date));
}
function openExerciseEvolution(name){
  progressoExercicio=name; execState=null; currentTab="progresso"; render();
  const c=document.querySelector("#exEvolutionCard");
  if(c) c.scrollIntoView({behavior:"smooth",block:"start"}); else window.scrollTo(0,0);
}
function bindEvoButtons(){
  document.querySelectorAll("[data-evo-ex]").forEach(b=>b.onclick=()=>openExerciseEvolution(b.dataset.evoEx));
}
function exerciseEvolutionHtml(st){
  const opts=exerciseOptionsFor(st);
  if(!opts.length) return `<div class="card" id="exEvolutionCard"><h2>📈 Evolução por exercício</h2>
    <p class="muted">Monte o treino e registre séries para ver os gráficos de cada exercício aqui.</p></div>`;
  let sel=opts.find(o=>exKey(o.name)===exKey(progressoExercicio));
  if(!sel){ sel=opts.find(o=>o.logs>0)||opts[0]; progressoExercicio=sel.name; }
  const serie=exerciseSeries(st,sel.name);
  const select=`<label class="evo-select">Exercício<select id="evoExerciseSel" aria-label="Escolher exercício para ver a evolução">
    ${opts.map(o=>`<option value="${esc(o.name)}" ${exKey(o.name)===exKey(sel.name)?"selected":""}>${esc(o.name)}${o.group?" · "+esc(o.group):""}${o.logs?"":" · sem registros"}</option>`).join("")}
  </select></label>`;
  if(!serie.length) return `<div class="card" id="exEvolutionCard"><h2>📈 Evolução por exercício</h2>${select}
    <p class="muted">Ainda sem séries registradas de <strong>${esc(sel.name)}</strong>. Registre no treino e os gráficos de carga, volume load e repetições aparecem aqui.</p></div>`;
  const first=serie[0], last=serie[serie.length-1];
  const record=serie.reduce((a,d)=>d.maxLoad>a.maxLoad?d:a,serie[0]);
  const deltaCarga=first.maxLoad>0?((last.maxLoad-first.maxLoad)/first.maxLoad*100):null;
  const chart=(id,title,sub)=>`<h3>${title}</h3><canvas class="chart" id="${id}"></canvas><p class="muted">${sub}</p>`;
  return `<div class="card" id="exEvolutionCard"><h2>📈 Evolução por exercício</h2>${select}
    <div class="grid">
      <div class="kpi"><b>${fmt1(record.maxLoad)} kg</b>recorde de carga · ${dataBR(record.date)} (${record.bestReps} reps)</div>
      <div class="kpi"><b>${fmt1(last.maxLoad)} kg</b>última carga · ${dataBR(last.date)}${deltaCarga!==null&&serie.length>1?` (${deltaCarga>=0?"+":""}${fmt1(deltaCarga)}% desde o início)`:""}</div>
      <div class="kpi"><b>${serie.length}</b>treino(s) registrado(s)</div>
    </div>
    ${chart("chartExLoad","Carga máxima (kg)",`${dataBR(first.date)}: ${fmt1(first.maxLoad)} kg → ${dataBR(last.date)}: ${fmt1(last.maxLoad)} kg`)}
    ${chart("chartExVolume","Volume load (kg)",`${dataBR(first.date)}: ${first.volume.toLocaleString("pt-BR")} kg → ${dataBR(last.date)}: ${last.volume.toLocaleString("pt-BR")} kg`)}
    ${chart("chartExReps","Repetições no treino",`${dataBR(first.date)}: ${first.reps} reps → ${dataBR(last.date)}: ${last.reps} reps`)}
    ${serie.length<2?'<p class="muted">Primeiro registro feito ✓ — a partir do segundo treino deste exercício, os gráficos mostram a evolução.</p>':""}
    <details class="section"><summary>Histórico de ${esc(sel.name)}</summary>
    ${serie.slice().reverse().slice(0,14).map(d=>`<div class="list-item"><span>${dataBR(d.date)} — ${d.sets} série(s) · ${d.reps} reps</span><span class="muted">${fmt1(d.maxLoad)} kg · ${d.volume.toLocaleString("pt-BR")} kg</span></div>`).join("")}
    </details></div>`;
}
function lineChart(canvas, labels, values){
  if(!canvas) return;
  const dpr=window.devicePixelRatio||1, w=canvas.clientWidth||320, h=240;
  canvas.width=w*dpr; canvas.height=h*dpr;
  const ctx=canvas.getContext("2d"); ctx.scale(dpr,dpr);
  ctx.font="12px system-ui"; ctx.textAlign="center";
  if(!values.length){ ctx.fillStyle="#a9b8cc"; ctx.fillText("Sem dados ainda",w/2,h/2); return; }
  const padL=14, padR=14, padT=26, padB=34;
  let min=Math.min(...values), max=Math.max(...values);
  if(min===max){ min=Math.max(0,min-1); max=max+1; }
  const folga=(max-min)*0.15; min=Math.max(0,min-folga); max=max+folga;
  const X=i=>values.length===1?w/2:padL+(w-padL-padR)*i/(values.length-1);
  const Y=v=>padT+(h-padT-padB)*(1-(v-min)/(max-min));
  ctx.strokeStyle="rgba(169,184,204,.25)"; ctx.lineWidth=1;
  [0,0.5,1].forEach(t=>{ const y=padT+(h-padT-padB)*t; ctx.beginPath(); ctx.moveTo(padL,y); ctx.lineTo(w-padR,y); ctx.stroke(); });
  ctx.strokeStyle="#d4af37"; ctx.lineWidth=3; ctx.lineJoin="round"; ctx.lineCap="round";
  ctx.beginPath(); values.forEach((v,i)=>i?ctx.lineTo(X(i),Y(v)):ctx.moveTo(X(i),Y(v))); ctx.stroke();
  const step=Math.max(1,Math.ceil(labels.length/6));
  values.forEach((v,i)=>{
    ctx.fillStyle="#0d1d33"; ctx.beginPath(); ctx.arc(X(i),Y(v),5,0,7); ctx.fill();
    ctx.strokeStyle="#d4af37"; ctx.lineWidth=2.5; ctx.stroke();
    if(i%step===0 || i===values.length-1){
      ctx.fillStyle="#f2f5fa"; ctx.fillText((Math.round(v*10)/10).toLocaleString("pt-BR"),X(i),Y(v)-11);
      ctx.fillStyle="#a9b8cc"; ctx.fillText(labels[i],X(i),h-10);
    }
  });
}

/* Progresso */
function weekKey(dateStr){ const d=new Date(dateStr+"T12:00"); const dow=(d.getDay()+6)%7; d.setDate(d.getDate()-dow); return d.toISOString().slice(0,10); }
function viewProgresso(){
  const st=student(); if(!st) return `<div class="card">Nenhum aluno.</div>`;
  const logs=DB.logs.filter(l=>l.studentId===st.id);
  const sessions=DB.sessions.filter(s=>s.studentId===st.id);
  const thisWeek=weekKey(todayISO());
  const vlWeek=logs.filter(l=>weekKey(l.date)===thisWeek).reduce((a,l)=>a+l.load*l.reps,0);
  const setsWeek=logs.filter(l=>weekKey(l.date)===thisWeek).length;
  const byGroup={}; logs.forEach(l=>byGroup[l.group]=(byGroup[l.group]||0)+l.load*l.reps);
  return studentPicker()+profileShortcuts(st,"progresso")+evolutionSummaryHtml(st)+exerciseEvolutionHtml(st)+photosCardHtml(st)+bodyChartsHtml(st)+`<div class="grid">
    <div class="kpi"><b>${sessions.length}</b>treinos</div>
    <div class="kpi"><b>${setsWeek}</b>séries na semana</div>
    <div class="kpi"><b>${vlWeek.toLocaleString("pt-BR")} kg</b>volume load da semana</div></div>
  <div class="card"><h2>Volume load por semana</h2><canvas class="chart" id="chartWeek"></canvas></div>
  <details class="card section"><summary>Por grupamento</summary><canvas class="chart" id="chartGroup"></canvas>
  <table>${Object.entries(byGroup).sort((a,b)=>b[1]-a[1]).map(([g,v])=>`<tr><td>${esc(g)}</td><td><strong>${v.toLocaleString("pt-BR")} kg</strong></td></tr>`).join("")||'<tr><td class="muted">Registre séries para ver os gráficos.</td></tr>'}</table></details>
  <details class="card section"><summary>Histórico</summary>${sessions.slice().reverse().slice(0,14).map(s=>`<div class="list-item"><span>${s.date.split("-").reverse().join("/")} — ${esc(s.dayName)}</span><span class="muted">${esc(s.comment||"")}</span></div>`).join("")||'<p class="muted">Nenhum treino finalizado ainda.</p>'}</details>`;
}
function barChart(canvas, labels, values){
  if(!canvas) return;
  const dpr=window.devicePixelRatio||1, w=canvas.clientWidth||320, h=240;
  canvas.width=w*dpr; canvas.height=h*dpr;
  const ctx=canvas.getContext("2d"); ctx.scale(dpr,dpr);
  const max=Math.max(1,...values), bw=w/Math.max(1,labels.length);
  ctx.fillStyle="#a9b8cc"; ctx.font="12px system-ui"; ctx.textAlign="center";
  values.forEach((v,i)=>{
    const bh=(h-55)*(v/max);
    ctx.fillStyle="#d4af37"; ctx.fillRect(i*bw+bw*0.2,h-30-bh,bw*0.6,bh);
    ctx.fillStyle="#f2f5fa"; ctx.fillText(v.toLocaleString("pt-BR"),i*bw+bw/2,h-38-bh);
    ctx.fillStyle="#a9b8cc"; ctx.fillText(labels[i],i*bw+bw/2,h-10);
  });
  if(!labels.length){ctx.fillStyle="#a9b8cc";ctx.fillText("Sem dados ainda",w/2,h/2);}
}
function drawCharts(){
  bindStudentPicker(); bindShortcuts();
  if(!isTrainer() && student()) refreshStudentAssessments(student());
  document.querySelectorAll("details.section").forEach(d=>{ if(!d.dataset.chartBound){ d.dataset.chartBound="1"; d.addEventListener("toggle",()=>{ if(d.open) drawCharts(); }); } });
  const st=student(); if(!st) return;
  const logs=DB.logs.filter(l=>l.studentId===st.id);
  const byWeek={}; logs.forEach(l=>{const k=weekKey(l.date);byWeek[k]=(byWeek[k]||0)+l.load*l.reps;});
  const weeks=Object.keys(byWeek).sort().slice(-8);
  barChart($("#chartWeek"), weeks.map(k=>k.slice(5).split("-").reverse().join("/")), weeks.map(k=>byWeek[k]));
  const byGroup={}; logs.forEach(l=>byGroup[l.group]=(byGroup[l.group]||0)+l.load*l.reps);
  const groups=Object.entries(byGroup).sort((a,b)=>b[1]-a[1]).slice(0,7);
  barChart($("#chartGroup"), groups.map(g=>g[0]), groups.map(g=>g[1]));
  const pts=bodySeries(st);
  const drawBody=(id,key)=>{
    const d=pts.filter(x=>x[key]!=null&&x[key]!=="");
    if(d.length>1) barChart($(id), d.map(x=>dataBR(x.date).slice(0,5)), d.map(x=>Math.round(x[key]*10)/10));
  };
  drawBody("#chartPeso","weight"); drawBody("#chartGordura","bodyFat");
  drawBody("#chartMassaMagra","leanMass"); drawBody("#chartMassaGorda","fatMass");
  drawBody("#chartCintura","waist");
  const evoSel=$("#evoExerciseSel");
  if(evoSel) evoSel.onchange=()=>{ progressoExercicio=evoSel.value; render();
    const c=$("#exEvolutionCard"); if(c) c.scrollIntoView({behavior:"smooth",block:"start"}); };
  if(progressoExercicio){
    const serie=exerciseSeries(st,progressoExercicio);
    const labels=serie.map(d=>dataBR(d.date).slice(0,5));
    lineChart($("#chartExLoad"),labels,serie.map(d=>d.maxLoad));
    lineChart($("#chartExVolume"),labels,serie.map(d=>d.volume));
    lineChart($("#chartExReps"),labels,serie.map(d=>d.reps));
  }
}


/* ---------- Anamnese + Avaliações (Pollock 3/7 dobras + circunferências) ---------- */
const ANAM_FIELDS=[
  ["sexo","Sexo (para o Pollock)","select"],
  ["nascimento","Data de nascimento","date"],
  ["objetivo","Objetivo","text"],
  ["historico","Histórico de treino","textarea"],
  ["lesoes","Lesões / dores","textarea"],
  ["cirurgias","Cirurgias","textarea"],
  ["medicamentos","Medicamentos","textarea"],
  ["condicoes","Condições de saúde","textarea"],
  ["sono","Sono","text"],
  ["rotina","Rotina / horários","textarea"],
  ["alimentacao","Alimentação","textarea"],
  ["ciclo","Ciclo menstrual (quando aplicável)","text"],
  ["observacoes","Observações","textarea"]
];
const ANAM_STUDENT_KEYS=["sexo","nascimento","objetivo","historico","lesoes","medicamentos","condicoes","sono","alimentacao","ciclo"];
function anamnesisOf(st){
  if(!st.anamnesis || typeof st.anamnesis!=="object") st.anamnesis={};
  if(!st.anamnesis.objetivo && st.goal) st.anamnesis.objetivo=st.goal;
  if(!st.anamnesis.lesoes && st.restrictions) st.anamnesis.lesoes=st.restrictions;
  return st.anamnesis;
}
function idadeDe(nascimento){
  if(!nascimento) return null;
  const n=new Date(nascimento+"T12:00"), h=new Date();
  if(isNaN(n)) return null;
  let a=h.getFullYear()-n.getFullYear();
  if(h < new Date(h.getFullYear(), n.getMonth(), n.getDate())) a--;
  return a>=0 && a<120 ? a : null;
}
const POLLOCK_FOLDS={
  pollock7:{M:["peitoral","axilarMedia","triceps","subescapular","abdomen","supraIliaca","coxa"],
            F:["peitoral","axilarMedia","triceps","subescapular","abdomen","supraIliaca","coxa"]},
  pollock3:{M:["peitoral","abdomen","coxa"], F:["triceps","supraIliaca","coxa"]}
};
const FOLD_LABELS={peitoral:"Peitoral",axilarMedia:"Axilar média",triceps:"Tríceps",subescapular:"Subescapular",
  abdomen:"Abdominal",supraIliaca:"Supra-ilíaca",coxa:"Coxa",
  biceps:"Bíceps",cristaIliaca:"Crista ilíaca",supraEspinhal:"Supra espinhal",
  coxaMedia:"Coxa média",panturrilha:"Panturrilha"};
/* Dobras complementares da ficha do Ruan (além das do Pollock 3/7):
   tríceps, subescapular, bíceps, crista ilíaca, supra espinhal,
   abdominal, coxa média e panturrilha. Tríceps/subescapular/abdominal
   já estão no Pollock; aqui entram as que faltavam. */
const PHOTO_FOLDS=["triceps","subescapular","biceps","cristaIliaca","supraEspinhal","abdomen","coxaMedia","panturrilha"];
const EXTRA_FOLDS=["biceps","cristaIliaca","supraEspinhal","coxaMedia","panturrilha"];
/* Antropometria nova: só o lado direito, sem pescoço e sem ombro
   (pedido do Ruan). Avaliações antigas continuam exibindo tudo o que foi
   salvo — inclusive pescoço, ombro e lado esquerdo — via CIRC_LABELS. */
/* Perímetros da ficha do Ruan, lado direito apenas, sem pescoço/ombro:
   braço relaxado, braço contraído, antebraço, tórax, cintura, abdome,
   quadril, coxa máxima, coxa média e panturrilha.
   "peitoral" é a chave antiga do tórax e "coxaD" a da coxa máxima,
   para não perder medidas já salvas. */
const CIRC_FIELDS=[
  ["bracoRelaxadoD","Braço relaxado (direito)"],
  ["bracoContraidoD","Braço contraído (direito)"],
  ["antebracoD","Antebraço (direito)"],
  ["peitoral","Tórax"],["cintura","Cintura"],
  ["abdomen","Abdome"],["quadril","Quadril"],
  ["coxaD","Coxa máxima (direita)"],
  ["coxaMediaD","Coxa média (direita)"],
  ["panturrilhaD","Panturrilha (direita)"]
];
const CIRC_LABELS={
  pescoco:"Pescoço", ombro:"Ombro", peitoral:"Tórax", cintura:"Cintura",
  abdomen:"Abdome", quadril:"Quadril",
  bracoRelaxadoD:"Braço relaxado D", bracoRelaxadoE:"Braço relaxado E",
  bracoContraidoD:"Braço contraído D", bracoContraidoE:"Braço contraído E",
  antebracoD:"Antebraço D", antebracoE:"Antebraço E",
  coxaD:"Coxa máxima D", coxaE:"Coxa máxima E",
  coxaMediaD:"Coxa média D", coxaMediaE:"Coxa média E",
  panturrilhaD:"Panturrilha D", panturrilhaE:"Panturrilha E"
};
const CIRC_ORDER=Object.keys(CIRC_LABELS);
function pollockCalc(protocol, sex, age, folds){
  const keys=(POLLOCK_FOLDS[protocol]||{})[sex];
  if(!keys || age===null || age===undefined || age==="" || isNaN(+age)) return null;
  const vals=keys.map(k=>folds?folds[k]:null);
  if(vals.some(v=>v===null || v===undefined || v==="" || isNaN(+v) || +v<=0)) return null;
  const S=vals.reduce((a,v)=>a+ +v,0), a=+age;
  let dc;
  if(protocol==="pollock7"){
    dc = sex==="M" ? 1.112 - 0.00043499*S + 0.00000055*S*S - 0.00028826*a
                   : 1.097 - 0.00046971*S + 0.00000056*S*S - 0.00012828*a;
  }else{
    dc = sex==="M" ? 1.10938 - 0.0008267*S + 0.0000016*S*S - 0.0002574*a
                   : 1.0994921 - 0.0009929*S + 0.0000023*S*S - 0.0001392*a;
  }
  if(!(dc>0.9 && dc<1.2)) return null;
  const bodyFat=495/dc - 450; // Siri
  return {sum:S, density:dc, bodyFat};
}
function assessmentsOf(st){
  return (DB.assessments||[]).filter(x=>x.studentId===st.id)
    .slice().sort((a,b)=>String(a.date).localeCompare(String(b.date)) || String(a.createdAt||"").localeCompare(String(b.createdAt||"")));
}
const fmt1=v=>(v===null||v===undefined||v===""||isNaN(+v))?"-":(+v).toLocaleString("pt-BR",{minimumFractionDigits:1,maximumFractionDigits:1});
const fmtDelta=(v,unit)=>{ if(v===null||v===undefined||isNaN(v)) return ""; const s=v>0?"+":""; return ` (${s}${fmt1(v)}${unit})`; };
const dataBR=d=>d?String(d).slice(0,10).split("-").reverse().join("/"):"-";

let evalDraft=null;
function novoEvalDraft(st){
  const an=anamnesisOf(st);
  const last=assessmentsOf(st).slice(-1)[0];
  const lastCheck=(DB.checkins||[]).filter(c=>c.studentId===st.id).slice(-1)[0];
  return {studentId:st.id, date:todayISO(), protocol:"pollock7",
    sex:an.sexo==="M"||an.sexo==="F"?an.sexo:"F",
    age:idadeDe(an.nascimento) ?? (last?last.age:"") ?? "",
    weight:last&&last.weight?last.weight:(lastCheck&&lastCheck.weight?lastCheck.weight:""),
    height:last&&last.height?last.height:"",
    folds:{}, circ:{}, notes:""};
}
function evalResult(d){
  const calc=pollockCalc(d.protocol,d.sex,d.age,d.folds);
  if(!calc) return null;
  const w=+d.weight;
  return {...calc,
    fatMass:w>0?w*calc.bodyFat/100:null,
    leanMass:w>0?w*(1-calc.bodyFat/100):null};
}
function viewAvaliacao(){
  const st=student(); if(!st) return `<div class="card">Nenhum aluno.</div>`;
  const an=anamnesisOf(st);
  const trainer=isTrainer();
  const fields=ANAM_FIELDS.filter(([k])=>trainer || ANAM_STUDENT_KEYS.includes(k));
  const filled=fields.filter(([k])=>String(an[k]||"").trim()).length;
  const anamHtml=`<details class="card section" ${filled<3?"open":""}><summary>Anamnese básica <small class="muted">${filled}/${fields.length}</small></summary>
    <p class="muted">${trainer?"Preencha/edite com o aluno.":"Responda o essencial — o Ruan revisa com você."}</p>
    <div class="grid">${fields.map(([k,label,type])=>{
      if(type==="select") return `<label>${label}<select id="anam_${k}">
        <option value="" ${!an[k]?"selected":""}>Selecionar</option>
        <option value="F" ${an[k]==="F"?"selected":""}>Feminino</option>
        <option value="M" ${an[k]==="M"?"selected":""}>Masculino</option></select></label>`;
      if(type==="textarea") return `<label>${label}<textarea id="anam_${k}">${esc(an[k]||"")}</textarea></label>`;
      return `<label>${label}<input id="anam_${k}" type="${type}" value="${esc(an[k]||"")}"></label>`;
    }).join("")}</div>
    <button class="btn primary" id="saveAnamFull">Salvar anamnese</button>
  </details>`;

  if(!evalDraft || evalDraft.studentId!==st.id) evalDraft=novoEvalDraft(st);
  const d=evalDraft;
  const foldKeys=POLLOCK_FOLDS[d.protocol][d.sex];
  const res=evalResult(d);
  const novaHtml=trainer?`<details class="card section" open><summary>Nova avaliação</summary>
    <div class="grid">
      <label>Data<input id="evDate" type="date" value="${esc(d.date)}"></label>
      <label>Protocolo<select id="evProtocol">
        <option value="pollock7" ${d.protocol==="pollock7"?"selected":""}>Pollock 7 dobras</option>
        <option value="pollock3" ${d.protocol==="pollock3"?"selected":""}>Pollock 3 dobras</option></select></label>
      <label>Sexo<select id="evSex">
        <option value="F" ${d.sex==="F"?"selected":""}>Feminino</option>
        <option value="M" ${d.sex==="M"?"selected":""}>Masculino</option></select></label>
      <label>Idade (anos)<input id="evAge" type="number" min="5" max="100" value="${esc(d.age)}"></label>
      <label>Peso kg<input id="evWeight" type="number" step="0.1" min="0" value="${esc(d.weight)}"></label>
      <label>Altura cm<input id="evHeight" type="number" step="0.1" min="0" value="${esc(d.height)}"></label>
    </div>
    <h3>Dobras cutâneas (mm)</h3>
    <div class="grid">${foldKeys.map(k=>`<label>${FOLD_LABELS[k]}<input data-fold="${k}" type="number" step="0.1" min="0" value="${esc(d.folds[k]??"")}"></label>`).join("")}</div>
    <details class="more"><summary>Dobras complementares (mm)</summary>
      <div class="grid">${PHOTO_FOLDS.filter(k=>!foldKeys.includes(k)).map(k=>`<label>${FOLD_LABELS[k]}<input data-fold="${k}" type="number" step="0.1" min="0" value="${esc(d.folds[k]??"")}"></label>`).join("")}</div>
    </details>
    <div class="eval-result" id="evalPreview">${res?evalPreviewHtml(res):'<p class="muted">Preencha idade, peso e todas as dobras para ver o resultado.</p>'}</div>
    <details class="more"><summary>Perímetros (cm) — lado direito</summary>
      <div class="grid">${CIRC_FIELDS.map(([k,label])=>`<label>${label}<input data-circ="${k}" type="number" step="0.1" min="0" value="${esc(d.circ[k]??"")}"></label>`).join("")}</div>
    </details>
    <label>Observações<textarea id="evNotes">${esc(d.notes)}</textarea></label>
    <button class="btn primary" id="saveAssessment">Salvar avaliação</button>
  </details>`:"";

  const list=assessmentsOf(st);
  const last=list[list.length-1];
  const histHtml=`<div class="card"><h2>Avaliações</h2>
    ${last?`<div class="grid">
      <div class="kpi"><b>${last.bodyFat!=null?fmt1(last.bodyFat)+"%":"-"}</b>% de gordura</div>
      <div class="kpi"><b>${last.leanMass!=null?fmt1(last.leanMass)+" kg":"-"}</b>massa magra</div>
      <div class="kpi"><b>${last.weight?fmt1(last.weight)+" kg":"-"}</b>peso · ${dataBR(last.date)}</div></div>
    ${list.filter(x=>x.bodyFat!=null).length>1?'<canvas class="chart" id="chartFat"></canvas><p class="muted">Evolução do % de gordura</p>':""}`
    :'<p class="muted">Nenhuma avaliação ainda.</p>'}
    ${list.slice().reverse().map((x,i,arr)=>{
      const prev=arr[i+1];
      const dFat=prev&&x.bodyFat!=null&&prev.bodyFat!=null?x.bodyFat-prev.bodyFat:null;
      const dWeight=prev&&x.weight&&prev.weight?x.weight-prev.weight:null;
      const dWaist=prev&&x.circ&&prev.circ&&x.circ.cintura&&prev.circ.cintura?x.circ.cintura-prev.circ.cintura:null;
      const proto=x.protocol==="pollock7"?"Pollock 7 dobras":x.protocol==="pollock3"?"Pollock 3 dobras":"Perímetros";
      return `<details class="more eval-item"><summary>${dataBR(x.date)} · ${proto}${x.bodyFat!=null?` · <strong>${fmt1(x.bodyFat)}%</strong>${fmtDelta(dFat,"%")}`:""}${x.weight?` · ${fmt1(x.weight)} kg${fmtDelta(dWeight," kg")}`:""}${x.syncState==="erro"?' · <span class="sync-warn">⚠️ só neste aparelho</span>':""}</summary>
        <table>
          ${x.density?`<tr><td>Densidade corporal</td><td>${(+x.density).toFixed(4)}</td></tr>`:""}
          ${x.bodyFat!=null?`<tr><td>% de gordura (Siri)</td><td>${fmt1(x.bodyFat)}%${fmtDelta(dFat,"%")}</td></tr>`:""}
          ${x.fatMass!=null?`<tr><td>Massa gorda</td><td>${fmt1(x.fatMass)} kg</td></tr>`:""}
          ${x.leanMass!=null?`<tr><td>Massa magra</td><td>${fmt1(x.leanMass)} kg</td></tr>`:""}
          ${x.height?`<tr><td>Altura</td><td>${fmt1(x.height)} cm</td></tr>`:""}
          ${x.age?`<tr><td>Idade</td><td>${x.age} anos</td></tr>`:""}
        </table>
        ${x.folds&&Object.keys(x.folds).length?`<p class="muted">Dobras (mm): ${Object.entries(x.folds).map(([k,v])=>`${FOLD_LABELS[k]||k} ${fmt1(v)}`).join(" · ")}</p>`:""}
        ${x.circ&&Object.keys(x.circ).length?`<p class="muted">Perímetros (cm): ${Object.keys(x.circ).filter(k=>x.circ[k]).sort((a,b)=>(CIRC_ORDER.indexOf(a)+1||99)-(CIRC_ORDER.indexOf(b)+1||99)).map(k=>`${CIRC_LABELS[k]||k} ${fmt1(x.circ[k])}${k==="cintura"?fmtDelta(dWaist," cm"):""}`).join(" · ")}</p>`:""}
        ${x.notes?`<p>${esc(x.notes)}</p>`:""}
        ${trainer?`<button class="btn small danger" data-del-assessment="${x.id}">Excluir avaliação</button>`:""}
      </details>`;
    }).join("")}
  </div>`;
  return studentPicker()+profileShortcuts(st,"avaliacao")+anamHtml+novaHtml+histHtml;
}
function evalPreviewHtml(res){
  return `<div class="grid">
    <div class="kpi"><b>${fmt1(res.bodyFat)}%</b>% de gordura</div>
    <div class="kpi"><b>${res.leanMass!=null?fmt1(res.leanMass)+" kg":"-"}</b>massa magra</div>
    <div class="kpi"><b>${res.fatMass!=null?fmt1(res.fatMass)+" kg":"-"}</b>massa gorda</div></div>
  <p class="muted">Soma das dobras ${fmt1(res.sum)} mm · densidade ${res.density.toFixed(4)} · Siri</p>`;
}
async function refreshStudentAssessments(st){
  if(!sb || isTrainer()) return;
  try{
    const {data,error}=await sb.rpc("student_assessments",{p_code:st.code});
    if(error || !Array.isArray(data)) return;
    DB.assessments=(DB.assessments||[]).filter(x=>x.studentId!==st.id)
      .concat(data.map(r=>assessmentFromRemote(r, st.id)));
    save();
    if(["avaliacao","progresso","treino"].includes(currentTab)) renderBackground();
  }catch(e){ console.warn("student_assessments", e); }
}
function assessmentFromRemote(r, localStudentId){
  return {id:r.id, remoteId:r.id, studentId:localStudentId, date:r.assessed_at,
    protocol:r.protocol, sex:r.sex, age:r.age, weight:r.weight_kg!=null?+r.weight_kg:null,
    height:r.height_cm!=null?+r.height_cm:null, folds:r.skinfolds||{}, circ:r.circumferences||{},
    density:r.density!=null?+r.density:null, bodyFat:r.body_fat_pct!=null?+r.body_fat_pct:null,
    fatMass:r.fat_mass_kg!=null?+r.fat_mass_kg:null, leanMass:r.lean_mass_kg!=null?+r.lean_mass_kg:null,
    notes:r.notes||"", createdAt:r.created_at||"", syncState:"ok"};
}
async function syncAssessment(st, x, opts){
  opts=opts||{};
  if(!sb || !trainerUser || !isUuid(st.remoteId)){
    x.syncState="erro"; x.syncError="aluno ainda não salvo no banco.";
    save(); return false;
  }
  const row={student_id:st.remoteId, assessed_at:x.date, protocol:x.protocol, sex:x.sex,
    age:x.age||null, weight_kg:x.weight||null, height_cm:x.height||null,
    skinfolds:x.folds||{}, circumferences:x.circ||{}, density:x.density,
    body_fat_pct:x.bodyFat, fat_mass_kg:x.fatMass, lean_mass_kg:x.leanMass, notes:x.notes||""};
  try{
    if(isUuid(x.remoteId)){
      const {error}=await sb.from("assessments").update(row).eq("id",x.remoteId);
      if(error) throw error;
    }else{
      const {data,error}=await sb.from("assessments").insert(row).select("id").single();
      if(error) throw error;
      x.remoteId=data.id;
    }
    x.syncState="ok"; x.syncError=""; save(); return true;
  }catch(err){
    console.warn("syncAssessment", err);
    x.syncState="erro";
    x.syncError=/assessments|schema cache|does not exist|relation/i.test(String((err&&err.message)||err))
      ? "rode supabase/avaliacoes.sql no Supabase e toque em 💾 Salvar."
      : traduzErroSync(err);
    save();
    if(!opts.silent) toast("⚠️ Avaliação salva neste aparelho, mas não no banco. "+x.syncError);
    return false;
  }
}
function bindAvaliacao(){
  bindStudentPicker(); bindShortcuts();
  const st=student(); if(!st) return;
  if(!isTrainer()) refreshStudentAssessments(st);
  const fatList=assessmentsOf(st).filter(x=>x.bodyFat!=null);
  if(fatList.length>1) barChart($("#chartFat"),
    fatList.map(x=>dataBR(x.date).slice(0,5)), fatList.map(x=>Math.round(x.bodyFat*10)/10));

  const saveAnam=$("#saveAnamFull");
  if(saveAnam) saveAnam.onclick=async ()=>{
    const an=anamnesisOf(st);
    ANAM_FIELDS.forEach(([k])=>{ const el=$("#anam_"+k); if(el) an[k]=el.value.trim(); });
    st.goal=an.objetivo||""; st.restrictions=an.lesoes||"";
    evalDraft=null; save();
    if(isTrainer()){
      const ok=await syncStudent(st,{silent:true});
      toast(ok?"Anamnese salva ✓":"Anamnese salva neste aparelho — confira a sincronização ⚠️");
      render();
    }else if(sb){
      try{
        const {data,error}=await sb.rpc("student_save_anamnesis",{p_code:st.code, p_anamnesis:an});
        if(error || data===false) throw error||new Error("não salvou");
        toast("Anamnese enviada ✓");
      }catch(e){ toast("⚠️ Anamnese salva neste aparelho, mas não enviou. Avise o Ruan."); }
      render();
    }else{ toast("Anamnese salva ✓"); render(); }
  };

  if(!isTrainer()) return;
  const d=evalDraft;
  const preview=()=>{ const el=$("#evalPreview"); if(!el) return;
    const res=evalResult(d);
    el.innerHTML=res?evalPreviewHtml(res):'<p class="muted">Preencha idade, peso e todas as dobras para ver o resultado.</p>'; };
  const num=v=>v===""?null:+v;
  const bindNum=(id,key)=>{ const el=$(id); if(el) el.oninput=()=>{ d[key]=num(el.value); preview(); }; };
  const dateEl=$("#evDate"); if(dateEl) dateEl.onchange=()=>{ d.date=dateEl.value||todayISO(); };
  const protoEl=$("#evProtocol"); if(protoEl) protoEl.onchange=()=>{ d.protocol=protoEl.value; render(); };
  const sexEl=$("#evSex"); if(sexEl) sexEl.onchange=()=>{ d.sex=sexEl.value; render(); };
  bindNum("#evAge","age"); bindNum("#evWeight","weight"); bindNum("#evHeight","height");
  document.querySelectorAll("[data-fold]").forEach(el=>el.oninput=()=>{ d.folds[el.dataset.fold]=num(el.value); preview(); });
  document.querySelectorAll("[data-circ]").forEach(el=>el.oninput=()=>{ d.circ[el.dataset.circ]=num(el.value); });
  const notesEl=$("#evNotes"); if(notesEl) notesEl.oninput=()=>{ d.notes=notesEl.value; };

  const saveBtn=$("#saveAssessment");
  if(saveBtn) saveBtn.onclick=async ()=>{
    const folds={}; Object.entries(d.folds).forEach(([k,v])=>{ if(v!==null&&v!==""&&+v>0) folds[k]=+v; });
    const circ={}; CIRC_FIELDS.forEach(([k])=>{ const v=d.circ[k]; if(v!==null&&v!==undefined&&v!==""&&+v>0) circ[k]=+v; });
    const foldKeys=POLLOCK_FOLDS[d.protocol][d.sex];
    const res=evalResult({...d,folds});
    const pollockFilled=foldKeys.filter(k=>folds[k]).length;
    if(pollockFilled && !res){
      toast("⚠️ Complete idade, peso e todas as "+foldKeys.length+" dobras do protocolo — ou apague as dobras do Pollock para salvar só as complementares/perímetros.");
      return;
    }
    if(!res && !Object.keys(folds).length && !Object.keys(circ).length){
      toast("⚠️ Preencha as dobras ou pelo menos um perímetro.");
      return;
    }
    const x={id:uid(), studentId:st.id, studentCode:st.code, date:d.date||todayISO(),
      protocol:res?d.protocol:"circunferencias", sex:d.sex,
      age:d.age===""||d.age===null?null:+d.age,
      weight:d.weight===""||d.weight===null?null:+d.weight,
      height:d.height===""||d.height===null?null:+d.height,
      folds, circ,
      density:res?res.density:null, bodyFat:res?res.bodyFat:null,
      fatMass:res?res.fatMass:null, leanMass:res?res.leanMass:null,
      notes:(d.notes||"").trim(), createdAt:new Date().toISOString(), syncState:"pendente"};
    DB.assessments=DB.assessments||[]; DB.assessments.push(x);
    // Anamnese acompanha sexo/idade usados na avaliação.
    const an=anamnesisOf(st); if(!an.sexo) an.sexo=d.sex;
    evalDraft=null; save(); render();
    const ok=await syncAssessment(st,x);
    toast(ok?"Avaliação salva ✓":"Avaliação salva neste aparelho ⚠️");
    render();
  };
  document.querySelectorAll("[data-del-assessment]").forEach(b=>b.onclick=async ()=>{
    if(!confirm("Excluir esta avaliação?")) return;
    const x=(DB.assessments||[]).find(a=>a.id===b.dataset.delAssessment);
    DB.assessments=(DB.assessments||[]).filter(a=>a.id!==b.dataset.delAssessment);
    save(); render();
    if(x && sb && trainerUser && isUuid(x.remoteId)){
      const {error}=await sb.from("assessments").delete().eq("id",x.remoteId);
      if(error) toast("⚠️ Excluída neste aparelho, mas não no banco.");
    }
  });
}

/* Acompanhamento */
function cyclePhase(st){
  if(!st.cycleStart) return "";
  const day=Math.floor((Date.now()-new Date(st.cycleStart+"T12:00"))/86400000)%28+1;
  const phase=day<=5?"menstrual":day<=13?"folicular":day<=16?"ovulatória":"lútea";
  const tip={"menstrual":"respeite energia e dor; técnica e cargas moderadas","folicular":"boa janela para progredir carga","ovulatória":"força em alta; cuide das articulações","lútea":"sono e fome oscilam; mantenha constância"}[phase];
  return `Dia ${day} do ciclo · fase ${phase} — ${tip}.`;
}
function viewAcomp(){
  const st=student(); if(!st) return `<div class="card">Nenhum aluno.</div>`;
  return studentPicker()+billingCardHtml(st)+`
  <details class="card section" open><summary>Check-in</summary>
    <div class="grid">
      <label>Peso kg<input id="ckWeight" type="number" step="0.1"></label>
      <label>Dor muscular 1-5<input id="ckPain" type="number" min="1" max="5"></label>
      <label>Dor articular 1-5<input id="ckJoint" type="number" min="1" max="5"></label>
      <label>Sono 1-5<input id="ckSleep" type="number" min="1" max="5"></label>
      <label>Coxa cm<input id="ckThigh" type="number" step="0.1"></label>
      <label>Quadril cm<input id="ckHip" type="number" step="0.1"></label>
      <label>Cintura cm<input id="ckWaist" type="number" step="0.1"></label>
      <label>% gordura (opcional)<input id="ckFat" type="number" step="0.1"></label>
    </div>
    <button class="btn primary" id="saveCheckin">Salvar check-in</button>
    <table>${DB.checkins.filter(c=>c.studentId===st.id).slice(-6).reverse().map(c=>`<tr><td>${c.date.split("-").reverse().join("/")}</td><td>${c.weight||"-"} kg</td><td>sono ${c.sleep||"-"}/5</td><td>cintura ${c.waist||"-"} cm</td></tr>`).join("")}</table>
  </details>
  <details class="card section"><summary>Ciclo, cardio e hábitos</summary>
    <label>Primeiro dia da última menstruação<input id="cycleStart" type="date" value="${esc(st.cycleStart)}"></label>
    <p class="muted">${esc(cyclePhase(st))}</p>
    <div class="grid">
      <label>Cardio hoje (min)<input id="habCardio" type="number" min="0"></label>
      <label>Passos<input id="habSteps" type="number" min="0"></label>
      <label>Água (copos)<input id="habWater" type="number" min="0"></label>
      <label>Sono (horas)<input id="habSleepH" type="number" step="0.5" min="0"></label>
    </div>
    <button class="btn primary" id="saveHabits">Salvar hoje</button>
  </details>
  <div class="card"><h2>📷 Fotos de evolução</h2>
    <p class="muted">Antes/depois fica na aba Evolução.</p>
    <button class="btn" data-goto="progresso" data-student="${st.id}">📈 Ver antes/depois</button></div>`;
}
function bindAcomp(){
  bindStudentPicker();
  const st=student(); if(!st) return;
  bindBilling(st); bindShortcuts();
  $("#saveCheckin").onclick=()=>{
    const v=id=>{const x=$(id).value;return x===""?null:+x;};
    DB.checkins.push({id:uid(),studentId:st.id,date:todayISO(),weight:v("#ckWeight"),pain:v("#ckPain"),joint:v("#ckJoint"),sleep:v("#ckSleep"),thigh:v("#ckThigh"),hip:v("#ckHip"),waist:v("#ckWaist"),fat:v("#ckFat")});
    save(); toast("Check-in salvo ✓"); render();
  };
  $("#saveHabits").onclick=()=>{
    st.cycleStart=$("#cycleStart").value;
    const v=id=>{const x=$(id).value;return x===""?null:+x;};
    DB.habits=DB.habits.filter(h=>!(h.studentId===st.id&&h.date===todayISO()));
    DB.habits.push({id:uid(),studentId:st.id,date:todayISO(),cardio:v("#habCardio"),steps:v("#habSteps"),water:v("#habWater"),sleepH:v("#habSleepH")});
    save(); toast("Salvo ✓"); render();
  };

}

/* Abriu pelo link de convite (?aluno=CODIGO) — ou já entrou por ele neste aparelho:
   entra direto no treino, sem digitar nada. Sair (logout) limpa isso. */
(function abrirConviteSeTiver(){
  let code="";
  try{ code=new URLSearchParams(location.search).get("aluno")||""; }catch(e){}
  if(!code){ try{ code=localStorage.getItem("metodoRinviteCode")||""; }catch(e){} }
  if(code){
    const input=$("#studentCode");
    if(input) input.value=code.trim().toUpperCase();
    entrarComoAluno(code, true);
  }
})();
