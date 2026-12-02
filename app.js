// Zada Zada PMS — app logic. Demo mode (browser storage) when config.js is empty; Supabase mode otherwise.
{
const CFG = window.ZZ_CONFIG || {};
const DEMO = !(CFG.url && CFG.key);
const FY = "2026-27";

// ───────── Reference data ─────────
const SEED = [
  ["Zuhaib Zafar","zuhaib@zadazada.com","Leadership","CEO & Founder","2021-05-01",null,"admin",false],
  ["Bharath Kumar","bharath@zadazada.com","Leadership","Head of Operations & Co-founder","2021-05-25","Zuhaib Zafar","admin",false],
  ["Santhosh","santhosh@zadazada.com","SEO","Head of SEO","2022-01-01","Bharath Kumar","reviewer",true],
  ["Kushi","kushi@zadazada.com","HR","HR","2026-12-01","Bharath Kumar","admin",true],
  ["Shweta Gupta","shweta@zadazada.com","SEO","Sr. SEO Specialist","2021-06-17","Santhosh"],
  ["Ashik B","ashik@zadazada.com","SEO","Assistant Team Lead SEO","2022-01-17","Santhosh"],
  ["Swati","","SEO","SEO & CRO Specialist","2022-04-05","Santhosh"],
  ["Pooja Sharma","pooja@zadazada.com","SEO","Sr. SEO Executive","2023-08-01","Santhosh"],
  ["Livani Saroya","livani@zadazada.com","SEO","Sr. SEO Specialist","2023-12-04","Santhosh"],
  ["Palvi Dhiman","palvi@zadazada.com","SEO","Sr. SEO Specialist","2024-03-27","Santhosh"],
  ["Kajal Ravishankar Manjhi","kajal@zadazada.com","SEO","Senior SEO Specialist","2024-04-21","Santhosh"],
  ["Parvathi S","","SEO","SEO Executive","2023-08-10","Santhosh"],
  ["Nimmy Shaji","nimmy@zadazada.com","Design","Graphic Designer","2024-07-08","Bharath Kumar"],
  ["Mohd Salman","","Design","Senior Graphic Designer","2025-12-31","Bharath Kumar"],
  ["Khizar Hayat","","Design","Graphic Designer","2026-09-23","Bharath Kumar"],
  ["Manorma Singh","","PPC","","2026-01-19","Bharath Kumar"],["Sreejith","","PPC","","2024-04-21","Bharath Kumar"],
  ["Aanchal Rawat","","Email","","2026-07-06","Bharath Kumar"],["Andy Trieu","","Email","","2022-06-23","Bharath Kumar"],
  ["Hamdan Khan","","Email","","2025-09-01","Bharath Kumar"],["Jeandie Zorrilla","","Email","","2026-04-13","Bharath Kumar"]
];
const FLAGS = {"Parvathi S":"Directory form lists Bharath as manager; employee list puts her under Santhosh. Confirm.","Kajal Ravishankar Manjhi":"Joining date is 21 Apr 2024 in the employee list, 25 Apr 2024 in the form."};
const DC = {SEO:"#0057ff",Design:"#b5179e",PPC:"#e85d04",Email:"#0a8f55",HR:"#7b2cbf",Leadership:"#07052a"};
const T = {
SEO:[["Organic traffic growth","Organic sessions on assigned client sites","+10%","per half",20],["Keyword rankings","Priority keywords in Google top 10","60%","of tracked set",15],["On-page & technical delivery","Audit fixes closed on time","95%","on time",15],["Content & link building","Briefs and quality backlinks vs plan","100%","of plan",10],["Client reporting & retention","Reports on time, no avoidable churn","100%","on time",10]],
SEOLEAD:[["Team delivery","Team deliverables on time across clients","95%","on time",20],["Client retention & growth","Retained clients and upsells","100%","retention",15],["Portfolio results","Clients meeting traffic targets","80%","of clients",15],["People development","Reviews, training, hiring support","100%","reviews on time",10],["Process & quality","SOPs and QA checks in place","1","QA audit per quarter",10]],
Design:[["On-time delivery","Creatives delivered by agreed date","95%","on time",20],["First-time right","Jobs closed within 2 revision rounds","85%","of jobs",15],["Brand & quality","Brand guide followed, no rework for errors","0","brand errors",15],["Output vs plan","Creatives delivered vs monthly plan","100%","of plan",10],["Skills & new formats","Motion, AI or new format work shipped","2","new formats per half",10]],
PPC:[["ROAS / CPA vs target","Accounts meeting agreed ROAS or CPA","80%","of accounts",20],["CTR & conversion rate","Improvement vs last half","+10%","vs last half",15],["Budget pacing","Spend within ±5% of plan","100%","of accounts",10],["Optimisation & audits","Audits and tests per account","1","audit per quarter",15],["Reporting & communication","Client reports on time","100%","on time",10]],
Email:[["Campaigns on schedule","Campaigns shipped on agreed date","95%","on time",15],["Open & click rates","Vs account benchmark","≥ benchmark","per account",20],["Deliverability","Bounce under 2%, spam under 0.1%","100%","of sends",15],["List growth & hygiene","Net list growth, cleans done","1","clean per month",10],["Testing & automation","A/B tests and flows launched","3","tests per half",10]],
HR:[["Hiring","Time to fill and joining ratio","< 30","days to fill",10],["Onboarding & records","Directory complete, policy acknowledged","100%","of staff",10],["Payroll & attendance inputs","Inputs accurate and on time","0","errors",15],["PMS framework","Goals set, reviews and calibration completed on time each half","100%","on schedule",15],["New initiatives","Number of new HR initiatives taken","2","new initiatives per half",20]]};
const COMP = [["Quality of work","Accuracy, attention to detail"],["Productivity & ownership","Volume, deadlines, initiative"],["Collaboration & communication","Teamwork, client and internal communication"],["Professional conduct","Code of conduct, attendance, reliability"],["Learning & role skills","New skills, tools, role-specific competencies"]];
const STAT = ["Not started","In progress","On track","At risk","Completed"];
const SCALE = [[5,"Outstanding","Far exceeds targets and is a role model"],[4,"Exceeds","Exceeds most targets"],[3,"Meets","Meets targets reliably"],[2,"Partially meets","Meets some targets, needs support"],[1,"Below","Misses most targets; improvement plan"]];
const BANDS = [[4.5,"Outstanding","A+"],[3.75,"Exceeds","A"],[3,"Meets","B"],[2,"Partially meets","C"],[0,"Below","D"]];
const DEF_MATRIX = {"A+":"12–15%","A":"9–12%","B":"6–9%","C":"0–4%","D":"0% + improvement plan"};
const HALF = {H1:["Mid-Year Review — October","H1 Apr–Sep · rated 1–20 Oct"],H2:["Year-End Review — April","H2 Oct–Mar · rated 1–20 Apr"]};
const DEPTS = ["SEO","Design","PPC","Email","HR","Leadership"];

// ───────── Helpers ─────────
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const pd = s => { const [y,m,d] = String(s).split("-").map(Number); return new Date(y, m-1, d); };
const fmt = s => s ? pd(s).toLocaleDateString("en-IN", {day:"numeric", month:"short", year:"numeric"}) : "–";
const ini = n => n.split(" ").filter(Boolean).slice(0,2).map(w => w[0]).join("").toUpperCase();
const tpl = p => p.dept === "SEO" && /Head|Lead/.test(p.des || "") ? "SEOLEAD" : p.dept;
const incElig = p => pd(p.doj) <= new Date(2026, 9, 1);
const $ = s => document.querySelector(s);
const app = $("#app");

// ───────── State ─────────
let sb = null, me = null, PEOPLE = [], EMP = {}, MATRIX = {...DEF_MATRIX};
let UI; try { UI = JSON.parse(localStorage.getItem("zz-ui") || "null"); } catch {}
UI = UI || {cur:null, dept:"All", q:"", rev:null};
const saveUI = () => { try { localStorage.setItem("zz-ui", JSON.stringify(UI)); } catch {} };
const byId = id => PEOPLE.find(p => p.id === id);
const reviewerName = p => byId(p.reviewer_id)?.name || "Not set";

// Permissions (the database enforces the same rules; these only shape the screen)
const isAdmin = () => DEMO || me?.role === "admin";
const isSelf = p => DEMO || p.id === me?.id;
const canReview = p => DEMO || (p.id !== me?.id && (isAdmin() || p.reviewer_id === me?.id));
const reviewVisible = (p, h) => DEMO || canReview(p) || !!EMP[p.id]?.rel[h];

function blank(p) {
  return {g: (T[tpl(p)] || T.SEO).map(([k,kpi,t,u,w]) => ({k,kpi,t,u,w,st:0,p:0})), c: COMP.map(([k,d]) => ({k,d,w:6})),
    r: {H1:{}, H2:{}}, n: {H1:{a:"",d:"",sn:""}, H2:{a:"",d:"",sn:""}}, rel: {H1:false, H2:false}, draft: true, sig: []};
}
const E = id => EMP[id] || (EMP[id] = blank(byId(id)));
const items = e => [...e.g.map((x,i) => ["g"+i, x]), ...e.c.map((x,i) => ["c"+i, x])];
const wsum = e => items(e).reduce((s, [,x]) => s + (+x.w || 0), 0);
function score(e, h, who = "m") { let s = 0, w = 0; for (const [k,x] of items(e)) { const v = +(e.r[h][k] || {})[who]; if (v) { s += v * (+x.w || 0); w += +x.w || 0; } } return w ? {v: s / w, done: w === wsum(e)} : null; }
const annual = e => { const a = score(e,"H1"), b = score(e,"H2"); return a && b ? (a.v + b.v) / 2 : (b || a)?.v ?? null; };
const band = v => v == null ? null : BANDS.find(b => v >= b[0]);
const prog = e => e.g.length ? Math.round(e.g.reduce((s,x) => s + (+x.p || 0), 0) / e.g.length) : 0;
const opts = (v, dis) => `<option value="">–</option>` + SCALE.map(([n,l]) => `<option value="${n}" title="${l}"${+v === n ? " selected" : ""}>${n}</option>`).join("");

function toast(msg, fn) {
  const t = $("#toast"); t.innerHTML = `<div class="toast" role="status">${esc(msg)}${fn ? ' <button id="und">Undo</button>' : ""}</div>`;
  if (fn) t.querySelector("#und").onclick = () => { fn(); t.innerHTML = ""; };
  clearTimeout(toast.h); toast.h = setTimeout(() => t.innerHTML = "", 6000);
}
const fail = err => { if (err) { console.error(err); toast("Couldn't save: " + (err.message || err)); } return !err; };

// ───────── Storage: demo (browser) ─────────
function demoLoad() {
  let D; try { D = JSON.parse(localStorage.getItem("zz-pms3") || "null"); } catch {}
  if (!D) {
    const ppl = SEED.map(([name,email,dept,des,doj,mgr,role="employee",rated=true], i) => ({id:i+1,name,email,dept,des,doj,mgr,role,rated,active:true}));
    ppl.forEach(p => { p.reviewer_id = ppl.find(q => q.name === p.mgr)?.id ?? null; delete p.mgr; });
    D = {people: ppl, emp: {}, matrix: {...DEF_MATRIX}};
  }
  PEOPLE = D.people; EMP = D.emp; MATRIX = D.matrix;
}
const demoSave = () => { try { localStorage.setItem("zz-pms3", JSON.stringify({people:PEOPLE, emp:EMP, matrix:MATRIX})); } catch {} return true; };

// ───────── Storage: Supabase ─────────
async function cloudLoad() {
  const q = await Promise.all([
    sb.from("employees").select("*").order("id"), sb.from("goals").select("*").eq("fy", FY),
    sb.from("self_reviews").select("*").eq("fy", FY), sb.from("reviews").select("*").eq("fy", FY), sb.from("settings").select("*"), sb.from("signatures").select("*").eq("fy", FY).order("signed_at")]);
  const bad = q.find(r => r.error); if (bad) throw bad.error;
  const [emps, goals, selfs, revs, sets, sigs] = q.map(r => r.data);
  PEOPLE = emps.map(r => ({id:r.id, name:r.name, email:r.email || "", dept:r.dept, des:r.designation || "", doj:r.doj, reviewer_id:r.reviewer_id, role:r.role, rated:r.rated, active:r.active}));
  EMP = {};
  for (const g of goals) { const e = E(g.employee_id); e.g = g.data.g || []; e.c = g.data.c || []; e.draft = false; }
  for (const s of selfs) { const e = E(s.employee_id); for (const [k,v] of Object.entries(s.data.s || {})) (e.r[s.half][k] = e.r[s.half][k] || {}).s = v; e.n[s.half].sn = s.data.note || ""; }
  for (const r of revs) { const e = E(r.employee_id); for (const [k,v] of Object.entries(r.data.m || {})) (e.r[r.half][k] = e.r[r.half][k] || {}).m = v; e.n[r.half].a = r.data.a || ""; e.n[r.half].d = r.data.d || ""; e.rel[r.half] = r.released; }
  for (const s of sigs) E(s.employee_id).sig.push(s);
  MATRIX = sets.find(s => s.key === "matrix")?.value || {...DEF_MATRIX};
}
const pick = (e, h, who) => Object.fromEntries(Object.entries(e.r[h]).filter(([,v]) => v[who]).map(([k,v]) => [k, +v[who]]));
async function saveGoals(id) {
  if (DEMO) return demoSave(); const e = E(id);
  const {error} = await sb.from("goals").upsert({employee_id:id, fy:FY, data:{g:e.g, c:e.c}, updated_at:new Date().toISOString()});
  if (!error) e.draft = false; return fail(error);
}
async function saveProgress(id, i) {
  if (DEMO) return demoSave(); const p = byId(id), g = E(id).g[i];
  if (canReview(p)) return saveGoals(id);
  const {error} = await sb.rpc("set_progress", {emp:id, p_fy:FY, idx:i, st:g.st, pr:+g.p || 0}); return fail(error);
}
async function saveSelf(id, h) {
  if (DEMO) return demoSave(); const e = E(id);
  const {error} = await sb.from("self_reviews").upsert({employee_id:id, fy:FY, half:h, data:{s:pick(e,h,"s"), note:e.n[h].sn}, updated_at:new Date().toISOString()}); return fail(error);
}
async function saveReview(id, h) {
  if (DEMO) return demoSave(); const e = E(id);
  const {error} = await sb.from("reviews").upsert({employee_id:id, fy:FY, half:h, data:{m:pick(e,h,"m"), a:e.n[h].a, d:e.n[h].d}, released:e.rel[h], updated_at:new Date().toISOString()}); return fail(error);
}
async function saveMatrix() { if (DEMO) return demoSave(); const {error} = await sb.from("settings").upsert({key:"matrix", value:MATRIX}); return fail(error); }
async function saveEmp(p) {
  if (DEMO) return demoSave();
  const row = {name:p.name, email:p.email ? p.email.trim().toLowerCase() : null, dept:p.dept, designation:p.des || null, doj:p.doj, reviewer_id:p.reviewer_id, role:p.role, rated:p.rated};
  if (p.id < 0) { const {data, error} = await sb.from("employees").insert(row).select().single(); if (!fail(error)) return false; p.id = data.id; return true; }
  const {error} = await sb.from("employees").update(row).eq("id", p.id); return fail(error);
}
const later = {}; const debounce = (key, fn) => { clearTimeout(later[key]); later[key] = setTimeout(fn, 700); };

// ───────── Signatures ─────────
// A signature stores a fingerprint of what was signed; if the goals or review change later, it shows as out of date.
const canon = v => Array.isArray(v) ? "[" + v.map(canon).join(",") + "]" : v && typeof v === "object" ? "{" + Object.keys(v).sort().map(k => JSON.stringify(k) + ":" + canon(v[k])).join(",") + "}" : JSON.stringify(v ?? null);
const snapGoals = e => canon({g: e.g.map(x => ({k: x.k || "", kpi: x.kpi || "", t: x.t || "", u: x.u || "", w: +x.w || 0})), c: e.c.map(x => ({k: x.k, w: +x.w || 0}))});
const snapRev = (e, h) => canon({m: pick(e, h, "m"), s: pick(e, h, "s"), a: e.n[h].a || "", d: e.n[h].d || "", sn: e.n[h].sn || ""});
const snapOf = (e, kind) => kind === "goals" ? snapGoals(e) : snapRev(e, kind);
const lastSig = (e, kind, role) => [...(e.sig || [])].reverse().find(s => s.kind === kind && s.signer_role === role);
const sigValid = (e, kind, role) => { const s = lastSig(e, kind, role); return !!s && s.snapshot === snapOf(e, kind); };
const when = iso => new Date(iso).toLocaleString("en-IN", {day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit"});
const SIGTXT = {
  goals: {employee: "I agree with these goals, targets and weights.", reviewer: "I have agreed these goals with the employee."},
  review: {reviewer: "I discussed this review face to face with the employee.", employee: "I have discussed this review with my reviewer. (Signing confirms the discussion, not agreement with every rating; concerns go through the grievance policy, §10.)"}};
async function saveSig(id, kind, role, name) {
  const e = E(id), row = {employee_id: id, fy: FY, kind, signer_role: role, typed_name: name.trim(), snapshot: snapOf(e, kind)};
  if (DEMO) { e.sig.push({...row, signed_by: "demo", signed_at: new Date().toISOString()}); return demoSave(); }
  const {data, error} = await sb.from("signatures").insert(row).select().single();
  if (!fail(error)) return false; e.sig.push(data); return true;
}
function sigRows(p, e, kind) {
  const rev = kind !== "goals", ready = rev ? (Object.values(e.r[kind]).some(v => v.m) || e.n[kind].a || e.n[kind].d) : !e.draft;
  return ["employee", "reviewer"].map(role => {
    const s = lastSig(e, kind, role), ok = s && s.snapshot === snapOf(e, kind), who = role === "employee" ? p.name : reviewerName(p);
    let may = role === "employee" ? isSelf(p) && (DEMO || (rev ? e.rel[kind] : !e.draft)) : canReview(p) && (DEMO || ready);
    let why = "";
    if (!ok && !may) why = role === "employee" ? (rev ? "Signs after the review is released" : "Signs once the goals are saved") : (rev ? "Signs after rating" : "Signs once the goals are saved");
    if (kind === "goals" && wsum(e) !== 100) { may = false; why = "Weights must total 100% first"; }
    const st = s ? `<b>${esc(s.typed_name)}</b> · ${when(s.signed_at)}${ok ? "" : ' · <span class="warn">changed since signing</span>'}` : '<span class="note">Not signed</span>';
    return `<div class="sig${ok ? " ok" : ""}"><span class="tick" aria-hidden="true">${ok ? "✓" : ""}</span><div><small>${role === "employee" ? "Employee" : "Reviewer"} · ${esc(who)}</small><div>${st}</div></div><div class="sigact">${may && !ok ? `<button class="ghost sm2" data-sign="${kind}|${role}">${s ? "Sign again" : "Sign"}</button>` : why && !ok ? `<span class="note">${why}</span>` : ""}</div></div>`;
  }).join("");
}
function bindSign(root, p, e) {
  root.querySelectorAll("[data-sign]").forEach(b => b.onclick = () => {
    const [kind, role] = b.dataset.sign.split("|"), box = b.closest(".sig");
    box.classList.add("open");
    box.querySelector(".sigact").innerHTML = `<form class="sigf"><p>${esc(SIGTXT[kind === "goals" ? "goals" : "review"][role])}</p><label class="note">Type your full name to sign<input required minlength="2" autocomplete="name" value=""></label><div class="acts"><button>Sign</button><button type="button" class="ghost" data-x>Cancel</button></div></form>`;
    const f = box.querySelector("form"), inp = f.querySelector("input"); inp.focus();
    f.querySelector("[data-x]").onclick = () => vDet();
    f.onsubmit = async ev => { ev.preventDefault(); f.querySelector("button").disabled = true; if (await saveSig(p.id, kind, role, inp.value)) { toast("Signed."); const y = scrollY; vDet(); scrollTo(0, y); } else f.querySelector("button").disabled = false; };
  });
}
function printForm(p, e, h) {
  const rows = (k, x, g) => { const r = (h && e.r[h][k]) || {}; return `<tr><td>${esc(x.k)}${g ? `<div class="pn">${esc(x.kpi)}</div>` : ""}</td><td>${g ? esc(`${x.t} ${x.u || ""}`) : "Behaviour"}</td><td class="n">${esc(x.w)}%</td>${h ? `<td>${g ? `${STAT[x.st]} · ${+x.p || 0}%` : ""}</td><td class="n">${r.s || "–"}</td><td class="n">${reviewVisible(p, h) ? r.m || "–" : "–"}</td>` : ""}</tr>`; };
  const sline = (kind, role) => { const s = lastSig(e, kind, role), ok = s && s.snapshot === snapOf(e, kind); return `<div class="pl"><small>${role === "employee" ? "Employee" : "Reviewer"}: ${esc(role === "employee" ? p.name : reviewerName(p))}</small><div>${ok ? `Signed electronically as <b>${esc(s.typed_name)}</b> on ${when(s.signed_at)}` : "&nbsp;"}</div><div class="line">Signature &amp; date</div></div>`; };
  const sc = h ? score(e, h) : null, ss = h ? score(e, h, "s") : null, b = h && reviewVisible(p, h) ? band(sc?.v) : null;
  $("#print").innerHTML = `<h1>Zada Zada · ${h ? HALF[h][0] : "Goal agreement"} · FY 2026–27</h1>
<p><b>${esc(p.name)}</b> · ${esc(p.des || p.dept)} · ${esc(p.dept)} · Reviewer: ${esc(reviewerName(p))} · Joined ${fmt(p.doj)}</p>
<table><thead><tr><th>Goal / competency</th><th>Target</th><th class="n">Weight</th>${h ? '<th>Progress</th><th class="n">Self</th><th class="n">Reviewer</th>' : ""}</tr></thead><tbody>${e.g.map((x,i) => rows("g"+i, x, 1)).join("")}${e.c.map((x,i) => rows("c"+i, x, 0)).join("")}</tbody></table>
${h ? `<p>Self score: <b>${ss ? ss.v.toFixed(2) : "–"}</b> · Reviewer score: <b>${reviewVisible(p, h) && sc ? sc.v.toFixed(2) : "–"}</b>${b ? ` · Band <b>${b[2]} ${b[1]}</b>` : ""}</p>
<div class="pc"><div><h2>Self-assessment</h2><p>${esc(e.n[h].sn) || "–"}</p></div>${reviewVisible(p, h) ? `<div><h2>Key achievements</h2><p>${esc(e.n[h].a) || "–"}</p></div><div><h2>Development areas &amp; support</h2><p>${esc(e.n[h].d) || "–"}</p></div>` : ""}</div>` : ""}
<h2>Sign-off</h2><div class="ps">${sline(h || "goals", "employee")}${sline(h || "goals", "reviewer")}</div>
<p class="pn">Printed ${when(new Date().toISOString())} from zada-pms.vercel.app</p>`;
  try { window.print(); } catch { toast("Printing is blocked here. Open zada-pms.vercel.app to print."); }
}

// ───────── Header & nav ─────────
function chrome() {
  $("#who").innerHTML = DEMO ? `<span class="chip dk">Demo mode · saved in this browser</span>`
    : me ? `<span>${esc(me.name)}</span> <button class="ghost sm" id="out">Sign out</button>` : "";
  const o = $("#out"); if (o) o.onclick = async () => { await sb.auth.signOut(); location.hash = ""; location.reload(); };
  document.querySelectorAll("#nav [data-admin]").forEach(a => a.hidden = !isAdmin());
  $("#nav").hidden = !DEMO && !me;
  $("#cnt").textContent = isAdmin() ? ` · ${PEOPLE.filter(p => p.active).length} employees` : "";
}

// ───────── People & goals ─────────
const visible = () => PEOPLE.filter(p => p.active && p.rated && (isAdmin() || p.id === me?.id || p.reviewer_id === me?.id)).sort((a,b) => DEPTS.indexOf(a.dept) - DEPTS.indexOf(b.dept) || a.id - b.id);
function vPeople() {
  const all = visible();
  if (!all.length) { app.innerHTML = `<div class="card"><h2 class="t">Nothing to show yet</h2><p class="lead">You're not part of the rating cycle and have no team members assigned.</p></div>`; return; }
  if (!all.some(p => p.id === UI.cur)) UI.cur = (all.find(p => p.id === me?.id) || all[0]).id;
  const depts = ["All", ...new Set(all.map(p => p.dept))];
  const list = all.filter(p => (UI.dept === "All" || p.dept === UI.dept) && p.name.toLowerCase().includes(UI.q.toLowerCase()));
  const single = all.length === 1;
  app.innerHTML = `<div class="wrap${single ? " one" : ""}">${single ? "" : `<aside class="side"><input id="q" type="search" placeholder="Search employee" aria-label="Search employee" value="${esc(UI.q)}">
<div class="filt" role="group" aria-label="Department">${depts.map(d => `<button data-d="${esc(d)}" class="${UI.dept === d ? "on" : ""}">${esc(d)}</button>`).join("")}</div>
<div class="list">${list.length ? list.map(p => `<button class="pp${p.id === UI.cur ? " on" : ""}" data-p="${p.id}"><span class="av" style="background:${DC[p.dept] || "#445"}">${esc(ini(p.name))}</span><span><b>${esc(p.name)}</b><small>${esc(p.des || p.dept)}</small></span><em>${EMP[p.id] ? prog(EMP[p.id]) : 0}%</em></button>`).join("") : '<p class="note">No one matches.</p>'}</div></aside>`}
<section id="det"></section></div>`;
  if (!single) {
    const q = app.querySelector("#q"); q.oninput = () => { UI.q = q.value; saveUI(); const pos = q.selectionStart; vPeople(); const n = app.querySelector("#q"); n.focus(); n.setSelectionRange(pos, pos); };
    app.querySelectorAll("[data-d]").forEach(b => b.onclick = () => { UI.dept = b.dataset.d; saveUI(); vPeople(); });
    app.querySelectorAll("[data-p]").forEach(b => b.onclick = () => { UI.cur = +b.dataset.p; UI.rev = null; saveUI(); vPeople(); if (innerWidth < 900) $("#det").scrollIntoView(); });
  }
  vDet();
}

function vDet() {
  const p = byId(UI.cur), e = E(UI.cur), pr = prog(e), done = e.g.filter(x => x.st === 4).length, det = $("#det");
  const edit = canReview(p), progOK = edit || (isSelf(p) && !e.draft);
  const rc = h => { const vis = reviewVisible(p, h), s = vis ? score(e, h) : null, ss = score(e, h, "s");
    const sub = vis ? (s ? (s.done ? "Rated" : "Partly rated") : "Not rated yet") : (ss ? "Self-rated · awaiting release" : "Self-rate when the half closes");
    return `<button class="rev${UI.rev === h ? " on" : ""}" data-r="${h}">${s ? `<span class="sc">${s.v.toFixed(2)}</span>` : ""}<b>${HALF[h][0]}</b><small>${HALF[h][1]} · ${sub}${!DEMO && edit ? (e.rel[h] ? " · Released" : " · Not released") : ""}</small></button>`; };
  const an = [ "H1","H2" ].every(h => reviewVisible(p, h)) ? annual(e) : null;
  det.innerHTML = `<div class="card"><div class="head"><span class="av lg" style="background:${DC[p.dept] || "#445"}">${esc(ini(p.name))}</span><div><h2>${esc(p.name)}</h2><div class="chips"><span class="chip">${esc(p.des || "Designation missing")}</span><span class="chip">${esc(p.dept)}</span><span class="chip">Reviewer: ${esc(reviewerName(p))}</span><span class="chip">Joined ${fmt(p.doj)}</span></div></div>
<div class="stats"><div class="stat"><b>${pr}%</b><small>Avg progress</small></div><div class="stat"><b>${done}/${e.g.length}</b><small>Goals done</small></div><div class="stat"><b>${an != null ? an.toFixed(2) : "–"}</b><small>Annual score</small></div></div></div>
<div class="row"><span>Overall goal progress · Apr 2026 to Mar 2027</span><b style="color:var(--blue)">${pr}%</b></div><div class="prog"><i style="width:${pr}%"></i></div>
${FLAGS[p.name] && isAdmin() ? `<p class="warn" style="font-size:14px;margin:12px 0 0">${esc(FLAGS[p.name])}</p>` : ""}
${e.draft && !DEMO ? `<p class="note" style="margin:12px 0 0">${edit ? "These goals are the suggested template. Edit anything, or press Save goals to publish them to " + esc(p.name.split(" ")[0]) + "." : "Your reviewer hasn't set your goals yet. This is the suggested template."}</p>` : ""}
<div class="revs">${rc("H1")}${rc("H2")}</div></div>
<div id="rp"></div>
<h3>Performance goals — FY 2026–27 <small>${e.g.length} goals · weights ${e.g.reduce((s,x) => s + (+x.w || 0), 0)}% + competencies ${e.c.reduce((s,x) => s + (+x.w || 0), 0)}%</small></h3>
${e.g.map((x,i) => `<div class="card goal"><span class="num">${i+1}</span><div><input class="plain k" data-g="${i}" data-f="k" value="${esc(x.k)}" aria-label="Goal name"${edit ? "" : " readonly"}><input class="plain kpi" data-g="${i}" data-f="kpi" value="${esc(x.kpi)}" aria-label="Measure"${edit ? "" : " readonly"}></div>
<div class="tgt"><input class="plain" data-g="${i}" data-f="t" value="${esc(x.t)}" aria-label="Target"${edit ? "" : " readonly"}><small><input class="plain note" style="text-align:right" data-g="${i}" data-f="u" value="${esc(x.u)}" aria-label="Target unit"${edit ? "" : " readonly"}></small><span class="wt">Weight ${edit ? `<input type="number" min="0" max="100" data-g="${i}" data-f="w" value="${esc(x.w)}" aria-label="Weight %">` : `<b>${esc(x.w)}</b>`}%</span></div>
<div class="st" role="group" aria-label="Status">${STAT.map((s,j) => `<button class="s${j}${x.st === j ? " on" : ""}" data-g="${i}" data-s="${j}"${progOK ? "" : " disabled"}>${s}</button>`).join("")}${edit ? `<button class="x" data-del="${i}" aria-label="Remove goal">Remove</button>` : ""}</div>
<div class="sl"><span class="note">Progress</span><input type="range" min="0" max="100" step="5" value="${+x.p || 0}" data-g="${i}" data-pr aria-label="Progress"${progOK ? "" : " disabled"}><b>${+x.p || 0}%</b></div></div>`).join("")}
${edit ? `<p class="acts">${e.draft && !DEMO ? '<button id="pub">Save goals</button> ' : ""}<button class="ghost" id="add">Add a goal</button> <button class="ghost" id="reset">Reset to template</button></p>` : ""}
<h3>Goals sign-off <small>Both sign once goals are agreed. Changing goals or weights later needs signing again.</small></h3>
<div class="card sigs">${sigRows(p, e, "goals")}<p class="acts"><button class="ghost" id="prg">Print goal agreement</button></p></div>`;

  det.querySelectorAll("[data-r]").forEach(b => b.onclick = () => { UI.rev = UI.rev === b.dataset.r ? null : b.dataset.r; saveUI(); vDet(); if (UI.rev) $("#rp").scrollIntoView({block:"nearest"}); });
  det.querySelectorAll("input[data-f]:not([readonly])").forEach(el => el.onchange = () => { const g = e.g[+el.dataset.g], f = el.dataset.f; g[f] = f === "w" ? Math.max(0, +el.value || 0) : el.value; saveGoals(p.id); const y = scrollY; vDet(); scrollTo(0, y); });
  det.querySelectorAll("[data-s]").forEach(b => b.onclick = () => { const i = +b.dataset.g, g = e.g[i]; g.st = +b.dataset.s; if (g.st === 4) g.p = 100; if (g.st === 0) g.p = 0; saveProgress(p.id, i); vPeople(); });
  det.querySelectorAll("[data-pr]").forEach(el => { el.oninput = () => el.nextElementSibling.textContent = el.value + "%"; el.onchange = () => { const i = +el.dataset.g, g = e.g[i]; g.p = +el.value; if (g.p === 100) g.st = 4; else if (g.st === 0 || g.st === 4) g.st = g.p ? 1 : 0; saveProgress(p.id, i); vPeople(); }; });
  det.querySelectorAll("[data-del]").forEach(b => b.onclick = () => {
    const i = +b.dataset.del, snap = JSON.stringify(e); e.g.splice(i, 1);
    for (const h of ["H1","H2"]) { const r = {}; for (const [k,v] of Object.entries(e.r[h])) { if (k[0] !== "g") r[k] = v; else { const j = +k.slice(1); if (j < i) r[k] = v; else if (j > i) r["g" + (j-1)] = v; } } e.r[h] = r; }
    saveGoals(p.id); vPeople(); toast("Goal removed.", () => { EMP[p.id] = JSON.parse(snap); saveGoals(p.id); vPeople(); });
  });
  const add = det.querySelector("#add"); if (add) add.onclick = () => { e.g.push({k:"New goal", kpi:"How it will be measured", t:"Target", u:"", w:0, st:0, p:0}); saveGoals(p.id); vDet(); const ins = det.querySelectorAll('input[data-f="k"]'); ins[ins.length-1].select(); };
  const pub = det.querySelector("#pub"); if (pub) pub.onclick = async () => { if (await saveGoals(p.id)) { toast("Goals saved."); vDet(); } };
  const rs = det.querySelector("#reset"); if (rs) rs.onclick = () => { const snap = JSON.stringify(e), b = blank(p); e.g = b.g; e.c = b.c; e.r = b.r; saveGoals(p.id); vPeople(); toast("Goals reset to the template.", () => { EMP[p.id] = JSON.parse(snap); saveGoals(p.id); vPeople(); }); };
  bindSign(det, p, e); det.querySelector("#prg").onclick = () => printForm(p, e, null);
  if (UI.rev) vRev();
}

function vRev() {
  const p = byId(UI.cur), e = E(UI.cur), h = UI.rev, rp = $("#rp");
  const self = isSelf(p), rev = canReview(p), vis = reviewVisible(p, h);
  const sc = vis ? score(e, h) : score(e, h, "s"), ws = wsum(e), b = vis ? band(sc?.v) : null;
  const row = (k, x, g) => { const r = e.r[h][k] || {};
    return `<tr><td><b>${esc(x.k)}</b><div class="note">${esc(g ? `${x.kpi} · target ${x.t} ${x.u}` : x.d)}</div></td><td class="n">${esc(x.w)}%</td>${g ? `<td>${STAT[x.st]} · ${+x.p || 0}%</td>` : '<td class="note">Behaviour</td>'}
<td><select data-k="${k}" data-w="s" aria-label="Self rating"${self ? "" : " disabled"}>${opts(r.s)}</select></td><td>${vis ? `<select data-k="${k}" data-w="m" aria-label="Reviewer rating"${rev ? "" : " disabled"}>${opts(r.m)}</select>` : '<span class="note">After release</span>'}</td></tr>`; };
  const C = 2 * Math.PI * 74, off = C * (1 - ((sc?.v || 0) / 5));
  rp.innerHTML = `<h3>${HALF[h][0]} <small>Ratings: 5 Outstanding · 4 Exceeds · 3 Meets · 2 Partially meets · 1 Below</small></h3><div class="rp"><div class="card scroll"><table class="stack"><thead><tr><th>Goal / competency</th><th class="n">Weight</th><th>Progress</th><th>Self</th><th>Reviewer</th></tr></thead><tbody>
<tr class="sec"><td colspan="5">Key result areas</td></tr>${e.g.map((x,i) => row("g"+i, x, 1)).join("")}<tr class="sec"><td colspan="5">Competencies (policy §11)</td></tr>${e.c.map((x,i) => row("c"+i, x, 0)).join("")}</tbody></table>
<p class="${ws === 100 ? "note" : "warn"}">Weights total ${ws}%${ws === 100 ? "" : " — goal weights must add up to 70% so the total is 100%"}.</p>
<div class="grid g2"><label class="note">Self-assessment: achievements and evidence<textarea data-n="sn"${self ? "" : " readonly"}>${esc(e.n[h].sn)}</textarea></label>
${vis ? `<label class="note">Reviewer: key achievements<textarea data-n="a"${rev ? "" : " readonly"}>${esc(e.n[h].a)}</textarea></label><label class="note">Reviewer: development areas &amp; support<textarea data-n="d"${rev ? "" : " readonly"}>${esc(e.n[h].d)}</textarea></label>` : ""}</div>
${rev && !DEMO ? `<label class="rel"><input type="checkbox" id="rel"${e.rel[h] ? " checked" : ""}> Release this review to ${esc(p.name.split(" ")[0])} (after calibration)</label>` : ""}
<h3 style="margin-top:20px">Review sign-off <small>After the face-to-face meeting</small></h3><div class="sigs">${sigRows(p, e, h)}</div>
<p class="acts"><button class="ghost" id="prr">Print / save as PDF</button></p></div>
<aside class="card"><div class="ring"><svg viewBox="0 0 180 180" aria-hidden="true"><circle cx="90" cy="90" r="74" fill="none" stroke="var(--soft)" stroke-width="14"/><circle class="v" cx="90" cy="90" r="74" fill="none" stroke="var(--blue)" stroke-width="14" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${off}" transform="rotate(-90 90 90)"/></svg><b>${sc ? sc.v.toFixed(2) : "–"}<small>${vis ? h + " score" : "Self score"} of 5</small></b></div>
<p style="text-align:center;margin:0 0 12px">${b ? `<span class="pill">${b[2]} · ${b[1]}</span>` : `<span class="note">${vis ? "Not rated yet" : "Reviewer rating shown after release"}</span>`}</p>
<dl class="kv"><dt>Self score</dt><dd>${score(e, h, "s")?.v.toFixed(2) ?? "–"}</dd><dt>Reviewer</dt><dd>${esc(reviewerName(p))}</dd><dt>Calibration</dt><dd>Bharath Kumar &amp; Zuhaib Zafar</dd><dt>Increment</dt><dd>${incElig(p) ? "Eligible Apr 2027" : "Next cycle (joined after 1 Oct 2026)"}</dd></dl></aside></div>`;
  rp.querySelectorAll("select[data-k]:not([disabled])").forEach(el => el.onchange = () => { const w = el.dataset.w; (e.r[h][el.dataset.k] = e.r[h][el.dataset.k] || {})[w] = el.value; w === "s" ? saveSelf(p.id, h) : saveReview(p.id, h); const y = scrollY; vDet(); scrollTo(0, y); });
  rp.querySelectorAll("textarea[data-n]:not([readonly])").forEach(el => el.oninput = () => { const f = el.dataset.n; e.n[h][f] = el.value; debounce(p.id + h + f, () => f === "sn" ? saveSelf(p.id, h) : saveReview(p.id, h)); });
  bindSign(rp, p, e); rp.querySelector("#prr").onclick = () => printForm(p, e, h);
  const rel = rp.querySelector("#rel"); if (rel) rel.onchange = async () => { e.rel[h] = rel.checked; if (await saveReview(p.id, h)) toast(rel.checked ? "Released to the employee." : "Hidden from the employee again."); vDet(); };
}

// ───────── Calibration ─────────
function sigSum(p) { const e = EMP[p.id]; if (!e) return "–"; const n = k => ["employee","reviewer"].filter(r => sigValid(e, k, r)).length;
  return ["goals","H1","H2"].map(k => `${k === "goals" ? "Goals" : k} ${n(k)}/2`).join(" · "); }
function vCal() {
  const ps = visible(), data = ps.map(p => { const e = EMP[p.id]; return {p, h1: e && score(e,"H1")?.v, h2: e && score(e,"H2")?.v, an: e && annual(e), pr: e ? prog(e) : 0, rel: e ? ["H1","H2"].filter(h => e.rel[h]).join(", ") : ""}; });
  const cnt = BANDS.map(b => [b, data.filter(d => band(d.an)?.[2] === b[2]).length]), rated = data.filter(d => d.an != null).length, max = Math.max(1, ...cnt.map(c => c[1])), f = v => v == null ? "–" : v.toFixed(2);
  app.innerHTML = `<h2 class="t">Calibration</h2><p class="lead">${rated} of ${ps.length} employees rated so far. Bharath Kumar and Zuhaib Zafar compare scores here before reviewers release them.</p>
<div class="grid g2"><div class="card"><h3 style="margin-top:0">Annual band spread</h3><div class="dist">${cnt.map(([b,n]) => `<div><span>${b[2]} · ${b[1]}</span><span><i style="width:${n / max * 100}%"></i></span><b>${n}</b></div>`).join("")}</div></div>
<div class="card"><h3 style="margin-top:0">Export</h3><p class="note">Copies every goal, progress and rating as CSV, ready to paste into Excel or Google Sheets.</p><button id="csv">Copy CSV</button> <span id="msg" class="note" role="status"></span></div></div>
<h3>All employees</h3><div class="card scroll"><table class="stack"><thead><tr><th>Name</th><th>Dept</th><th>Reviewer</th><th class="n">Progress</th><th class="n">H1</th><th class="n">H2</th><th class="n">Annual</th><th>Band</th><th>Increment guide</th>${DEMO ? "" : "<th>Released</th>"}<th>Signed</th></tr></thead><tbody>${data.map(d => { const b = band(d.an);
  return `<tr><td><a href="#people" data-go="${d.p.id}">${esc(d.p.name)}</a></td><td>${esc(d.p.dept)}</td><td>${esc(reviewerName(d.p))}</td><td class="n">${d.pr}%</td><td class="n">${f(d.h1)}</td><td class="n">${f(d.h2)}</td><td class="n"><b>${f(d.an)}</b></td><td>${b ? `<span class="pill">${b[2]}</span>` : ""}</td><td>${b ? incElig(d.p) ? esc(MATRIX[b[2]]) : "Next cycle" : ""}</td>${DEMO ? "" : `<td>${esc(d.rel) || "–"}</td>`}<td>${sigSum(d.p)}</td></tr>`; }).join("")}</tbody></table></div>`;
  app.querySelectorAll("[data-go]").forEach(a => a.onclick = () => { UI.cur = +a.dataset.go; UI.dept = "All"; UI.q = ""; saveUI(); });
  app.querySelector("#csv").onclick = async () => {
    const q = v => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const L = [["Name","Department","Reviewer","Half","Item","Target","Weight","Status","Progress","Self","Reviewer rating"].map(q).join(",")];
    for (const p of ps) { const e = EMP[p.id]; if (!e) continue; for (const h of ["H1","H2"]) for (const [k,x] of items(e)) { const r = e.r[h][k] || {}; L.push([p.name, p.dept, reviewerName(p), h, x.k, x.t ? `${x.t} ${x.u || ""}`.trim() : "", x.w, k[0] === "g" ? STAT[x.st] : "", k[0] === "g" ? x.p + "%" : "", r.s || "", r.m || ""].map(q).join(",")); } }
    const m = app.querySelector("#msg"); try { await navigator.clipboard.writeText(L.join("\n")); m.textContent = `Copied ${L.length - 1} rows.`; } catch { m.textContent = "Your browser blocked copying."; }
  };
}

// ───────── Increments ─────────
function vInc() {
  app.innerHTML = `<h2 class="t">Increment matrix</h2><p class="lead">Increments are reviewed once a year and need management approval (§11). These ranges are a starting suggestion; the founders set the final figures each year.</p>
<div class="card scroll"><table class="stack"><thead><tr><th>Band</th><th>Annual score</th><th>Increment range</th></tr></thead><tbody>${BANDS.map((b,i) => `<tr><td><b>${b[2]} · ${b[1]}</b></td><td>${i ? `${b[0].toFixed(2)}–${(BANDS[i-1][0] - .01).toFixed(2)}` : "4.50–5.00"}</td><td><input data-m="${b[2]}" value="${esc(MATRIX[b[2]])}" aria-label="Increment for ${b[2]}"></td></tr>`).join("")}</tbody></table>
<p><button class="ghost" id="rm">Restore suggested ranges</button></p></div>
<h3>Also applies</h3><ul><li>Increment takes effect 1 April for staff who joined on or before 1 October of the previous year.</li><li>Promotion is considered for A+ (or two A ratings in a row) with a role opening and founder approval.</li><li>A D rating means no increment and a 60-day improvement plan with fortnightly check-ins.</li><li>Within a range, place people by market pay and current salary position.</li></ul>`;
  app.querySelectorAll("[data-m]").forEach(el => el.onchange = () => { MATRIX[el.dataset.m] = el.value; saveMatrix(); });
  app.querySelector("#rm").onclick = () => { MATRIX = {...DEF_MATRIX}; saveMatrix(); vInc(); };
}

// ───────── Directory (admins) ─────────
function vDir() {
  const gaps = PEOPLE.filter(p => p.active && p.rated && (!p.des || !p.email));
  const revOpts = sel => `<option value="">Not set</option>` + PEOPLE.filter(p => p.active).map(q => `<option value="${q.id}"${q.id === sel ? " selected" : ""}>${esc(q.name)}</option>`).join("");
  app.innerHTML = `<h2 class="t">Directory &amp; access</h2><p class="lead">Who can sign in, what they see and who reviews them. People sign in with the email here. Admins see everyone; reviewers see their team; everyone else sees only themselves.</p>
<div class="card scroll"><table class="stack"><thead><tr><th>Name</th><th>Dept</th><th>Designation</th><th>Sign-in email</th><th>Reviewer</th><th>Access</th><th class="n">Joined</th></tr></thead><tbody>${PEOPLE.filter(p => p.active).map(p => `<tr data-id="${p.id}"><td><b>${esc(p.name)}</b>${p.rated ? "" : '<div class="note">Not rated</div>'}</td><td>${esc(p.dept)}</td>
<td><input data-e="des" value="${esc(p.des)}" placeholder="Missing" aria-label="Designation"></td><td><input data-e="email" type="email" value="${esc(p.email)}" placeholder="name@zadazada.com" aria-label="Email"></td>
<td><select data-e="reviewer_id" aria-label="Reviewer">${revOpts(p.reviewer_id)}</select></td><td><select data-e="role" aria-label="Access">${["employee","reviewer","admin"].map(r => `<option${p.role === r ? " selected" : ""}>${r}</option>`).join("")}</select></td><td class="n">${fmt(p.doj)}</td></tr>`).join("")}</tbody></table></div>
<h3>Add an employee</h3><form class="card addf" id="addf"><label>Name<input name="name" required></label><label>Department<select name="dept">${DEPTS.map(d => `<option>${d}</option>`).join("")}</select></label><label>Designation<input name="des"></label><label>Joining date<input name="doj" type="date" required></label><label>Sign-in email<input name="email" type="email"></label><label>Reviewer<select name="reviewer_id">${revOpts(null)}</select></label><button>Add employee</button></form>
<h3>To fix</h3><ul>${gaps.length ? `<li><b>${gaps.length} people</b> are missing a designation or sign-in email: ${gaps.map(p => esc(p.name)).join(", ")}.</li>` : ""}${Object.entries(FLAGS).map(([n,f]) => `<li><b>${esc(n)}:</b> ${esc(f)}</li>`).join("")}</ul>`;
  app.querySelectorAll("[data-e]").forEach(el => el.onchange = async () => {
    const p = byId(+el.closest("tr").dataset.id), f = el.dataset.e, old = p[f];
    p[f] = f === "reviewer_id" ? (el.value ? +el.value : null) : f === "email" ? el.value.trim().toLowerCase() : el.value;
    if (f === "reviewer_id" && p[f] === p.id) { p[f] = old; toast("Someone can't review themselves."); return vDir(); }
    if (await saveEmp(p)) toast("Saved."); else { p[f] = old; vDir(); }
  });
  app.querySelector("#addf").onsubmit = async ev => {
    ev.preventDefault(); const fd = new FormData(ev.target);
    const p = {id: DEMO ? Math.max(0, ...PEOPLE.map(q => q.id)) + 1 : -1, name: fd.get("name").trim(), dept: fd.get("dept"), des: fd.get("des").trim(), doj: fd.get("doj"), email: fd.get("email").trim().toLowerCase(), reviewer_id: fd.get("reviewer_id") ? +fd.get("reviewer_id") : null, role: "employee", rated: true, active: true};
    if (DEMO) PEOPLE.push(p);
    if (await saveEmp(p)) { if (!DEMO) PEOPLE.push(p); toast(`${p.name} added.`); vDir(); chrome(); }
  };
}

// ───────── Framework ─────────
function vFw() {
  app.innerHTML = `<h2 class="t">How performance is managed</h2><p class="lead">Built on HR Policy §11: goals set by managers, feedback through the year, a formal rating twice a year, and salary increments once a year with management approval.</p>
<div class="grid g2"><div class="card"><h3 style="margin-top:0">Cycle</h3><ul class="steps"><li><b>Apr–Sep</b><span>H1. Mid-year review in October.</span></li><li><b>Oct–Mar</b><span>H2. Year-end review in April.</span></li><li><b>1 April</b><span>Annual increment, based on the average of H1 and H2.</span></li><li><b>FY 2026–27</b><span>First cycle: policy effective 1 Dec 2026, so H2 alone decides the April 2027 increment.</span></li></ul></div>
<div class="card"><h3 style="margin-top:0">Score</h3><p>Each item is rated 1–5 and weighted.<br><b>Half score = Σ(rating × weight) ÷ 100</b></p><ul><li>Goals (KRAs): 70%, 3–6 goals of 10–25% each</li><li>Competencies: 30% (5 × 6%)</li><li>Progress and status are tracked monthly but don't change the score; they are evidence for it</li><li>Annual = average of H1 and H2</li></ul></div></div>
<h3>Each half</h3><ol class="steps"><li><b>Weeks 1–2</b><span>Reviewer sets goals, targets and weights with the employee and saves them.</span></li><li><b>Monthly</b><span>1:1 check-in; employee or reviewer updates each goal's status and progress.</span></li><li><b>Day 1–7</b><span>After the half closes, the employee self-rates with evidence.</span></li><li><b>Day 8–15</b><span>Reviewer rates each item and writes achievements and development areas.</span></li><li><b>Day 16–20</b><span>Calibration by Bharath Kumar and Zuhaib Zafar.</span></li><li><b>Day 21–25</b><span>Reviewer releases the review and holds a 1:1. Concerns go through the grievance policy (§10).</span></li></ol>
<h3>Who sees what</h3><ul><li><b>Employees</b> see their own goals, update progress, self-rate, and see the reviewer's rating once released.</li><li><b>Reviewers</b> set goals for and rate their own team.</li><li><b>Admins</b> (Kushi, Bharath Kumar, Zuhaib Zafar) see everyone, calibration, increments and the directory.</li></ul>
<h3>Rating scale</h3><div class="card scroll"><table class="stack"><thead><tr><th class="n">Rating</th><th>Label</th><th>Meaning</th></tr></thead><tbody>${SCALE.map(([n,l,m]) => `<tr><td class="n">${n}</td><td><b>${l}</b></td><td>${m}</td></tr>`).join("")}</tbody></table></div>
<h3>Rules</h3><ul><li><b>Who is rated:</b> everyone except the two founders, who calibrate.</li><li><b>New joiners:</b> rated in a half only if they joined at least 3 months before it ends; otherwise the probation review (§7) applies.</li><li><b>Increment eligibility:</b> joined on or before 1 October for the April increment.</li><li><b>Distribution:</b> no forced bell curve at this team size; as a guide, A+ is rare (around 1 in 7).</li><li><b>Records:</b> confidential to the employee, reviewer, founders and HR.</li></ul>`;
}

// ───────── Sign-in ─────────
function vLogin(msg) {
  $("#nav").hidden = true;
  app.innerHTML = `<form class="card login" id="lf"><h2 class="t">Sign in</h2><p class="lead">Enter your Zada Zada email. We'll send a one-time sign-in link — no password needed.</p>
<label class="note">Work email<input id="em" type="email" required autocomplete="email" placeholder="name@zadazada.com"></label><button id="go">Email me a sign-in link</button><p id="lm" class="note" role="status">${esc(msg || "")}</p></form>`;
  $("#lf").onsubmit = async ev => {
    ev.preventDefault(); const em = $("#em").value.trim().toLowerCase(), m = $("#lm"), b = $("#go"); b.disabled = true; m.textContent = "Sending…";
    const {error} = await sb.auth.signInWithOtp({email: em, options: {emailRedirectTo: location.origin + location.pathname}});
    b.disabled = false;
    m.textContent = error ? (/rate|seconds/i.test(error.message) ? "Too many sign-in emails just now. Wait a minute and try again." : "Couldn't send the link: " + error.message) : `Check your inbox at ${em} and open the link in this browser.`;
  };
}
function vNoAccess(email) {
  app.innerHTML = `<div class="card login"><h2 class="t">Not in the directory yet</h2><p class="lead">${esc(email)} isn't set up in Zada Zada PMS. Ask HR to add this email to your directory entry, then sign in again.</p><button id="o2">Sign out</button></div>`;
  $("#o2").onclick = async () => { await sb.auth.signOut(); location.reload(); };
}

// ───────── Routing & boot ─────────
const V = {people: vPeople, calibration: vCal, increments: vInc, directory: vDir, framework: vFw};
function route() {
  if (!DEMO && !me) return;
  let k = location.hash.slice(1); if (!V[k] || (["calibration","increments","directory"].includes(k) && !isAdmin())) k = "people";
  document.querySelectorAll("#nav a").forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#" + k));
  V[k](); scrollTo(0, 0);
}
addEventListener("hashchange", route);

async function boot() {
  if (DEMO) { demoLoad(); chrome(); route(); return; }
  sb = window.supabase.createClient(CFG.url, CFG.key, {auth: {flowType: "pkce", detectSessionInUrl: true, persistSession: true}});
  app.innerHTML = `<p class="note">Loading…</p>`;
  const {data: {session}} = await sb.auth.getSession();
  if (location.search.includes("code=")) history.replaceState(null, "", location.pathname + location.hash);
  if (!session) { chrome(); return vLogin(); }
  try { await cloudLoad(); } catch (err) { app.innerHTML = `<div class="card"><h2 class="t">Couldn't load</h2><p class="lead">${esc(err.message || err)}</p><button onclick="location.reload()">Try again</button></div>`; return; }
  const em = (session.user.email || "").toLowerCase();
  me = PEOPLE.find(p => p.email === em && p.active) || null;
  chrome();
  if (!me) return vNoAccess(em);
  route();
  sb.auth.onAuthStateChange(ev => { if (ev === "SIGNED_OUT") location.reload(); });
}
boot();
}
