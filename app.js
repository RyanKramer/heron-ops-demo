/* Heron Ops Hub illustrative prototype — client-side only, sample data. */
(function(){
"use strict";
const D = window.HERON;
const state = { facFilter:"All", poSimAmt:750, poSimCat:"Instructional Tech",  role:"admin", view:"overview", filter:"All", q:"", chat:[], form:"leave", arch:"core", approvals: JSON.parse(JSON.stringify(D.approvals)), requests: JSON.parse(JSON.stringify(D.requests)), submissions: [] };
const $ = (s, r=document) => r.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const role = () => D.roles[state.role];

function toast(msg){ const t=$("#toast"); t.textContent=msg; t.classList.add("show"); clearTimeout(toast._t); toast._t=setTimeout(()=>t.classList.remove("show"),2600); }

/* ---------- Navigation & roles ---------- */
function allowed(m){ return !m.roles || m.roles.includes(state.role); }
function renderNav(){
  const nav = $("#nav"); let g=""; let html="";
  D.modules.forEach(m=>{
    if(m.group!==g){ g=m.group; html += '<div class="nav-group">'+esc(g)+'</div>'; }
    if(m.locked){ html += '<button class="nav-item nav-locked" disabled title="Future module — added in later phases by mutual agreement"><span class="nav-ico" aria-hidden="true">'+m.icon+'</span>'+esc(m.label)+'<span class="nav-badge">Later</span></button>'; return; }
    if(!allowed(m)){ html += '<button class="nav-item nav-locked" disabled title="Not available for the '+esc(role().name)+' role"><span class="nav-ico" aria-hidden="true">'+m.icon+'</span>'+esc(m.label)+'<span class="nav-badge" aria-label="locked for this role">🔒</span></button>'; return; }
    let badge="";
    if(m.id==="support"){ const n = visibleRequests().filter(r=>r.status!=="Resolved").length; badge='<span class="nav-badge">'+n+'</span>'; }
    if(m.id==="approvals"){ const n = pendingApprovals().length; badge = n? '<span class="nav-badge">'+n+'</span>':""; }
    if(m.phase2){ badge = '<span class="nav-badge">P2</span>'; }
    html += '<button class="nav-item" data-view="'+m.id+'"'+(state.view===m.id?' aria-current="page"':'')+'><span class="nav-ico" aria-hidden="true">'+m.icon+'</span>'+esc(m.label)+badge+'</button>';
  });
  nav.innerHTML = html;
  nav.querySelectorAll("[data-view]").forEach(b=>b.addEventListener("click",()=>{ state.view=b.dataset.view; render(); $("#main").focus({preventScroll:true}); if(window.innerWidth<=820) $(".sidebar").classList.add("collapsed"); }));
}
function renderRoles(){
  $("#rolePills").innerHTML = Object.entries(D.roles).map(([k,r])=>'<button class="role-pill" data-role="'+k+'" aria-pressed="'+(state.role===k)+'">'+esc(r.name)+'</button>').join("");
  $("#rolePills").querySelectorAll("[data-role]").forEach(b=>b.addEventListener("click",()=>{
    state.role=b.dataset.role;
    const m = D.modules.find(x=>x.id===state.view);
    if(m && !allowed(m)) state.view="overview";
    render(); toast("Now viewing as "+role().name+" (Google Workspace SSO, sample)");
  }));
  $("#ssoEmail").textContent = role().email;
  $("#roleBanner").innerHTML = '<span class="chip indigo">RBAC</span> Signed in as <b>'+esc(role().person)+'</b> · role <b>'+esc(role().name)+'</b> — '+esc(role().desc)+' <span class="hint">Switch roles above to see how permissions change the menu and actions.</span>';
}

/* ---------- Helpers ---------- */
function visibleRequests(){
  if(state.role==="teacher") return state.requests.filter(r=>r.by==="Sample Teacher A");
  return state.requests;
}
function pendingApprovals(){
  if(state.role==="admin") return state.approvals.filter(a=>!a.done && (a.step==="School Admin" || a.step==="Manager"));
  if(state.role==="ops") return state.approvals.filter(a=>!a.done && a.step==="HR" ? false : false);
  if(state.role==="super") return state.approvals.filter(a=>!a.done);
  return [];
}
function statusChip(s){
  const map={"New":"teal","In progress":"indigo","Awaiting approval":"amber","Waiting on requester":"outline","Resolved":"green"};
  return '<span class="chip '+(map[s]||"")+'">'+esc(s)+'</span>';
}
function priChip(p){ return '<span class="chip '+(p==="High"?"rose":p==="Normal"?"outline":"")+'">'+esc(p)+'</span>'; }
function slaCell(r){
  if(r.status==="Resolved"){ const met = r.usedH<=r.slaH; return '<span class="chip '+(met?"green":"rose")+'">'+(met?"Met SLA":"Missed SLA")+'</span>'; }
  const pct = Math.min(100, Math.round(r.usedH/r.slaH*100));
  const cls = pct>=85?"bad":pct>=60?"warn":"";
  const left = Math.max(0, r.slaH-r.usedH);
  return '<div class="sla" title="'+pct+'% of SLA window used"><div class="sla-bar" aria-hidden="true"><div class="sla-fill '+cls+'" style="width:'+pct+'%"></div></div><span class="sla-t">'+left.toFixed(1).replace(".0","")+'h left</span></div>';
}

/* ---------- Views ---------- */
const views = {
overview(){
  const reqs = visibleRequests(); const open = reqs.filter(r=>r.status!=="Resolved");
  const atRisk = open.filter(r=>r.usedH/r.slaH>=0.85).length;
  return '<div class="page-head"><div><h1>Good morning, <span class="serif">'+esc(role().person.replace("Sample ",""))+'</span></h1><p class="lead">One modular workspace for Heron staff operations: staff support, policy answers with citations, and structured workflows that replace scattered Google Forms.</p></div><button class="btn primary" data-go="support">+ New staff-support request</button></div>'
  + '<div class="grid g4">'
  + kpi("Open requests", open.length, state.role==="teacher"?"Your requests":"Across sample queues", "")
  + kpi("At SLA risk", atRisk, "≥ 85% of SLA window used", atRisk?"warn":"good")
  + kpi("Pending approvals", state.role==="teacher"? state.submissions.filter(s=>!s.done).length : pendingApprovals().length, "Routed by the approval engine", "")
  + kpi("Forms migrated", "4 <small style='font-size:15px;color:var(--muted)'>/ 20</small>", "Illustrative migration progress", "")
  + '</div>'
  + '<div class="grid g-main" style="margin-top:16px">'
  + '<div class="card"><h2>Modules</h2><div class="grid g3">'
  + modCard("◎","Staff Support","Structured request queue with SLA tracking and a clear status workflow.","support","Initial module")
  + modCard("✦","Policy Q&A","Answers grounded in approved policies — every answer cites its source section.","qa","Included")
  + modCard("⇄","Forms Migration","Google Forms rebuilt as validated workflows with approvals and audit trails.","forms","Up to 20")
  + '</div><h2 style="margin-top:18px">Future modules</h2><p class="hint" style="margin-top:-4px">Added in later phases by mutual written agreement, reusing the core provisioning, permissions and approval engine.</p><div class="grid g3">'
  + '<div class="card mod tint"><span class="chip amber" style="margin-bottom:6px">Phase 2 Preview</span><h3>⌂ Facilities</h3><div class="hint" style="margin-bottom:10px">Work orders &amp; room scheduling</div><button class="btn sm" data-go="future1">Preview →</button></div>'
  + '<div class="card mod tint"><span class="chip amber" style="margin-bottom:6px">Phase 2 Preview</span><h3>▤ Purchasing</h3><div class="hint" style="margin-bottom:10px">Requisitions &amp; budget checks</div><button class="btn sm" data-go="future2">Preview →</button></div>'
  + '<div class="card mod locked"><span class="chip lock">Phase 2+</span><h3>＋ Your module</h3><div class="hint">Co-designed with Heron staff</div></div>'
  + '</div></div>'
  + '<div class="card indigo"><h2>Design-approval gate</h2><div class="steps" style="flex-direction:column">'
  + stepRow("1","Discovery workshops","done","Sample workflows mapped with staff")
  + stepRow("2","Written system design","done","Architecture, data model, roles")
  + stepRow("3","UI design & clickable prototype","cur","This prototype illustrates the review")
  + stepRow("4","Heron written approval","todo","Build is authorized only after approval")
  + stepRow("5","Build, test, pilot, handoff","todo","In Heron-owned Google Cloud")
  + '</div><button class="btn sm" data-go="arch">View GCP architecture →</button></div>'
  + '</div>';
},
support(){
  const all = visibleRequests();
  const list = all.filter(r=> (state.filter==="All" || r.status===state.filter) && (!state.q || (r.title+" "+r.id+" "+r.cat+" "+r.by).toLowerCase().includes(state.q)));
  const canWork = state.role!=="teacher";
  return '<div class="page-head"><div><h1>Staff <span class="serif">Support</span></h1><p class="lead">'+(state.role==="teacher"?"Track the requests you submitted and their SLA targets.":"Initial operating module: a structured queue with priorities, owners, SLA timers and a status workflow.")+'</p></div><button class="btn primary" id="newReq">+ New request</button></div>'
  + '<div class="card"><div class="toolbar"><div class="seg" role="group" aria-label="Filter by status">'+["All"].concat(D.statuses).map(s=>'<button data-filter="'+s+'" aria-pressed="'+(state.filter===s)+'">'+s+'</button>').join("")+'</div>'
  + '<div style="flex:1;min-width:180px"><label class="sr-only" for="qsearch">Search requests</label><input type="search" id="qsearch" placeholder="Search by ID, title, category…" value="'+esc(state.q)+'"></div></div>'
  + '<div class="table-wrap"><table><thead><tr><th>ID</th><th>Request</th><th>Category</th><th>Priority</th>'+(state.role!=="teacher"?'<th>Requester</th>':'')+'<th>Status</th>'+(canWork?'<th>Owner</th>':'')+'<th>SLA</th><th><span class="sr-only">Open</span></th></tr></thead><tbody>'
  + (list.length? list.map(r=>'<tr class="clickable" data-req="'+r.id+'" tabindex="0" role="button" aria-label="Open '+r.id+' '+esc(r.title)+'"><td class="mono">'+r.id+'</td><td><strong>'+esc(r.title)+'</strong><div class="hint">'+esc(r.school)+' · '+esc(r.created)+'</div></td><td>'+esc(r.cat)+'</td><td>'+priChip(r.pri)+'</td>'+(state.role!=="teacher"?'<td>'+esc(r.by)+'</td>':'')+'<td>'+statusChip(r.status)+'</td>'+(canWork?'<td>'+esc(r.owner)+'</td>':'')+'<td>'+slaCell(r)+'</td><td>›</td></tr>').join("") : '<tr><td colspan="9" class="hint">No requests match this filter.</td></tr>')
  + '</tbody></table></div><p class="hint" style="margin:10px 0 0">SLA targets (sample): High — 8 business hours · Normal — 24 business hours · Low — 72 business hours. Final targets would be agreed with Heron during design.</p></div>';
},
qa(){
  return '<div class="page-head"><div><h1>Policy &amp; Procedure <span class="serif">Q&amp;A</span></h1><p class="lead">Ask a question in plain language. Answers come only from approved Heron policy documents, and every answer shows the exact section it came from.</p></div><span class="chip teal">Gemini on Vertex AI · in Heron\'s Google Cloud</span></div>'
  + '<div class="qa-wrap"><div class="card"><div class="chat" id="chat">'+(state.chat.length? state.chat.map(renderMsg).join("") : renderMsg({type:"ai", intro:true, text:"Hi! I can answer questions about staff policies and procedures. Try one of the sample prompts below, or ask your own. If I can't find an approved source, I'll say so rather than guess."}))+'</div>'
  + '<form class="askbar" id="askForm"><label class="sr-only" for="askInput">Your policy question</label><input type="text" id="askInput" placeholder="e.g., How far in advance do I request leave?" autocomplete="off"><button class="btn primary" type="submit">Ask</button></form>'
  + '<div class="prompts" aria-label="Sample prompts">'+["How far in advance do I request leave?","What is the mileage reimbursement rule?","My laptop will not connect to the projector","Can I get a replacement headset?","My badge is not working","How do I request professional development?","What is the dress code for spirit week?"].map(p=>'<button class="prompt" data-prompt="'+esc(p)+'">'+esc(p)+'</button>').join("")+'</div></div>'
  + '<div class="card tint"><h2>Zero-hallucination guardrails</h2>'
  + guard("1","Approved sources only","Only Heron-approved policy and procedure documents are indexed.")
  + guard("2","Retrieval before generation","The most relevant sections are retrieved first; the model answers only from them.")
  + guard("3","Citation required","Every statement carries a clickable section citation; uncited answers are rejected.")
  + guard("4","Citation check","Cited text is verified against the stored section before the answer is shown.")
  + guard("5","Safe refusal","No supporting source → the assistant says so and offers a staff-support request.")
  + guard("6","No training on Heron content","Runs inside Heron's Google Cloud; Heron content is never used to train models.")
  + '<h3 style="margin-top:14px">Indexed sample policies</h3><div style="display:flex;gap:6px;flex-wrap:wrap">'+[...new Set(D.policies.map(p=>p.code+" · "+p.doc))].map(x=>'<span class="chip outline">'+esc(x)+'</span>').join("")+'</div></div></div>';
},
forms(){
  const f = D.forms.find(x=>x.id===state.form);
  return '<div class="page-head"><div><h1>Google Forms <span class="serif">Migration</span></h1><p class="lead">Up to 20 Google Forms rebuilt as structured workflows with validation, dynamic approval routing, status tracking and audit trails.</p></div></div>'
  + '<div class="form-grid" role="group" aria-label="Choose a form">'+D.forms.map(x=>'<button class="form-tile" data-form="'+x.id+'" aria-pressed="'+(x.id===state.form)+'"><span class="ft-name">'+esc(x.name)+'</span><span class="chip '+(x.status.startsWith("Migrated")?"green":x.status.startsWith("Ready")?"teal":"outline")+'" style="align-self:flex-start">'+esc(x.status)+'</span></button>').join("")+'</div>'
  + '<p class="hint">12 sample forms shown; the inventory of up to 20 would be confirmed with Heron during discovery. Forms marked “Migrated” are interactive below.</p>'
  + '<div class="compare" style="margin-top:12px"><div class="before"><span class="chip outline">Before · Google Form</span><h3 style="margin-top:8px">'+esc(f.name)+'</h3><div class="hint">'+esc(f.old)+'</div>'
  + f.fields.map(x=>'<div class="gf-field">'+esc(x)+'<div style="height:6px"></div><span style="color:#a79d92">Short answer text</span></div>').join("")
  + '<ul class="hint" style="padding-left:18px;margin:10px 0 0"><li>Little validation; free-text dates and amounts</li><li>Approvals happen over email and are hard to track</li><li>No status visibility for the requester</li><li>Responses spread across sheets and inboxes</li></ul></div>'
  + '<div class="after"><span class="chip teal">After · Structured workflow</span><h3 style="margin-top:8px">'+esc(f.name)+' workflow</h3>'
  + '<div class="route" aria-label="Approval route">'+f.route.map((n,i)=>'<span class="node'+(i===0?' on':'')+'">'+esc(n)+'</span>'+(i<f.route.length-1?'<span class="arr" aria-hidden="true">→</span>':'')).join("")+'</div>'
  + (["leave","pd","expense","equip"].includes(f.id) ? workflowForm(f.id) : '<p class="hint">Interactive sample available for the four migrated forms: Leave Request, Professional Development, Travel & Mileage, Equipment Request.</p>')
  + '</div></div>'
  + '<div class="card" style="margin-top:16px"><h2>Submission audit trail (sample)</h2>'+(state.submissions.length? '<div class="table-wrap"><table><thead><tr><th>ID</th><th>Workflow</th><th>Submitted by</th><th>Route</th><th>Status</th></tr></thead><tbody>'+state.submissions.map(s=>'<tr><td class="mono">'+s.id+'</td><td>'+esc(s.type)+'</td><td>'+esc(s.by)+'</td><td><div class="route" style="margin:0">'+s.route.map(n=>'<span class="node">'+esc(n)+'</span>').join('<span class="arr">→</span>')+'</div></td><td>'+statusChip(s.done?"Resolved":"Awaiting approval")+'</td></tr>').join("")+'</tbody></table></div>' : '<p class="hint">Submit one of the migrated workflows to see it recorded here with its approval route.</p>')+'</div>';
},
approvals(){
  const list = state.approvals;
  return '<div class="page-head"><div><h1><span class="serif">Approvals</span></h1><p class="lead">Dynamic approval routing: each workflow defines its steps (manager, admin, HR, finance, executive) and conditions such as dollar thresholds.</p></div></div>'
  + '<div class="card"><div class="table-wrap"><table><thead><tr><th>ID</th><th>Workflow</th><th>Requester</th><th>Details</th><th>Route</th><th>Current step</th><th>Action</th></tr></thead><tbody>'
  + list.map(a=>{ const mine = !a.done && ((state.role==="admin" && (a.step==="School Admin"||a.step==="Manager")) || state.role==="super" || (state.role==="ops" && a.step==="Operations"));
    return '<tr><td class="mono">'+a.id+'</td><td>'+esc(a.type)+'</td><td>'+esc(a.who)+'</td><td>'+esc(a.detail)+'</td><td><div class="route" style="margin:0">'+a.route.map(n=>'<span class="node'+(n===a.step&&!a.done?' on':'')+'">'+esc(n)+'</span>').join('<span class="arr">→</span>')+'</div></td><td>'+(a.done?'<span class="chip '+(a.done==="Approved"?"green":"rose")+'">'+a.done+'</span>':'<span class="chip amber">'+esc(a.step)+'</span>')+'</td><td>'+(a.done?'<span class="hint">—</span>': mine? '<button class="btn sm primary" data-approve="'+a.id+'">Approve</button> <button class="btn sm danger" data-return="'+a.id+'">Return</button>' : '<span class="hint">Waiting on '+esc(a.step)+'</span>')+'</td></tr>'; }).join("")
  + '</tbody></table></div><p class="hint" style="margin:10px 0 0">'+(state.role==="ops"?"Operations Staff can see routed items but approvals sit with managers, admins and HR in this sample configuration.":"Approvals you take are written to the audit log with who, what and when.")+'</p></div>';
},

future1(){
  const orders = (D.facilitiesOrders || []).filter(o => state.facFilter === "All" || o.status === state.facFilter);
  return '<div class="page-head"><div><span class="chip amber" style="margin-bottom:6px">Phase 2 Roadmap Preview · Illustrative Sample</span><h1>Facilities &amp; <span class="serif">Space Ops</span></h1><p class="lead">Planned Phase 2 module built on the same modular core, RBAC, and audit log—extending Heron Ops Hub to campus work orders, vendor dispatch, and room scheduling.</p></div></div>'
  + '<div class="grid g-kpi">'
  + kpi("Open work orders", (D.facilitiesOrders||[]).filter(o=>o.status!=="Completed").length, "Sample campus queue", "teal")
  + kpi("High priority", (D.facilitiesOrders||[]).filter(o=>o.priority==="High").length, "4-hour dispatch target", "amber")
  + kpi("Room bookings", (D.roomBookings||[]).length, "Shared spaces next 14d", "indigo")
  + kpi("Shared core", "100%", "Reuses SSO, RBAC & audit", "green")
  + '</div>'
  + '<div class="card" style="margin-top:16px">'
  + '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px">'
  + '<h2 style="margin:0">Campus Work Orders (Sample)</h2>'
  + '<div style="display:flex;gap:6px;flex-wrap:wrap">'
  + ["All","Open","Scheduled","Completed"].map(f=>'<button class="btn sm '+(state.facFilter===f?"primary":"")+'" data-fac-filter="'+f+'">'+f+'</button>').join("")
  + '</div></div>'
  + '<div class="table-wrap"><table><thead><tr><th>ID</th><th>Site &amp; Area</th><th>Issue</th><th>Priority</th><th>Status</th><th>Assigned</th><th>Scheduled</th></tr></thead><tbody>'
  + orders.map(o=>'<tr><td class="mono">'+o.id+'</td><td><strong>'+esc(o.site)+'</strong><div class="hint">'+esc(o.area)+'</div></td><td>'+esc(o.issue)+'</td><td><span class="chip '+(o.priority==="High"?"rose":o.priority==="Normal"?"amber":"teal")+'">'+o.priority+'</span></td><td><span class="chip '+(o.status==="Completed"?"green":o.status==="Scheduled"?"indigo":"amber")+'">'+o.status+'</span></td><td>'+esc(o.assigned)+'</td><td class="mono">'+esc(o.scheduled)+'</td></tr>').join("")
  + '</tbody></table></div></div>'
  + '<div class="card" style="margin-top:16px"><h2>Shared Space &amp; Room Bookings (Sample)</h2><div class="table-wrap"><table><thead><tr><th>Space</th><th>Date</th><th>Time</th><th>Host</th><th>Status</th></tr></thead><tbody>'
  + (D.roomBookings||[]).map(b=>'<tr><td><strong>'+esc(b.room)+'</strong></td><td class="mono">'+esc(b.date)+'</td><td class="mono">'+esc(b.time)+'</td><td>'+esc(b.host)+'</td><td><span class="chip '+(b.status==="Confirmed"?"green":"amber")+'">'+esc(b.status)+'</span></td></tr>').join("")
  + '</tbody></table></div></div>';
},
future2(){
  const amt = Number(state.poSimAmt) || 0;
  const route = amt < 500 ? ["Requester","School Admin","PO Issued"]
              : amt < 2500 ? ["Requester","School Admin","Finance Review","PO Issued"]
              : ["Requester","School Admin","Finance Review","Executive Director","PO Issued"];
  const tierLabel = amt < 500 ? "Tier 1 (< $500): Single-step School Admin approval"
                  : amt < 2500 ? "Tier 2 ($500 – $2,499): School Admin + Finance budget verification"
                  : "Tier 3 ($2,500+): Full School Admin + Finance + Executive sign-off";
  return '<div class="page-head"><div><span class="chip amber" style="margin-bottom:6px">Phase 2 Roadmap Preview · Illustrative Sample</span><h1>Purchasing &amp; <span class="serif">Requisitions</span></h1><p class="lead">Planned Phase 2 module leveraging the Phase 1 dynamic approval engine for dollar-threshold routing, GL budget checks, and vendor PO tracking.</p></div></div>'
  + '<div class="card" style="margin-bottom:16px"><h2>Interactive Approval-Threshold Simulator</h2><p class="hint" style="margin-top:-4px">Test how the shared approval engine routes requisitions by dollar threshold before Phase 2 buildout.</p>'
  + '<div style="display:flex;gap:12px;flex-wrap:wrap;align-items:end;margin:12px 0">'
  + '<div><label for="poAmt" style="display:block;font-size:12px;font-weight:600;margin-bottom:4px">Requisition Amount (USD)</label><input id="poAmt" type="number" min="10" max="50000" step="50" value="'+amt+'" style="padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;width:180px"></div>'
  + '<div><label for="poCat" style="display:block;font-size:12px;font-weight:600;margin-bottom:4px">Budget Category</label><select id="poCat" style="padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px">'
  + ["Instructional Tech","Classroom Supplies","Software Subscriptions","Network Infrastructure"].map(c=>'<option'+(state.poSimCat===c?' selected':'')+'>'+c+'</option>').join("")
  + '</select></div>'
  + '<button class="btn sm primary" id="poSimBtn">Recalculate Route</button>'
  + '</div>'
  + '<div class="route" style="margin:10px 0">'+route.map((n,i)=>'<span class="node'+(i===1?' on':'')+'">'+esc(n)+'</span>').join('<span class="arr">→</span>')+'</div>'
  + '<div class="hint"><strong>'+esc(tierLabel)+'</strong> · Category: '+esc(state.poSimCat)+' · All approvals logged to immutable audit trail.</div></div>'
  + '<div class="card"><h2>Sample Purchase Requisitions &amp; Budget Checks</h2><div class="table-wrap"><table><thead><tr><th>Req ID</th><th>Item</th><th>GL Code</th><th>Amount</th><th>Approval Route</th><th>Budget Check</th><th>Status</th></tr></thead><tbody>'
  + (D.purchasingReqs||[]).map(r=>'<tr><td class="mono">'+r.id+'</td><td><strong>'+esc(r.item)+'</strong><div class="hint">By '+esc(r.requester)+'</div></td><td class="mono">'+esc(r.gl)+'</td><td class="mono"><strong>$'+r.amount.toLocaleString()+'</strong></td><td>'+esc(r.route)+'</td><td><span class="chip '+(r.budget==="Within Budget"?"green":"amber")+'">'+esc(r.budget)+'</span></td><td><span class="chip '+(r.status==="Approved"?"green":"indigo")+'">'+esc(r.status)+'</span></td></tr>').join("")
  + '</tbody></table></div></div>';
},
admin(){
  const isSuper = state.role === "super";
  return '<div class="page-head"><div><h1>Users &amp; <span class="serif">Roles</span></h1><p class="lead">User provisioning and permissions driven by Google Workspace: roles map to Google Groups, and disabling a Heron account removes access.</p></div><button class="btn primary" id="provision">+ Provision user</button></div>'
  + (!isSuper ? '<div class="card" style="margin-bottom:16px;border-left:4px solid #0E6F73"><div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap"><div><strong>Read-Only RBAC Preview:</strong> You are currently viewing as <b>'+esc(role().name)+'</b>. Switch to Super Admin to test role provisioning and permission administration.</div><button class="btn sm primary" data-switch-role="super">Switch to Super Admin</button></div></div>' : '') + '<div class="grid g-main"><div class="card"><h2>Provisioned users (sample)</h2><div class="table-wrap"><table><thead><tr><th>Name</th><th>Google Group</th><th>Role</th><th>Status</th><th>Last sign-in</th></tr></thead><tbody>'
  + D.users.map(u=>'<tr><td><strong>'+esc(u.name)+'</strong><div class="hint mono">'+esc(u.email)+'</div></td><td class="mono">'+esc(u.group)+'</td><td>'+esc(u.role)+'</td><td><span class="chip '+(u.status==="Active"?"green":u.status==="Invited"?"amber":"rose")+'">'+u.status+'</span></td><td>'+esc(u.last)+'</td></tr>').join("")
  + '</tbody></table></div></div>'
  + '<div class="card"><h2>Audit log</h2><ul class="timeline">'+D.audit.map(a=>'<li><div class="t-what">'+esc(a.what)+'</div><div class="t-when">'+esc(a.when)+' · '+esc(a.who)+'</div></li>').join("")+'</ul></div></div>'
  + '<div class="card" style="margin-top:16px"><h2>Role permission matrix</h2><div class="table-wrap"><table class="matrix"><thead><tr><th>Permission</th><th class="c">Teacher</th><th class="c">Operations Staff</th><th class="c">School Admin</th><th class="c">Super Admin</th></tr></thead><tbody>'
  + [["Submit staff-support requests",1,1,1,1],["View own requests",1,1,1,1],["Work the support queue & change status",0,1,1,1],["View SLA performance",0,1,1,1],["Approve routed workflow requests",0,0,1,1],["Configure approval routes",0,0,0,1],["Provision users & map roles",0,0,0,1],["Manage policy sources for Q&A",0,0,0,1],["View full audit log",0,0,1,1]].map(r=>'<tr><td>'+r[0]+'</td>'+r.slice(1).map(v=>'<td class="c '+(v?"yes":"no")+'">'+(v?'✓<span class="sr-only"> allowed</span>':'—<span class="sr-only"> not allowed</span>')+'</td>').join("")+'</tr>').join("")
  + '</tbody></table></div></div>';
},
arch(){
  const sel = D.arch.flatMap(r=>r.nodes).find(n=>n.id===state.arch) || D.arch[1].nodes[0];
  return '<div class="page-head"><div><h1>Google Cloud <span class="serif">Architecture</span></h1><p class="lead">Proposed blueprint deployed in The Heron Institute\'s own Google Cloud account, with all data in Heron-owned Google Cloud and Drive storage in the United States.</p></div></div>'
  + '<div class="grid g-main"><div class="card"><div class="boundary"><div class="boundary-label">🔒 The Heron Institute · Google Cloud project · US regions · Heron-owned repository & accounts</div><div class="arch">'
  + D.arch.map(r=>'<div class="arch-row"><div class="arch-lane">'+esc(r.lane)+'</div><div class="arch-nodes">'+r.nodes.map(n=>'<button class="node-card" data-arch="'+n.id+'" aria-pressed="'+(n.id===sel.id)+'"><div class="nc-k">'+esc(n.k)+'</div><div class="nc-t">'+esc(n.t)+'</div><div class="nc-d">'+esc(n.d)+'</div></button>').join("")+'</div></div>').join("")
  + '</div></div><p class="hint" style="margin:10px 0 0">Select any component to read what it does. The contractor works only through Heron-issued accounts that the Institute can turn off.</p></div>'
  + '<div class="card indigo" aria-live="polite"><span class="chip indigo">'+esc(sel.k)+'</span><h2 style="margin-top:8px">'+esc(sel.t)+'</h2><p>'+esc(sel.detail)+'</p><hr style="border:0;border-top:1px solid var(--line)"><h3>Security baseline</h3><ul class="hint" style="padding-left:18px"><li>Encryption in transit (TLS) and at rest</li><li>2-Step Verification for every vendor account</li><li>Cloud Audit Logs: who accessed what</li><li>Backups with tested restores</li><li>Independent security test before go-live</li></ul></div></div>'
  + '<div class="card" style="margin-top:16px"><h2>Custom-built vs. configured</h2><div class="table-wrap"><table><thead><tr><th>Component</th><th>Approach</th><th>Notes</th></tr></thead><tbody>'
  + [["Google Workspace SSO","Configured","Identity Platform / IAP with Heron's Workspace; Google Groups for roles"],["Cloud Run, Cloud SQL, Drive, Logging","Configured","Google Cloud services set up in Heron's project as infrastructure-as-code"],["Modular core, RBAC & approval engine","Custom-built","Heron-owned source code in a Heron repository from day one"],["Staff Support module","Custom-built","Queue, SLA timers, status workflow, notifications"],["Workflow forms (up to 20)","Custom-built","Validated forms, routing, audit trail; Sheets export for reporting"],["Policy Q&A","Custom-built + configured","Custom retrieval, citation and refusal logic on configured Vertex AI Gemini"]].map(r=>'<tr><td><strong>'+r[0]+'</strong></td><td><span class="chip '+(r[1].startsWith("Configured")?"teal":"indigo")+'">'+r[1]+'</span></td><td>'+r[2]+'</td></tr>').join("")
  + '</tbody></table></div></div>';
}
};
function kpi(l,v,s,c){ return '<div class="card kpi"><div class="kpi-l">'+l+'</div><div class="kpi-v">'+v+'</div><div class="kpi-s '+c+'">'+s+'</div></div>'; }
function modCard(i,t,d,go,tag){ return '<div class="card mod tint"><span class="chip teal" style="margin-bottom:6px">'+tag+'</span><h3>'+i+' '+t+'</h3><div class="hint" style="margin-bottom:10px">'+d+'</div><button class="btn sm" data-go="'+go+'">Open →</button></div>'; }
function stepRow(n,t,s,d){ return '<div class="step '+s+'" style="border-top:0;border-left:3px solid '+(s==="done"?"var(--teal)":s==="cur"?"var(--indigo)":"var(--line)")+';padding:4px 0 8px 12px"><div class="step-n">Step '+n+(s==="done"?" · complete":s==="cur"?" · in review":"")+'</div><div class="step-t">'+t+'</div><div class="hint">'+d+'</div></div>'; }
function guard(n,t,d){ return '<div class="guard"><span class="guard-ico" aria-hidden="true">'+n+'</span><div><strong>'+t+'</strong><div class="hint">'+d+'</div></div></div>'; }

/* ---------- Workflow forms with validation ---------- */
function workflowForm(id){
  if(id==="leave") return '<form id="wf" data-type="Leave Request" novalidate>'
    + fld("leaveType","Leave type",'<select id="leaveType" required><option value="">Select…</option><option>Planned leave</option><option>Sick leave</option><option>Personal day</option></select>')
    + '<div class="grid g2"><div>'+fld("start","Start date",'<input type="date" id="start" required>')+'</div><div>'+fld("end","End date",'<input type="date" id="end" required>')+'</div></div>'
    + fld("affects","Does this affect live instruction?",'<select id="affects"><option value="no">No</option><option value="yes">Yes</option></select>')
    + '<div id="coverageWrap" hidden>'+fld("coverage","Coverage plan — colleague covering live sessions",'<input type="text" id="coverage" placeholder="Name of covering colleague">','Required when leave affects live instruction (HR-LEAVE §4.5)')+'</div>'
    + submitRow("Route: Manager → HR")+'</form>';
  if(id==="pd") return '<form id="wf" data-type="Professional Development" novalidate>'
    + fld("event","Event name",'<input type="text" id="event" required>')
    + '<div class="grid g2"><div>'+fld("evdate","Event date",'<input type="date" id="evdate" required>')+'</div><div>'+fld("cost","Estimated cost ($)",'<input type="number" id="cost" min="0" required>')+'</div></div>'
    + fld("goal","How does this align with school goals?",'<textarea id="goal" required></textarea>')
    + submitRow("Route: School Admin → HR")+'</form>';
  if(id==="expense") return '<form id="wf" data-type="Mileage Reimbursement" novalidate>'
    + '<div class="grid g2"><div>'+fld("trip","Trip date",'<input type="date" id="trip" required>')+'</div><div>'+fld("miles","Miles",'<input type="number" id="miles" min="1" required>','Reimbursed at the IRS standard mileage rate (FIN-EXP §1.3)')+'</div></div>'
    + fld("dest","Destination",'<input type="text" id="dest" required>')
    + fld("purpose","Business purpose",'<input type="text" id="purpose" required>')
    + '<div class="hint" id="calc" aria-live="polite"></div>'
    + submitRow("Route: Manager → Finance if over $500")+'</form>';
  if(id==="equip") return '<form id="wf" data-type="Equipment Request" novalidate>'
    + fld("item","Item",'<input type="text" id="item" required>')
    + fld("ecost","Estimated cost ($)",'<input type="number" id="ecost" min="0" required>','Over $250 routes to School Admin approval (TECH-SOP §3.4)')
    + fld("why","Justification",'<textarea id="why" required></textarea>')
    + '<div class="hint" id="routeHint" aria-live="polite"></div>'
    + submitRow("Route depends on cost")+'</form>';
}
function fld(id,label,input,hint){ return '<label class="f" for="'+id+'">'+label+' <span class="req" aria-hidden="true">*</span></label>'+input+(hint?'<div class="hint">'+hint+'</div>':'')+'<div class="err" id="'+id+'-err" role="alert"></div>'; }
function submitRow(route){ return '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:14px;flex-wrap:wrap"><span class="hint">'+route+'</span><button class="btn primary" type="submit">Submit workflow</button></div>'; }

function bindWorkflow(){
  const f=$("#wf"); if(!f) return;
  const aff=$("#affects"); if(aff) aff.addEventListener("change",()=>{ $("#coverageWrap").hidden = aff.value!=="yes"; });
  const miles=$("#miles"); if(miles) miles.addEventListener("input",()=>{ const m=parseFloat(miles.value)||0; $("#calc").textContent = m? "Estimated reimbursement: "+m+" mi × $0.70 (illustrative rate) = $"+(m*0.70).toFixed(2) : ""; });
  const ec=$("#ecost"); if(ec) ec.addEventListener("input",()=>{ const c=parseFloat(ec.value)||0; $("#routeHint").textContent = c? (c>250? "Routing: Requester → School Admin → Operations" : "Routing: Requester → Operations (under $250)") : ""; });
  f.addEventListener("submit", e=>{
    e.preventDefault(); let ok=true;
    const setErr=(id,msg)=>{ const el=$("#"+id), er=$("#"+id+"-err"); if(msg){ ok=false; el.classList.add("invalid"); el.setAttribute("aria-invalid","true"); er.textContent=msg; } else { el.classList.remove("invalid"); el.removeAttribute("aria-invalid"); er.textContent=""; } };
    f.querySelectorAll("[required]").forEach(el=>{ setErr(el.id, el.value.trim()? "" : "This field is required."); });
    if(f.dataset.type==="Leave Request"){
      const s=$("#start").value, en=$("#end").value;
      if(s && en && en<s) setErr("end","End date must be on or after the start date.");
      if($("#affects").value==="yes" && !$("#coverage").value.trim()) setErr("coverage","Add a coverage plan because this leave affects live instruction.");
      if($("#leaveType").value==="Planned leave" && s){ const days=(new Date(s)-new Date("2026-12-23"))/86400000; if(days<14) setErr("start","Planned leave must be requested at least 10 business days ahead (HR-LEAVE §4.2)."); }
    }
    if(f.dataset.type==="Mileage Reimbursement" && $("#trip").value){ const days=(new Date("2026-12-23")-new Date($("#trip").value))/86400000; if(days>30) setErr("trip","Mileage claims must be submitted within 30 days of the trip (FIN-EXP §1.3)."); }
    if(!ok){ const bad=f.querySelector(".invalid"); if(bad) bad.focus(); return; }
    let route;
    if(f.dataset.type==="Leave Request") route=["Requester","Manager","HR"];
    else if(f.dataset.type==="Professional Development") route=["Requester","School Admin","HR"];
    else if(f.dataset.type==="Mileage Reimbursement"){ const est=(parseFloat($("#miles").value)||0)*0.70; route = est>500? ["Requester","Manager","Finance"] : ["Requester","Manager"]; }
    else { route = (parseFloat($("#ecost").value)||0)>250 ? ["Requester","School Admin","Operations"] : ["Requester","Operations"]; }
    const id = "WF-"+(2300+state.submissions.length+1);
    state.submissions.unshift({ id, type:f.dataset.type, by:role().person, route, done:false });
    state.approvals.unshift({ id, type:f.dataset.type, who:role().person, detail:"Submitted from migrated workflow (sample)", step:route[1], route, done:false });
    render(); toast(id+" submitted · routed to "+route[1]);
  });
}

/* ---------- Q&A engine (deterministic retrieval over sample policies) ---------- */
const STOP = new Set("the a an do i my is are to for of in on and or how what when can get me we our be it this that with at as by from have has need should would about if any".split(" "));
function answer(q){
  const toks = q.toLowerCase().replace(/[^a-z0-9$\s-]/g," ").split(/\s+/).filter(t=>t && !STOP.has(t));
  const ql = q.toLowerCase();
  const scored = D.policies.map(p=>{ let s=0; p.keys.forEach(k=>{ if(k.includes(" ")? ql.includes(k) : toks.includes(k)) s += k.includes(" ")?2:1; }); return {p,s}; }).filter(x=>x.s>0).sort((a,b)=>b.s-a.s);
  if(!scored.length) return { type:"ai", refuse:true, text:"I couldn't find an approved policy or procedure that answers this question, so I won't guess. You can open a staff-support request and the right team will follow up.", q };
  const top = scored[0].s; const picks = scored.filter(x=>x.s>=Math.max(1, top-1)).slice(0,2).map(x=>x.p);
  return { type:"ai", picks, q };
}
function renderMsg(m){
  if(m.type==="user") return '<div class="msg user">'+esc(m.text)+'</div>';
  if(m.refuse) return '<div class="msg ai refuse"><strong>No approved source found.</strong> '+esc(m.text)+'<div class="msg-meta"><span class="chip amber">Safe refusal · no citation invented</span><button class="btn sm" data-go="support">Open staff-support request</button></div></div>';
  if(m.intro) return '<div class="msg ai">'+esc(m.text)+'</div>';
  const body = m.picks.map(p=> sentenceWithCite(p)).join(" ");
  return '<div class="msg ai">'+body+'<div class="sources"><div class="hint" style="font-weight:700">Sources</div>'+m.picks.map(p=>'<div class="src"><button class="cite" data-cite="'+p.code+'|'+p.sec+'">'+p.code+' §'+p.sec+'</button><span>'+esc(p.doc)+' — '+esc(p.title)+'</span></div>').join("")+'</div><div class="msg-meta"><span class="chip green">✓ Citations verified against indexed sections</span><span>Grounded answer · sample corpus</span></div></div>';
}
function sentenceWithCite(p){ return esc(p.text)+' <button class="cite" data-cite="'+p.code+'|'+p.sec+'" aria-label="View source '+esc(p.doc)+' section '+p.sec+'">['+p.code+' §'+p.sec+']</button>'; }
function ask(q){
  if(!q.trim()) return;
  state.chat.push({type:"user", text:q});
  state.chat.push(answer(q));
  render();
  const c=$("#chat"); if(c) c.lastElementChild.scrollIntoView({block:"nearest", behavior:"smooth"});
}

/* ---------- Drawer ---------- */
let lastFocus=null;
function openDrawer(title, html){
  lastFocus=document.activeElement;
  $("#drawerTitle").textContent=title; $("#drawerBody").innerHTML=html; $("#drawer").hidden=false;
  $("#drawer .icon-btn").focus();
}
function closeDrawer(){ $("#drawer").hidden=true; if(lastFocus) lastFocus.focus(); }
function showCitation(key){
  const [code,sec]=key.split("|"); const p=D.policies.find(x=>x.code===code && x.sec===sec); if(!p) return;
  openDrawer(p.code+" §"+p.sec, '<span class="chip teal">'+esc(p.doc)+'</span><h3 style="margin-top:10px">'+esc(p.title)+'</h3><div class="policy-text"><mark>'+esc(p.text)+'</mark></div><p class="hint" style="margin-top:10px">Sample policy text written for this prototype. In production, this panel opens the exact section and version of the approved document stored in Heron\'s Google Drive, with its last-reviewed date.</p>');
}
function showRequest(id){
  const r=state.requests.find(x=>x.id===id); if(!r) return;
  const idx=D.statuses.indexOf(r.status); const canWork = state.role!=="teacher";
  const flow = ["New","In progress","Resolved"];
  openDrawer(r.id+" · "+r.title,
    '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px">'+statusChip(r.status)+priChip(r.pri)+'<span class="chip outline">'+esc(r.cat)+'</span></div>'
    + '<div class="steps">'+D.statuses.filter(s=>s!=="Waiting on requester"||r.status===s).map(s=>{ const i=D.statuses.indexOf(s); return '<div class="step '+(r.status==="Resolved"||i<idx?"done":i===idx?"cur":"")+'"><div class="step-n">'+(i<idx||r.status==="Resolved"?"✓":i===idx?"Current":"")+'</div><div class="step-t">'+s+'</div></div>'; }).join("")+'</div>'
    + '<div class="grid g2"><div><div class="hint">Requester</div><strong>'+esc(r.by)+'</strong></div><div><div class="hint">Owner</div><strong>'+esc(r.owner)+'</strong></div><div><div class="hint">School / site</div><strong>'+esc(r.school)+'</strong></div><div><div class="hint">SLA</div>'+slaCell(r)+'</div></div>'
    + (canWork && r.status!=="Resolved" ? '<label class="f" for="stSel">Update status</label><div style="display:flex;gap:8px"><select id="stSel">'+D.statuses.map(s=>'<option'+(s===r.status?" selected":"")+'>'+s+'</option>').join("")+'</select><button class="btn primary" id="stSave">Save</button></div>' : (!canWork?'<p class="hint" style="margin-top:12px">Teachers can follow progress here; operations staff update the status.</p>':''))
    + '<h3 style="margin-top:18px">Activity & audit trail</h3><ul class="timeline"><li><div class="t-what">Request submitted via Staff Support module</div><div class="t-when">'+esc(r.created)+' · '+esc(r.by)+'</div></li>'+(r.owner!=="Unassigned"?'<li><div class="t-what">Assigned to '+esc(r.owner)+'</div><div class="t-when">Auto-routed by category</div></li>':'')+'<li><div class="t-what">Current status: '+esc(r.status)+'</div><div class="t-when">Requester notified by email</div></li></ul>');
  const save=$("#stSave"); if(save) save.addEventListener("click",()=>{ r.status=$("#stSel").value; if(r.status==="Resolved") r.usedH=Math.min(r.usedH, r.slaH); closeDrawer(); render(); toast(r.id+" updated to "+r.status); });
}
function newRequestDrawer(){
  openDrawer("New staff-support request", '<form id="nr" novalidate>'+fld("nt","What do you need help with?",'<input type="text" id="nt" required>')
   + fld("nc","Category",'<select id="nc"><option>Technology</option><option>Facilities</option><option>HR / Payroll</option><option>Supplies</option></select>')
   + fld("np","Priority",'<select id="np"><option>Normal</option><option>High</option><option>Low</option></select>','High = stops live instruction or building access')
   + fld("nd","Details",'<textarea id="nd" required></textarea>')
   + '<div style="margin-top:14px"><button class="btn primary" type="submit">Submit request</button></div><p class="hint">Sample only — nothing is sent anywhere.</p></form>');
  $("#nr").addEventListener("submit",e=>{ e.preventDefault(); let ok=true; ["nt","nd"].forEach(id=>{ const el=$("#"+id); if(!el.value.trim()){ ok=false; el.classList.add("invalid"); $("#"+id+"-err").textContent="This field is required."; } }); if(!ok) return;
    const n = 1043 + state.requests.filter(r=>r.id>"SS-1042").length;
    state.requests.unshift({ id:"SS-"+n, title:$("#nt").value.trim(), cat:$("#nc").value, pri:$("#np").value, by: state.role==="teacher"?"Sample Teacher A":role().person, school:"Virtual Academy (sample)", status:"New", owner:"Unassigned", slaH: $("#np").value==="High"?8:$("#np").value==="Low"?72:24, usedH:0.1, created:"Just now" });
    closeDrawer(); state.view="support"; render(); toast("SS-"+n+" submitted");
  });
}

/* ---------- Render & events ---------- */
function render(){
  renderRoles(); renderNav();
  const m = D.modules.find(x=>x.id===state.view); $("#crumb").textContent = m? m.label : "Overview";
  $("#view").innerHTML = (views[state.view]||views.overview)();
  bindView();
}
function bindView(){
  const v=$("#view");
  v.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>{ state.view=b.dataset.go; render(); window.scrollTo({top:0}); }));
  v.querySelectorAll("[data-filter]").forEach(b=>b.addEventListener("click",()=>{ state.filter=b.dataset.filter; render(); }));
  const qs=$("#qsearch"); if(qs) qs.addEventListener("input",()=>{ state.q=qs.value.toLowerCase(); const pos=qs.selectionStart; render(); const n=$("#qsearch"); n.focus(); n.setSelectionRange(pos,pos); });
  v.querySelectorAll("[data-req]").forEach(tr=>{ tr.addEventListener("click",()=>showRequest(tr.dataset.req)); tr.addEventListener("keydown",e=>{ if(e.key==="Enter"||e.key===" "){ e.preventDefault(); showRequest(tr.dataset.req);} }); });
  const nr=$("#newReq"); if(nr) nr.addEventListener("click", newRequestDrawer);
  const af=$("#askForm"); if(af) af.addEventListener("submit",e=>{ e.preventDefault(); const i=$("#askInput"); ask(i.value); });
  v.querySelectorAll("[data-prompt]").forEach(b=>b.addEventListener("click",()=>ask(b.dataset.prompt)));
  v.querySelectorAll("[data-form]").forEach(b=>b.addEventListener("click",()=>{ state.form=b.dataset.form; render(); }));
  v.querySelectorAll("[data-approve]").forEach(b=>b.addEventListener("click",()=>{ const a=state.approvals.find(x=>x.id===b.dataset.approve); const i=a.route.indexOf(a.step); if(i<a.route.length-1){ a.step=a.route[i+1]; toast(a.id+" approved · routed to "+a.step); } else { a.done="Approved"; toast(a.id+" fully approved"); } render(); }));
  v.querySelectorAll("[data-return]").forEach(b=>b.addEventListener("click",()=>{ const a=state.approvals.find(x=>x.id===b.dataset.return); a.done="Returned"; render(); toast(a.id+" returned to requester"); }));
  v.querySelectorAll("[data-arch]").forEach(b=>b.addEventListener("click",()=>{ state.arch=b.dataset.arch; render(); const n=document.querySelector('[data-arch="'+state.arch+'"]'); if(n) n.focus(); }));
  const pv=$("#provision"); if(pv) pv.addEventListener("click",()=>toast("Sample: invite a Heron Google account and assign a Google Group role"));
  bindWorkflow();
}
document.addEventListener("click", e=>{ const c=e.target.closest("[data-cite]"); if(c) showCitation(c.dataset.cite); if(e.target.closest("[data-close]")) closeDrawer(); });
document.addEventListener("keydown", e=>{ if(e.key==="Escape" && !$("#drawer").hidden) closeDrawer(); });
$("#menuBtn").addEventListener("click",()=>{ const s=$(".sidebar"); s.classList.toggle("collapsed"); $("#menuBtn").setAttribute("aria-expanded", String(!s.classList.contains("collapsed"))); });
if(window.innerWidth<=820) $(".sidebar").classList.add("collapsed");
render();
})();


// --- Quality-bar polish: keyboard tabs, accessible form validation, dialog focus trap ---
(function initRfpQualityPolish() {
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[role="tablist"] [role="tab"]'));
  tabs.forEach(function (tab, idx) {
    tab.addEventListener('keydown', function (e) {
      var next = null;
      if (e.key === 'ArrowRight') next = tabs[(idx + 1) % tabs.length];
      else if (e.key === 'ArrowLeft') next = tabs[(idx - 1 + tabs.length) % tabs.length];
      else if (e.key === 'Home') next = tabs[0];
      else if (e.key === 'End') next = tabs[tabs.length - 1];
      if (next) { e.preventDefault(); next.click(); next.focus(); }
    });
  });

  var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  document.querySelectorAll('form').forEach(function (form) {
    if (form.querySelector('[required]') && !form.hasAttribute('data-qb-bound')) {
      form.setAttribute('novalidate', '');
      form.setAttribute('data-qb-bound', '1');
      var sum = document.createElement('div');
      sum.className = 'form-error-summary';
      sum.setAttribute('role', 'alert');
      sum.setAttribute('tabindex', '-1');
      sum.hidden = true;
      form.insertBefore(sum, form.firstChild);
      form.addEventListener('submit', function (e) {
        var isEs = document.documentElement.lang === 'es';
        var req = Array.prototype.slice.call(form.querySelectorAll('[required]'));
        var errs = [];
        form.querySelectorAll('.field-error-msg').forEach(function (el) { el.remove(); });
        req.forEach(function (field) {
          field.removeAttribute('aria-invalid');
          var val = (field.value || '').trim();
          var invalid = !val || (field.type === 'email' && !emailRe.test(val));
          if (invalid) {
            field.setAttribute('aria-invalid', 'true');
            var errId = (field.id || 'f') + '-err';
            var lbl = field.id ? form.querySelector('label[for="' + field.id + '"]') : null;
            var name = lbl ? lbl.textContent.replace(/\*/g, '').trim() : (field.name || (isEs ? 'Este campo' : 'This field'));
            var msg = isEs ? (name + ' es obligatorio.') : (name + ' is required.');
            var sp = document.createElement('span');
            sp.id = errId; sp.className = 'field-error-msg'; sp.textContent = msg;
            field.setAttribute('aria-describedby', errId);
            field.insertAdjacentElement('afterend', sp);
            errs.push({ id: field.id, msg: msg });
          }
        });
        if (errs.length) {
          e.preventDefault(); e.stopImmediatePropagation();
          var head = isEs ? ('Por favor complete ' + errs.length + ' campo(s) obligatorio(s):') : ('Please fix ' + errs.length + ' required field(s):');
          sum.innerHTML = '<strong>' + head + '</strong><ul>' + errs.map(function (er) { return '<li><a href="#' + er.id + '">' + er.msg + '</a></li>'; }).join('') + '</ul>';
          sum.hidden = false; sum.focus();
        } else { sum.hidden = true; sum.innerHTML = ''; }
      }, true);
    }
  });

  document.addEventListener('keydown', function (e) {
    var dlg = document.querySelector('[role="dialog"]:not([hidden])');
    if (!dlg || getComputedStyle(dlg).display === 'none') return;
    if (e.key === 'Tab') {
      var focusables = Array.prototype.slice.call(dlg.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'))
        .filter(function (el) { return el.offsetParent !== null; });
      if (!focusables.length) return;
      var first = focusables[0], last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
})();
