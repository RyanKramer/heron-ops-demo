/* Illustrative sample data only — fictional people, requests and policy text. No Heron data. */
window.HERON = {
roles: {
  teacher:   { name: "Teacher",          person: "Sample Teacher A",    email: "teacher.a@heron-sample (Google)",  desc: "Can submit staff-support requests, track their own requests, ask policy questions and submit workflow forms." },
  ops:       { name: "Operations Staff", person: "Sample Ops Staff B",  email: "ops.b@heron-sample (Google)",      desc: "Works the staff-support queue, updates statuses, and reviews requests routed to operations." },
  admin:     { name: "School Admin",     person: "Sample School Admin", email: "admin.c@heron-sample (Google)",    desc: "Approves routed requests for their school, sees school-level queues, SLA performance and audit history." },
  super:     { name: "Super Admin",      person: "Sample Super Admin",  email: "super.d@heron-sample (Google)",    desc: "Provisions users, maps Google Groups to roles, configures modules and approval routes, and reviews the full audit log." }
},
modules: [
  { id:"overview",  label:"Overview",            icon:"◧", group:"Workspace" },
  { id:"support",   label:"Staff Support",       icon:"◎", group:"Modules", roles:["teacher","ops","admin","super"] },
  { id:"qa",        label:"Policy Q&A",          icon:"✦", group:"Modules", roles:["teacher","ops","admin","super"] },
  { id:"forms",     label:"Forms Migration",     icon:"⇄", group:"Modules", roles:["teacher","ops","admin","super"] },
  { id:"approvals", label:"Approvals",           icon:"✓", group:"Modules", roles:["ops","admin","super"] },
  { id:"future1",   label:"Facilities (future)", icon:"⌂", group:"Future modules", phase2:true },
  { id:"future2",   label:"Purchasing (future)", icon:"▤", group:"Future modules", phase2:true },
  { id:"admin",     label:"Users & Roles",       icon:"⚙", group:"Administration", roles:["teacher","ops","admin","super"] },
  { id:"arch",      label:"GCP Architecture",    icon:"☁", group:"Administration", roles:["teacher","ops","admin","super"] }
],
requests: [
  { id:"SS-1042", title:"Laptop will not connect to classroom projector", cat:"Technology",  pri:"High",   by:"Sample Teacher A", school:"Virtual Academy (sample)", status:"In progress", owner:"Ops · Tech desk",  slaH:8,  usedH:5.5, created:"Dec 22, 9:10 AM" },
  { id:"SS-1041", title:"Replacement headset for live instruction",      cat:"Technology",  pri:"Normal", by:"Sample Teacher E", school:"Learning Lab (sample)",    status:"Awaiting approval", owner:"School Admin", slaH:24, usedH:9,   created:"Dec 22, 8:02 AM" },
  { id:"SS-1040", title:"Badge access not working at learning center",   cat:"Facilities",  pri:"High",   by:"Sample Staff F",   school:"Learning Lab (sample)",    status:"New",         owner:"Unassigned",     slaH:8,  usedH:7.2, created:"Dec 21, 3:45 PM" },
  { id:"SS-1039", title:"Payroll direct-deposit change question",        cat:"HR / Payroll",pri:"Normal", by:"Sample Staff G",   school:"Virtual Academy (sample)", status:"Waiting on requester", owner:"Ops · HR desk", slaH:24, usedH:6, created:"Dec 21, 11:20 AM" },
  { id:"SS-1038", title:"Request curriculum software license seat",      cat:"Technology",  pri:"Low",    by:"Sample Teacher H", school:"Virtual Academy (sample)", status:"Resolved",    owner:"Ops · Tech desk",  slaH:72, usedH:30,  created:"Dec 18, 1:05 PM" },
  { id:"SS-1037", title:"Office supplies for learning lab",              cat:"Supplies",    pri:"Low",    by:"Sample Staff J",   school:"Learning Lab (sample)",    status:"Resolved",    owner:"Ops · Facilities", slaH:72, usedH:80,  created:"Dec 17, 10:30 AM" },
  { id:"SS-1036", title:"VPN access for remote grading days",            cat:"Technology",  pri:"Normal", by:"Sample Teacher A", school:"Virtual Academy (sample)", status:"In progress", owner:"Ops · Tech desk",  slaH:24, usedH:12,  created:"Dec 21, 2:15 PM" }
],
statuses: ["New","In progress","Awaiting approval","Waiting on requester","Resolved"],
policies: [
  { doc:"Staff Technology Support Procedure", code:"TECH-SOP", sec:"2.1", title:"Reporting a technology issue",
    text:"Staff report technology problems through the Staff Support module. Include the device type, location or school, and a short description of the problem. High-priority issues that stop live instruction are acknowledged within 2 business hours and targeted for resolution within 1 business day.",
    keys:["laptop","projector","technology","tech","computer","headset","vpn","internet","wifi","device","software","license"] },
  { doc:"Staff Technology Support Procedure", code:"TECH-SOP", sec:"3.4", title:"Equipment replacement requests",
    text:"Replacement equipment requests are submitted as a staff-support request. Requests for replacement equipment valued over $250 are routed to the School Admin for approval before the operations team orders the item.",
    keys:["replacement","replace","headset","equipment","broken","order","$250","purchase"] },
  { doc:"Staff Leave & Time-Off Procedure", code:"HR-LEAVE", sec:"4.2", title:"Requesting planned leave",
    text:"Planned leave is requested at least 10 business days in advance through the Leave Request workflow. The request routes to the employee's manager, then to Human Resources for final review. Sick leave is reported to the manager as soon as practicable.",
    keys:["leave","time off","time-off","vacation","pto","sick","absence","day off","days off"] },
  { doc:"Staff Leave & Time-Off Procedure", code:"HR-LEAVE", sec:"4.5", title:"Substitute and coverage planning",
    text:"When planned leave affects live instruction, the teacher attaches a coverage plan naming the colleague who will cover live sessions. The manager confirms coverage before approving the leave.",
    keys:["substitute","coverage","cover","leave","sub"] },
  { doc:"Travel & Expense Reimbursement Policy", code:"FIN-EXP", sec:"1.3", title:"Mileage reimbursement",
    text:"Approved business mileage is reimbursed at the current IRS standard mileage rate. Mileage claims must be submitted within 30 days of the trip with the date, starting point, destination and business purpose.",
    keys:["mileage","miles","reimburse","reimbursement","travel","drive","driving","expense"] },
  { doc:"Travel & Expense Reimbursement Policy", code:"FIN-EXP", sec:"2.1", title:"Approval of expenses",
    text:"Expense claims are approved by the employee's manager. Claims over $500 also require Finance review before payment.",
    keys:["expense","claim","reimburse","reimbursement","finance","$500","receipt"] },
  { doc:"Professional Development Procedure", code:"PD-PRO", sec:"5.1", title:"Requesting professional development",
    text:"Staff request professional development through the PD Request workflow at least 15 business days before the event. The School Admin reviews alignment with school goals, and Human Resources confirms available PD funds.",
    keys:["professional development","pd","conference","training","workshop","course","certification"] },
  { doc:"Facilities & Building Access Procedure", code:"FAC-ACC", sec:"1.2", title:"Badge and building access",
    text:"Badge or building-access problems at a learning center are reported as a high-priority facilities request. The facilities team responds the same business day. Lost badges must be reported to the facilities lead immediately so the badge can be deactivated.",
    keys:["badge","access","building","door","facilities","lost badge","key"] },
  { doc:"Purchasing Procedure", code:"FIN-PUR", sec:"3.2", title:"Supply requests",
    text:"Classroom and office supply requests are submitted through the Supply Request workflow. Requests are consolidated weekly by operations staff, and items over $250 require School Admin approval.",
    keys:["supplies","supply","office supplies","classroom supplies","purchase","order"] },
  { doc:"Account & Access Management Standard", code:"IT-IAM", sec:"2.3", title:"Access changes and account removal",
    text:"Access to internal systems is granted through Google Groups mapped to roles. When a staff member changes roles or leaves, the manager submits an access-change request and IT removes unneeded access within 1 business day.",
    keys:["access","account","password","permission","permissions","role","login","sign in","google account","offboarding"] },
  { doc:"Payroll Procedure", code:"HR-PAY", sec:"1.4", title:"Direct-deposit changes",
    text:"Direct-deposit changes are made only through the secure Payroll Change workflow. Payroll staff verify the change with the employee by phone using the number on file before it takes effect.",
    keys:["payroll","direct deposit","direct-deposit","pay","paycheck","bank"] }
],
forms: [
  { id:"leave", name:"Leave Request", old:"Google Form → email to manager → spreadsheet", route:["Requester","Manager","HR"], status:"Migrated (sample)", fields:["Leave type","Start date","End date","Coverage plan (if instruction is affected)"] },
  { id:"pd", name:"Professional Development Request", old:"Google Form → PDF printout → email chain", route:["Requester","School Admin","HR"], status:"Migrated (sample)", fields:["Event name","Event date","Estimated cost","Goal alignment"] },
  { id:"expense", name:"Travel & Mileage Reimbursement", old:"Google Form + photo upload in Drive", route:["Requester","Manager","Finance (if > $500)"], status:"Migrated (sample)", fields:["Trip date","Miles","Destination","Business purpose"] },
  { id:"equip", name:"Equipment Request", old:"Google Form → shared sheet", route:["Requester","School Admin (if > $250)","Operations"], status:"Migrated (sample)", fields:["Item","Estimated cost","Justification"] },
  { id:"supply", name:"Supply Request", old:"Google Form", route:["Requester","Operations"], status:"Ready to migrate", fields:["Items","Quantity","Needed by"] },
  { id:"onboard", name:"New Hire Onboarding Checklist", old:"Google Form + manual checklist", route:["HR","IT","Manager"], status:"Ready to migrate", fields:["Start date","Role","Equipment needed"] },
  { id:"access", name:"System Access Change", old:"Google Form → email to IT", route:["Manager","IT"], status:"Ready to migrate", fields:["Staff member","Systems","Effective date"] },
  { id:"incident", name:"Facilities Work Order", old:"Google Form", route:["Requester","Facilities"], status:"Ready to migrate", fields:["Location","Issue","Priority"] },
  { id:"stipend", name:"Stipend / Extra Duty Request", old:"Google Form → spreadsheet", route:["Requester","Manager","Finance"], status:"Candidate", fields:["Duty","Hours","Rate"] },
  { id:"event", name:"Field Trip / Event Request", old:"Google Form", route:["Requester","School Admin","Executive"], status:"Candidate", fields:["Event","Date","Location","Headcount"] },
  { id:"tutor", name:"Tutoring Room Reservation", old:"Google Form", route:["Requester","Learning Lab Lead"], status:"Candidate", fields:["Room","Date","Time"] },
  { id:"survey", name:"Exit Interview Form", old:"Google Form", route:["Employee","HR"], status:"Candidate", fields:["Last day","Feedback"] }
],
approvals: [
  { id:"LR-2210", type:"Leave Request", who:"Sample Teacher E", detail:"Jan 12–13 · coverage plan attached", step:"Manager", amount:null, route:["Requester","Manager","HR"] },
  { id:"ER-0871", type:"Equipment Request", who:"Sample Teacher H", detail:"Replacement headset · est. $310", step:"School Admin", amount:310, route:["Requester","School Admin","Operations"] },
  { id:"PD-0442", type:"Professional Development", who:"Sample Staff G", detail:"Regional educator conference · $420", step:"HR", amount:420, route:["Requester","School Admin","HR"] },
  { id:"EX-1190", type:"Mileage Reimbursement", who:"Sample Staff J", detail:"148 miles · learning lab visits", step:"Manager", amount:104, route:["Requester","Manager"] }
],
users: [
  { name:"Sample Teacher A", email:"teacher.a@example…", group:"heron-teachers@", role:"Teacher", status:"Active", last:"Dec 23, 8:12 AM" },
  { name:"Sample Ops Staff B", email:"ops.b@example…", group:"heron-operations@", role:"Operations Staff", status:"Active", last:"Dec 23, 9:01 AM" },
  { name:"Sample School Admin", email:"admin.c@example…", group:"heron-school-admins@", role:"School Admin", status:"Active", last:"Dec 22, 4:40 PM" },
  { name:"Sample Super Admin", email:"super.d@example…", group:"heron-ops-superadmins@", role:"Super Admin", status:"Active", last:"Dec 23, 7:55 AM" },
  { name:"Sample New Hire K", email:"hire.k@example…", group:"heron-teachers@", role:"Teacher", status:"Invited", last:"—" },
  { name:"Sample Former Staff L", email:"former.l@example…", group:"—", role:"—", status:"Deprovisioned", last:"Dec 12, 2:10 PM" }
],
audit: [
  { when:"Dec 23, 9:04 AM", who:"Sample Ops Staff B", what:"Changed SS-1042 status to In progress" },
  { when:"Dec 23, 8:50 AM", who:"Sample Super Admin", what:"Mapped Google Group heron-operations@ to Operations Staff role" },
  { when:"Dec 22, 4:41 PM", who:"Sample School Admin", what:"Approved ER-0866 (equipment, $180)" },
  { when:"Dec 22, 1:12 PM", who:"Sample Teacher E", what:"Submitted LR-2210 (leave request)" },
  { when:"Dec 12, 2:10 PM", who:"Sample Super Admin", what:"Deprovisioned Sample Former Staff L (access removed)" }
],
arch: [
  { lane:"Users", nodes:[
    { id:"sso", k:"IDENTITY", t:"Google Workspace SSO", d:"Heron accounts only · no separate passwords", detail:"Staff sign in with their existing Heron Google Workspace account using OpenID Connect. Identity Platform (or Identity-Aware Proxy) issues the session; the app never stores passwords. Google 2-Step Verification policies set by Heron apply automatically. Roles come from Google Group membership, so Heron admins can grant or remove access from the Workspace Admin console they already manage." },
    { id:"ui", k:"FRONTEND", t:"Accessible web app", d:"WCAG 2.1 AA · responsive", detail:"A responsive web front end served from Cloud Run behind a global HTTPS load balancer. Built to WCAG 2.1 Level AA: keyboard navigation, visible focus, labelled controls, sufficient contrast, and screen-reader announcements for status changes." } ] },
  { lane:"Application (Cloud Run)", nodes:[
    { id:"core", k:"CORE", t:"Modular platform core", d:"Provisioning · RBAC · approval engine · audit", detail:"Shared services every module uses: user provisioning and role-based access control, a configurable multi-step approval engine (manager → admin → executive, with amount- or type-based conditions), notifications through Gmail/Google Chat, file attachments in Google Drive, and an append-only audit log. New modules plug into the core instead of rebuilding these pieces." },
    { id:"mod1", k:"MODULE 1", t:"Staff Support", d:"Queue · SLA timers · status workflow", detail:"The initial operating module: structured staff-support requests with categories, priorities, assignment, SLA timers, status workflow and requester updates." },
    { id:"mod2", k:"MODULE", t:"Workflow forms", d:"Up to 20 migrated Google Forms", detail:"Each migrated Google Form becomes a structured workflow: validated fields, conditional questions, dynamic approval routing, status tracking for the requester, and a full audit trail. Responses can still be exported to Google Sheets for reporting." },
    { id:"ai", k:"AI", t:"Policy Q&A service", d:"Grounded RAG · citations required", detail:"Answers only from Heron-approved policy and procedure documents. Retrieves the most relevant sections, asks Gemini on Vertex AI (running inside Heron's Google Cloud project) to answer using only those sections, and requires a citation for every statement. If no approved source supports an answer, it says so and offers to open a staff-support request instead." } ] },
  { lane:"Data (US regions only)", nodes:[
    { id:"db", k:"DATA", t:"Cloud SQL (PostgreSQL)", d:"Requests, workflows, roles, audit log", detail:"Relational store for structured operational data, encrypted at rest with Google-managed or customer-managed keys, automated backups and point-in-time recovery, with restore tests documented in the handoff guide." },
    { id:"vec", k:"DATA", t:"Policy index", d:"Chunked policies + embeddings", detail:"Approved policy documents from Google Drive are split into sections, embedded with Vertex AI embeddings and indexed (pgvector in Cloud SQL or Vertex AI Vector Search). Each chunk keeps its document name, section number and version so citations are exact." },
    { id:"drive", k:"STORAGE", t:"Google Drive", d:"Source policies · attachments", detail:"Heron-owned Google Drive remains the source of truth for policy documents and stores uploaded attachments. Data stays in Heron-owned Google Cloud and Google Drive storage in the United States." },
    { id:"logs", k:"OPS", t:"Cloud Logging & Monitoring", d:"Access logs · uptime checks · alerts", detail:"Cloud Audit Logs and application access logs record who accessed what. Uptime checks and alerting support the SLA commitments; Secret Manager holds credentials; Artifact Registry and Cloud Build deploy from the Heron-owned source repository." } ] }
]
};


window.HERON.facilitiesOrders = [
  { id:"FAC-204", site:"Learning Lab (sample)", area:"Room 104 — STEM Lab", issue:"HVAC thermostat sensor reading 4°F low", priority:"High", status:"Open", assigned:"Facilities Vendor A", scheduled:"Dec 24, 9:00 AM" },
  { id:"FAC-203", site:"Learning Lab (sample)", area:"Main Entrance", issue:"Keycard badge reader intermittent on Door B", priority:"High", status:"Scheduled", assigned:"Security Controls", scheduled:"Dec 24, 1:30 PM" },
  { id:"FAC-202", site:"Central Office (sample)", area:"Conference Room 2", issue:"Mount wall whiteboard & acoustic panels", priority:"Normal", status:"Scheduled", assigned:"Ops Maintenance", scheduled:"Dec 29, 10:00 AM" },
  { id:"FAC-201", site:"Learning Lab (sample)", area:"Commons Lighting", issue:"Replace 3 LED ballast fixtures", priority:"Low", status:"Completed", assigned:"Ops Maintenance", scheduled:"Dec 19, 2:00 PM" }
];
window.HERON.roomBookings = [
  { room:"Learning Lab — Conf Room A", date:"Jan 5, 2027", time:"9:00 AM – 11:00 AM", host:"Curriculum Team (sample)", status:"Confirmed" },
  { room:"Learning Lab — STEM Studio", date:"Jan 6, 2027", time:"1:00 PM – 3:30 PM", host:"Student Orientation (sample)", status:"Confirmed" },
  { room:"Central Office — Board Room", date:"Jan 8, 2027", time:"10:00 AM – 12:00 PM", host:"Ops Leadership (sample)", status:"Pending Setup" }
];
window.HERON.purchasingReqs = [
  { id:"PO-3018", item:"12x USB-C Instructor Headsets (Replacement Stock)", requester:"Sample Ops Staff B", gl:"5210 — Instructional Tech", amount:684, route:"School Admin → Finance", budget:"Within Budget", status:"Pending Finance" },
  { id:"PO-3017", item:"Annual Canvas / LMS Connector License Renewal", requester:"Sample School Admin", gl:"5400 — Software Subscriptions", amount:3450, route:"School Admin → Finance → Executive", budget:"Within Budget", status:"Pending Executive" },
  { id:"PO-3016", item:"Ergonomic Desk Mats & Cable Kits (Learning Lab)", requester:"Sample Teacher A", gl:"5120 — Classroom Supplies", amount:245, route:"School Admin", budget:"Within Budget", status:"Approved" },
  { id:"PO-3015", item:"Backup Fiber Failover Router Hardware", requester:"Sample Ops Staff B", gl:"5230 — Network Infrastructure", amount:1290, route:"School Admin → Finance", budget:"Review Required", status:"Pending Finance" }
];
