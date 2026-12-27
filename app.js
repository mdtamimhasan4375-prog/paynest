"use strict";
/* PayNest HR — original fictional payroll & HR software brand for Bangladesh.
   Front-end only: workspaces, employees, payroll runs, attendance and leave
   live in this browser's localStorage. Passwords are kept only as salted
   hashes, never in plain text and never sent anywhere. */
const store={get(k,f){try{const v=localStorage.getItem(k);return v?JSON.parse(v):f;}catch(e){return f;}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}};
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function hashPw(pw,salt){let h1=0xdeadbeef^salt.length,h2=0x41c6ce57;const s=salt+"::"+pw;
 for(let r=0;r<4000;r++){for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);h1=Math.imul(h1^c,2654435761);h2=Math.imul(h2^c,1597334677);}h1=Math.imul(h1^(h1>>>16),2246822507)^Math.imul(h2^(h2>>>13),3266489909);h2=Math.imul(h2^(h2>>>16),2246822507)^Math.imul(h1^(h1>>>13),3266489909);}
 return (h2>>>0).toString(16).padStart(8,"0")+(h1>>>0).toString(16).padStart(8,"0");}
const users=()=>store.get("pn_users",[]);
const session=()=>store.get("pn_session",null);
const currentUser=()=>{const s=session();return s?users().find(u=>u.email===s.email)||null:null;};
const fmt=n=>"৳"+Math.round(Number(n)||0).toLocaleString("en-IN");
const todayStr=()=>new Date().toISOString().slice(0,10);
function daysAgo(d){const t=new Date();t.setDate(t.getDate()-d);return t.toISOString().slice(0,10);}
function prettyDate(s){try{return new Date(s+"T00:00:00").toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"});}catch(e){return s;}}
function monthLabel(ym){try{return new Date(ym+"-01T00:00:00").toLocaleDateString("en-GB",{month:"long",year:"numeric"});}catch(e){return ym;}}
const initials=n=>n.split(/\s+/).map(w=>w[0]).slice(0,2).join("").toUpperCase();

const PLANS=[
 {id:"starter",name:"Starter",monthly:149,yearly:119,blurb:"For small teams getting payroll off spreadsheets.",features:["Employee directory & documents","Monthly payroll with payslips","Attendance & leave tracking","Bank transfer file export","Email support, Bangla & English"]},
 {id:"growth",name:"Growth",monthly:249,yearly:199,blurb:"Our most popular plan for growing companies.",features:["Everything in Starter","Recruitment pipeline & onboarding","Performance reviews & goals","Provident fund & tax reports","Custom approval workflows","Priority chat support"]},
 {id:"scale",name:"Scale",monthly:399,yearly:319,blurb:"For multi-branch teams that need control.",features:["Everything in Growth","Multi-branch & cost centres","Advanced analytics & audit log","API and accounting integrations","Dedicated HR success manager","99.9% uptime commitment"]}
];
const DEPTS=["Engineering","Sales","Marketing","Operations","Finance","People & Culture","Support"];
const LEAVE_TYPES=["Annual leave","Sick leave","Casual leave","Maternity leave","Unpaid leave"];

function payrollEntry(emp,allowance){
 const gross=emp.salary+(allowance||0);
 const tax=Math.round(Math.max(0,gross-30000)*0.05);
 const pf=Math.round(emp.salary*0.05);
 const ded=tax+pf;
 return {empId:emp.id,name:emp.name,dept:emp.dept,role:emp.role,basic:emp.salary,allowance:allowance||0,gross,tax,pf,ded,net:gross-ded};
}
function makeRun(month,employees,allowance,status,paidOn){
 const entries=employees.filter(e=>e.status!=="Exited").map(e=>payrollEntry(e,allowance||0));
 const sum=k=>entries.reduce((a,e)=>a+e[k],0);
 return {id:"run_"+month,month,label:monthLabel(month),status,paidOn:paidOn||"",entries,
  totalGross:sum("gross"),totalDed:sum("ded"),totalNet:sum("net"),headcount:entries.length};
}
function seedData(company){
 const raw=[
  ["Farhana Rahman","People & Culture","Head of People",145000,"2021-03-01","Active",14,98],
  ["Ariful Islam","Engineering","Engineering Manager",185000,"2020-07-15","Active",11,97],
  ["Nusrat Jahan","Engineering","Senior Product Designer",125000,"2021-09-06","Active",16,96],
  ["Tanvir Ahmed","Engineering","Senior Software Engineer",135000,"2022-01-10","Active",9,95],
  ["Sharmin Akter","Finance","Finance Manager",118000,"2020-11-02","Active",12,99],
  ["Rakib Hasan","Sales","Sales Lead",98000,"2021-05-17","Active",8,94],
  ["Mahmudul Karim","Operations","Operations Manager",105000,"2019-08-19","Active",15,96],
  ["Priya Das","Marketing","Marketing Manager",92000,"2022-04-04","Active",13,97],
  ["Imran Hossain","Engineering","Software Engineer",88000,"2022-08-01","Active",10,93],
  ["Sabrina Chowdhury","Support","Support Team Lead",72000,"2021-10-11","Active",7,98],
  ["Kazi Nabil","Sales","Account Executive",64000,"2023-02-06","Active",12,92],
  ["Anika Tabassum","Marketing","Content Strategist",58000,"2023-05-15","Active",14,96],
  ["Rafiul Islam","Engineering","QA Engineer",62000,"2023-01-09","Active",6,94],
  ["Mousumi Sultana","Finance","Accountant",56000,"2022-06-20","On leave",18,95],
  ["Shakil Khan","Operations","Logistics Coordinator",52000,"2022-10-03","Active",9,91],
  ["Tasnim Ferdous","People & Culture","HR Executive",60000,"2023-03-13","Active",15,98],
  ["Hasan Mahmud","Support","Customer Support Executive",42000,"2023-07-17","Active",11,90],
  ["Jannatul Ferdous","Engineering","Frontend Developer",78000,"2023-09-04","Active",13,96],
  ["Arman Chowdhury","Sales","Business Development Executive",55000,"2024-01-08","Probation",20,89],
  ["Lamia Islam","Marketing","Social Media Executive",45000,"2024-02-12","Probation",20,93],
  ["Fahim Rahman","Operations","Warehouse Supervisor",48000,"2021-12-06","Active",5,92],
  ["Nabila Hossain","Support","Customer Support Executive",40000,"2024-03-04","Active",16,94]
 ];
 const employees=raw.map((r,i)=>({id:"emp"+(i+1),name:r[0],dept:r[1],role:r[2],salary:r[3],joinDate:r[4],status:r[5],
  leaveBalance:r[6],attendanceRate:r[7],
  email:r[0].toLowerCase().replace(/[^a-z ]/g,"").replace(/\s+/g,".")+"@nirbhar.example",
  phone:"01"+(3+(i%7))+String(10000000+i*137913).slice(0,8)}));
 const attStatus=["Present","Present","Present","Present","Present","Present","Late","Present","Present","Present","Present","Present","Present","On leave","Present","Present","Late","Present","Present","Present","Absent","Present"];
 const attendance={};employees.forEach((e,i)=>{attendance[e.id]={status:attStatus[i]||"Present",
  checkIn:attStatus[i]==="Present"?"9:0"+(i%6)+" AM":attStatus[i]==="Late"?"9:"+(24+i)+" AM":"—"};});
 return {
  company:{name:company||"Nirbhar Technologies Ltd",industry:"Software & IT services",address:"Level 8, Gulshan Avenue, Dhaka 1212",payday:28,plan:"growth"},
  employees,attendance,attendanceDate:todayStr(),
  runs:[makeRun("2026-11",employees,0,"Paid","2026-11-28"),makeRun("2026-10",employees,0,"Paid","2026-10-28")],
  leave:[
   {id:"lv1",empId:"emp8",name:"Priya Das",type:"Annual leave",from:daysAgo(-6),to:daysAgo(-8),days:3,reason:"Family trip to Cox's Bazar",status:"Pending",applied:daysAgo(1)},
   {id:"lv2",empId:"emp9",name:"Imran Hossain",type:"Sick leave",from:daysAgo(-1),to:daysAgo(-1),days:1,reason:"Fever, doctor advised rest",status:"Pending",applied:daysAgo(0)},
   {id:"lv3",empId:"emp11",name:"Kazi Nabil",type:"Casual leave",from:daysAgo(-10),to:daysAgo(-11),days:2,reason:"Cousin's wedding in Cumilla",status:"Pending",applied:daysAgo(2)},
   {id:"lv4",empId:"emp14",name:"Mousumi Sultana",type:"Annual leave",from:daysAgo(2),to:daysAgo(-3),days:6,reason:"Planned family leave",status:"Approved",applied:daysAgo(14)},
   {id:"lv5",empId:"emp3",name:"Nusrat Jahan",type:"Annual leave",from:daysAgo(20),to:daysAgo(17),days:4,reason:"Eid holidays with family",status:"Approved",applied:daysAgo(30)},
   {id:"lv6",empId:"emp17",name:"Hasan Mahmud",type:"Casual leave",from:daysAgo(9),to:daysAgo(9),days:1,reason:"Personal work",status:"Rejected",applied:daysAgo(12)}
  ],
  candidates:[
   {id:"cd1",name:"Sadia Afrin",role:"Product Designer",stage:"Interview",applied:daysAgo(3)},
   {id:"cd2",name:"Mehedi Hasan",role:"Backend Developer",stage:"Screening",applied:daysAgo(5)},
   {id:"cd3",name:"Ruma Akter",role:"Sales Executive",stage:"Offer",applied:daysAgo(12)},
   {id:"cd4",name:"Touhidul Islam",role:"Backend Developer",stage:"Applied",applied:daysAgo(1)}
  ],
  announcements:[
   {id:"an1",title:"December payroll closes on the 24th",body:"Please submit any allowance or overtime claims by 24 December so December salaries land on the 28th, before the holidays.",date:daysAgo(1),author:"Farhana Rahman"},
   {id:"an2",title:"Winter picnic — 9 January",body:"Our annual team picnic is at a resort in Gazipur. Buses leave the office at 8 AM. Confirm your seat with People & Culture.",date:daysAgo(4),author:"Tasnim Ferdous"},
   {id:"an3",title:"New provident fund statement view",body:"You can now see your provident fund balance and employer contribution on every payslip in PayNest.",date:daysAgo(9),author:"Sharmin Akter"}
  ],
  notifications:[
   {id:"n1",text:"3 leave requests are waiting for approval.",date:daysAgo(0),read:false},
   {id:"n2",text:"November payroll was paid to 22 employees.",date:daysAgo(20),read:false},
   {id:"n3",text:"Ruma Akter reached the Offer stage for Sales Executive.",date:daysAgo(2),read:true}
  ],
  settings:{emailPayslips:true,leaveAlerts:true,attendanceReminders:false,weeklyDigest:true}
 };
}
function dataKey(){const u=currentUser();return u?"pn_data_"+u.email:null;}
function getData(){const k=dataKey();if(!k)return null;let d=store.get(k,null);
 if(!d){const u=currentUser();d=seedData(u&&u.company);store.set(k,d);}return d;}
function saveData(d){const k=dataKey();if(k)store.set(k,d);}
function toast(msg,kind){let w=$("#toastWrap");if(!w){w=document.createElement("div");w.id="toastWrap";document.body.appendChild(w);}
 const t=document.createElement("div");t.className="toast"+(kind?" "+kind:"");t.textContent=msg;w.appendChild(t);
 setTimeout(()=>{t.style.opacity="0";setTimeout(()=>t.remove(),300);},4200);}
function modal(html){closeModal();const bg=document.createElement("div");bg.className="modal-bg";bg.id="modalBg";
 bg.innerHTML=`<div class="modal" role="dialog" aria-modal="true">${html}</div>`;
 bg.addEventListener("click",e=>{if(e.target===bg)closeModal();});document.body.appendChild(bg);return bg;}
function closeModal(){const m=$("#modalBg");if(m)m.remove();}
function applyTheme(){if(store.get("pn_theme","light")==="dark")document.body.classList.add("dark");}
function notify(d,text){d.notifications.unshift({id:"n"+Date.now(),text,date:todayStr(),read:false});}

function renderChrome(){
 const page=location.pathname.split("/").pop()||"index.html";const user=currentUser();
 const links=[["index.html","Home"],["features.html","Features"],["pricing.html","Pricing"],["about.html","About"],["faq.html","Help"]];
 const h=$("#siteHeader");
 if(h)h.innerHTML=`<div class="topbar"><div class="wrap"><span>🎉 December payroll, done in <b>one afternoon</b> — payslips included</span><span>Plans from <b>৳149</b> per employee · No setup fee</span></div></div>
 <header><div class="nav"><a class="logo" href="index.html"><i>⌂</i>Pay<span>Nest</span> HR</a>
 <nav class="main">${links.map(l=>`<a href="${l[0]}" class="${page===l[0]?"active":""}">${l[1]}</a>`).join("")}</nav>
 <div class="nav-actions"><button class="icon-btn" id="themeBtn" aria-label="Switch colour theme">${document.body.classList.contains("dark")?"☀️":"🌙"}</button>
 ${user?`<a class="btn ghost sm" href="dashboard.html">👤 ${esc(user.name.split(" ")[0])}</a>`:`<a class="btn ghost sm" href="login.html">Log in</a>`}
 <a class="btn amber sm" href="dashboard.html">${user?"Open workspace":"Start free"}</a></div></div></header>`;
 const tb=$("#themeBtn");if(tb)tb.onclick=()=>{const dark=document.body.classList.toggle("dark");store.set("pn_theme",dark?"dark":"light");tb.textContent=dark?"☀️":"🌙";toast(dark?"Dark theme on.":"Light theme on.");};
 const f=$("#siteFooter");
 if(f)f.innerHTML=`<footer><div class="wrap"><div class="footer-grid">
 <div><a class="logo" href="index.html"><i>⌂</i>Pay<span>Nest</span> HR</a>
 <p>Payroll, attendance, leave and hiring for Bangladeshi teams — calm, clear and finished on time, every month.</p>
 <p class="small">PayNest Technologies Ltd · Level 6, Banani, Dhaka 1213<br>Hotline 09638-112233 (Sun–Thu, 9 AM–6 PM) · hello@paynest.example</p></div>
 <div><h4>Product</h4><a href="features.html">Features</a><a href="pricing.html">Pricing</a><a href="dashboard.html">Open workspace</a><a href="faq.html">Help &amp; FAQ</a></div>
 <div><h4>Company</h4><a href="about.html">About us</a><a href="contact.html">Contact</a><a href="pricing.html#calculator">Cost calculator</a></div>
 <div><h4>Your account</h4><a href="signup.html">Create workspace</a><a href="login.html">Log in</a><a href="forgot.html">Forgot password</a></div>
 </div><p class="small" style="margin-top:28px">© 2026 PayNest Technologies Ltd. Your people data stays private — encrypted in transit and at rest, never sold, and exportable anytime. PayNest will never ask for your password.</p></div></footer>`;
}

/* ---------- auth ---------- */
function showErr(msg){const e=$("#formError");if(e){e.textContent=msg;e.style.display="block";}else toast(msg,"err");}
function initSignup(){const form=$("#signupForm");if(!form)return;
 const planSel=$("#suPlan");const q=new URLSearchParams(location.search).get("plan");
 if(q&&PLANS.some(p=>p.id===q))planSel.value=q;
 form.addEventListener("submit",e=>{e.preventDefault();
  const company=$("#suCompany").value.trim(),name=$("#suName").value.trim(),
   email=$("#suEmail").value.trim().toLowerCase(),phone=$("#suPhone").value.trim(),
   size=$("#suSize").value,plan=planSel.value,pw=$("#suPw").value,pw2=$("#suPw2").value;
  if(company.length<2)return showErr("Please enter your company name.");
  if(name.length<3)return showErr("Please enter your full name.");
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return showErr("Please enter a valid work email address.");
  if(!/^01[3-9]\d{8}$/.test(phone))return showErr("Enter a valid Bangladeshi mobile number, like 01712345678.");
  if(pw.length<8)return showErr("Password must be at least 8 characters.");
  if(pw!==pw2)return showErr("Passwords do not match. Please type them again.");
  if(!$("#suAgree").checked)return showErr("Please agree to the terms to create your workspace.");
  const list=users();if(list.some(u=>u.email===email))return showErr("A workspace with this email already exists. Try logging in.");
  const salt=Math.random().toString(36).slice(2,12);
  list.push({name,company,email,phone,teamSize:size,plan,salt,pwHash:hashPw(pw,salt),createdAt:new Date().toISOString()});
  store.set("pn_users",list);store.set("pn_session",{email});
  const d=getData();d.company.name=company;d.company.plan=plan;saveData(d);
  toast("Welcome to PayNest HR, "+name.split(" ")[0]+"! Your "+company+" workspace is ready.","ok");
  setTimeout(()=>location.href="dashboard.html",700);});}
function initLogin(){const form=$("#loginForm");if(!form)return;
 form.addEventListener("submit",e=>{e.preventDefault();
  const email=$("#liEmail").value.trim().toLowerCase(),pw=$("#liPw").value;
  const u=users().find(x=>x.email===email);
  if(!u||u.pwHash!==hashPw(pw,u.salt))return showErr("Email or password is incorrect. Check them and try again.");
  store.set("pn_session",{email});toast("Welcome back, "+u.name.split(" ")[0]+"!","ok");
  const next=new URLSearchParams(location.search).get("next");
  setTimeout(()=>location.href=(next&&/^[a-z]+\.html$/.test(next))?next:"dashboard.html",600);});}
function initForgot(){const form=$("#forgotForm");if(!form)return;let step=1;
 form.addEventListener("submit",e=>{e.preventDefault();
  if(step===1){const email=$("#fgEmail").value.trim().toLowerCase();
   if(!users().some(u=>u.email===email))return showErr("No PayNest workspace uses that email. Check the spelling or create a workspace.");
   const code=String(Math.floor(100000+Math.random()*900000));
   const salt=Math.random().toString(36).slice(2,12);
   store.set("pn_reset",{email,salt,codeHash:hashPw(code,salt),expires:Date.now()+15*60000});
   $("#fgStep2").style.display="block";step=2;
   modal(`<div class="success-ic">✉️</div><h3 style="text-align:center">Check your inbox</h3>
   <p style="text-align:center;color:var(--muted)">We sent a 6-digit reset code to <b>${esc(email)}</b>. Your code is:</p>
   <p style="text-align:center;font-size:2rem;font-weight:900;letter-spacing:6px">${code}</p>
   <button class="btn" style="width:100%" onclick="closeModal()">Got it</button>`);
   return;}
  const r=store.get("pn_reset",null),code=$("#fgCode").value.trim(),pw=$("#fgPw").value,pw2=$("#fgPw2").value;
  if(!r||Date.now()>r.expires)return showErr("That code has expired. Request a new one.");
  if(hashPw(code,r.salt)!==r.codeHash)return showErr("That code doesn't match. Check the 6 digits and try again.");
  if(pw.length<8)return showErr("New password must be at least 8 characters.");
  if(pw!==pw2)return showErr("Passwords do not match.");
  const list=users(),u=list.find(x=>x.email===r.email);
  u.salt=Math.random().toString(36).slice(2,12);u.pwHash=hashPw(pw,u.salt);
  store.set("pn_users",list);store.set("pn_reset",null);
  toast("Password updated. Log in with your new password.","ok");
  setTimeout(()=>location.href="login.html",800);});}

/* ---------- marketing pages ---------- */
let billing="monthly";
function renderPrices(){
 $$("[data-price]").forEach(el=>{const p=PLANS.find(x=>x.id===el.dataset.price);
  el.innerHTML=fmt(billing==="monthly"?p.monthly:p.yearly)+"<small> / employee / month</small>";});
 $$("[data-billing-note]").forEach(el=>el.textContent=billing==="monthly"?"Billed monthly. Switch to yearly and save 20%.":"Billed yearly — you save 20% on every seat.");
 $$("[data-billing]").forEach(b=>b.classList.toggle("active",b.dataset.billing===billing));
 calcCost();
}
function calcCost(){
 const range=$("#calcEmployees"),sel=$("#calcPlan");if(!range||!sel)return;
 const n=Number(range.value),p=PLANS.find(x=>x.id===sel.value)||PLANS[1];
 const per=billing==="monthly"?p.monthly:p.yearly;
 const monthlyTotal=n*per;
 $("#calcEmployeesOut").textContent=n+" employees";
 $("#calcMonthly").textContent=fmt(monthlyTotal);
 $("#calcYearly").textContent=fmt(monthlyTotal*12);
 const save=$("#calcSaving");
 if(save)save.textContent=billing==="yearly"
  ?"Yearly billing saves you "+fmt(n*(p.monthly-p.yearly)*12)+" a year on the "+p.name+" plan."
  :"Switch to yearly billing and save "+fmt(n*(p.monthly-p.yearly)*12)+" a year on the "+p.name+" plan.";
}
function initPricing(){
 $$("[data-billing]").forEach(b=>b.onclick=()=>{billing=b.dataset.billing;renderPrices();});
 ["calcEmployees","calcPlan"].forEach(id=>{const el=document.getElementById(id);
  if(el)el.addEventListener("input",calcCost);});
 renderPrices();
}
function initHome(){
 initPricing();
 const approve=$("#heroApprove");
 if(approve)approve.onclick=()=>{approve.textContent="✓ Payroll approved";approve.disabled=true;
  const st=$("#heroPayStatus");if(st){st.textContent="Approved · pays 28 Dec";st.className="pill green";}
  toast("December payroll approved for 22 employees. Payslips are on their way.","ok");};
 const nl=$("#newsletterForm");
 if(nl)nl.addEventListener("submit",e=>{e.preventDefault();
  const email=$("#nlEmail").value.trim();
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return toast("Please enter a valid email address.","err");
  const list=store.get("pn_newsletter",[]);list.push(email);store.set("pn_newsletter",list);
  nl.reset();toast("You're in! The People Ops letter lands every Sunday morning.","ok");});
}
const MODULES={
 payroll:{icon:"💸",title:"Payroll that finishes itself",img:"images/payroll-calculator.jpg",alt:"Working out payroll with a calculator",
  text:"Basic, allowances, provident fund, income tax and festival bonuses — calculated for every employee, checked against last month, and ready for one-click approval. Payslips go out by email and live in each employee's profile.",
  points:["Bangladesh tax slabs and provident fund built in","Bank transfer file for every major bank","Payslips in English and Bangla","Full audit trail for every change"]},
 attendance:{icon:"🕘",title:"Attendance without the register book",img:"images/attendance-office.jpg",alt:"Team members working at office desks",
  text:"Check in from phone, fingerprint device or office Wi-Fi. Late arrivals, overtime and absences roll straight into payroll — no month-end chasing, no spreadsheet archaeology.",
  points:["Mobile, device and Wi-Fi check-in","Shift rosters for factories and retail","Overtime rules you control","Daily summary for managers"]},
 leave:{icon:"🌴",title:"Leave requests people actually enjoy",img:"images/onboarding-meeting.jpg",alt:"Colleagues meeting around a table",
  text:"Employees apply in seconds, managers approve from their phone, and balances update themselves. Eid, Puja and company holidays are already on the calendar.",
  points:["Annual, sick, casual and maternity policies","Bangladesh public holiday calendar","Team leave calendar at a glance","Automatic balance carry-forward"]},
 hiring:{icon:"🧲",title:"Hiring from first CV to first day",img:"images/handshake.jpg",alt:"A handshake welcoming a new colleague",
  text:"Post a role, collect applications, move candidates through screening and interviews, then turn the winner into an employee record with one click — documents and all.",
  points:["Careers page with your branding","Interview scorecards for the panel","Offer letters from templates","Onboarding checklists that run themselves"]},
 performance:{icon:"🎯",title:"Reviews that help people grow",img:"images/planning-board.jpg",alt:"Team planning goals on a board",
  text:"Goals, quarterly check-ins and 360° feedback in one calm flow. Managers see progress without nagging; employees always know where they stand.",
  points:["OKRs and individual goals","360° and manager reviews","Calibration views for leadership","Promotion and increment history"]}
};
function initFeatures(){
 const btns=$$("[data-module]");if(!btns.length)return;
 function show(key){const m=MODULES[key];if(!m)return;
  btns.forEach(b=>b.classList.toggle("active",b.dataset.module===key));
  $("#moduleBox").innerHTML=`<div class="split"><img class="rounded" src="${m.img}" alt="${esc(m.alt)}">
   <div><span class="eyebrow">${m.icon} ${esc(m.title.split(" ")[0])}</span>
   <h2 style="margin-top:14px">${esc(m.title)}</h2><p class="lead">${esc(m.text)}</p>
   <ul class="checks">${m.points.map(p=>"<li>"+esc(p)+"</li>").join("")}</ul>
   <a class="btn amber" href="dashboard.html">See it in the workspace</a></div></div>`;}
 btns.forEach(b=>b.onclick=()=>show(b.dataset.module));show("payroll");
 const roi=$("#roiEmployees"),hours=$("#roiHours");
 function calcRoi(){if(!roi)return;const n=Number(roi.value),h=Number(hours.value);
  $("#roiEmployeesOut").textContent=n+" employees";
  $("#roiHoursOut").textContent=h+" hours / month";
  const saved=Math.round(h*0.78),money=saved*650;
  $("#roiResult").textContent=saved+" hours saved";
  $("#roiMoney").textContent="worth about "+fmt(money)+" of HR time every month, against "+fmt(n*249)+" for PayNest Growth.";}
 if(roi){roi.addEventListener("input",calcRoi);hours.addEventListener("input",calcRoi);calcRoi();}
}
function initFaq(){$$(".faq-q").forEach(q=>q.onclick=()=>q.parentElement.classList.toggle("open"));}
function initContact(){const form=$("#contactForm");if(!form)return;
 form.addEventListener("submit",e=>{e.preventDefault();
  const name=$("#ctName").value.trim(),email=$("#ctEmail").value.trim(),
   topic=$("#ctTopic").value,msg=$("#ctMsg").value.trim();
  if(name.length<3)return showErr("Please enter your name.");
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return showErr("Please enter a valid email address.");
  if(msg.length<10)return showErr("Tell us a little more (at least 10 characters) so we can help properly.");
  const list=store.get("pn_messages",[]);
  const ref="PN-"+Math.floor(100000+Math.random()*900000);
  list.push({ref,name,email,topic,msg,date:todayStr()});store.set("pn_messages",list);
  form.reset();
  modal(`<div class="success-ic">✓</div><h3 style="text-align:center">Message received</h3>
  <p style="text-align:center;color:var(--muted)">Thanks, ${esc(name.split(" ")[0])}. Your reference is <b>${ref}</b> — we reply within one working day (Sun–Thu).</p>
  <button class="btn" style="width:100%" onclick="closeModal()">Done</button>`);});}

/* ---------- workspace / dashboard ---------- */
let D=null;
function ensureWorkspace(){
 let u=currentUser();
 if(!u){
  const email="farhana@nirbhar.example";const list=users();
  u=list.find(x=>x.email===email);
  if(!u){const salt=Math.random().toString(36).slice(2,12);
   u={name:"Farhana Rahman",company:"Nirbhar Technologies Ltd",email,phone:"01712345678",
    teamSize:"11–50",plan:"growth",guest:true,salt,
    pwHash:hashPw(Math.random().toString(36).slice(2)+Date.now(),salt),createdAt:new Date().toISOString()};
   list.push(u);store.set("pn_users",list);}
  store.set("pn_session",{email});
  toast("Your Nirbhar Technologies workspace is ready — 22 employees, payroll and leave included.","ok");
 }
 return currentUser();
}
const activeEmps=()=>D.employees.filter(e=>e.status!=="Exited");
function currentEstimate(){return makeRun(todayStr().slice(0,7),D.employees,0,"Draft");}
function statusPill(s){
 const cls=s==="Active"||s==="Approved"||s==="Paid"||s==="Present"?"green":
  s==="Pending"||s==="Probation"||s==="Late"||s==="Draft"?"":"rose";
 return `<span class="pill ${cls}">${esc(s)}</span>`;
}
function renderOverview(){
 const est=currentEstimate();
 const pending=D.leave.filter(l=>l.status==="Pending");
 const att=Object.values(D.attendance);
 const present=att.filter(a=>a.status==="Present"||a.status==="Late").length;
 $("#kpiRow").innerHTML=`
  <div class="card kpi"><span class="ic">👥</span><b>${activeEmps().length}</b><span>People on the team · ${DEPTS.filter(d=>D.employees.some(e=>e.dept===d)).length} departments</span></div>
  <div class="card kpi"><span class="ic">💸</span><b>${fmt(est.totalNet)}</b><span>${esc(monthLabel(est.month))} payroll, net · pays on the ${D.company.payday}th</span></div>
  <div class="card kpi"><span class="ic">🌴</span><b>${pending.length}</b><span>Leave requests waiting for approval</span></div>
  <div class="card kpi"><span class="ic">🕘</span><b>${present} / ${activeEmps().length}</b><span>Checked in today (${att.filter(a=>a.status==="Late").length} late, ${att.filter(a=>a.status==="Absent").length} absent)</span></div>`;
 const deptCounts=DEPTS.map(d=>({d,n:D.employees.filter(e=>e.dept===d).length})).filter(x=>x.n);
 const maxDept=Math.max(...deptCounts.map(x=>x.n),1);
 $("#deptBox").innerHTML=deptCounts.map(x=>`<div class="dept-bar"><span>${esc(x.d)}</span>
  <span class="bar"><i style="width:${Math.round(x.n/maxDept*100)}%"></i></span><b>${x.n}</b></div>`).join("");
 const runs=[...D.runs].sort((a,b)=>a.month<b.month?-1:1);
 const chart=[...runs.map(r=>({label:monthLabel(r.month).split(" ")[0],net:r.totalNet})),{label:monthLabel(est.month).split(" ")[0]+" est.",net:est.totalNet}];
 const maxNet=Math.max(...chart.map(c=>c.net),1);
 $("#payChart").innerHTML=chart.map(c=>`<div class="dept-bar"><span>${esc(c.label)}</span>
  <span class="bar"><i style="width:${Math.round(c.net/maxNet*100)}%"></i></span><b style="font-size:.82rem">${fmt(c.net)}</b></div>`).join("")
  +`<p class="small">Net pay per month. ${esc(monthLabel(est.month))} is the current estimate before approval.</p>`;
 $("#pendingLeaveBox").innerHTML=pending.length?pending.map(l=>`
  <div class="emp-row"><div class="avatar">${initials(l.name)}</div>
   <div class="grow"><b>${esc(l.name)}</b><small>${esc(l.type)} · ${prettyDate(l.from)} → ${prettyDate(l.to)} (${l.days} day${l.days>1?"s":""})</small></div>
   <button class="btn sm" data-leave-approve="${l.id}">Approve</button>
   <button class="btn ghost sm" data-leave-reject="${l.id}">Reject</button></div>`).join("")
  :`<p style="color:var(--muted)">All caught up — no leave requests are waiting. 🎉</p>`;
 const stages=["Applied","Screening","Interview","Offer","Hired"];
 $("#candidateBox").innerHTML=D.candidates.length?D.candidates.map(c=>`
  <div class="emp-row"><div class="avatar">${initials(c.name)}</div>
   <div class="grow"><b>${esc(c.name)}</b><small>${esc(c.role)} · applied ${prettyDate(c.applied)}</small></div>
   <span class="pill plum">${esc(c.stage)}</span>
   ${c.stage!=="Hired"?`<button class="btn ghost sm" data-candidate="${c.id}">Move to ${stages[stages.indexOf(c.stage)+1]}</button>`:""}</div>`).join("")
  :`<p style="color:var(--muted)">No open candidates right now.</p>`;
 $("#notifBox").innerHTML=D.notifications.slice(0,5).map(n=>`
  <div class="notif"><b>${n.read?"":"● "}${esc(n.text)}</b><br><small>${prettyDate(n.date)}</small></div>`).join("")
  +(D.notifications.some(n=>!n.read)?`<button class="btn ghost sm" id="markReadBtn" style="margin-top:12px">Mark all as read</button>`:"");
 const mr=$("#markReadBtn");if(mr)mr.onclick=()=>{D.notifications.forEach(n=>n.read=true);saveData(D);renderApp();toast("All notifications marked as read.","ok");};
}
function renderEmployees(){
 const q=($("#empSearch").value||"").toLowerCase(),dept=$("#empDept").value,
  st=$("#empStatus").value,sort=$("#empSort").value;
 let list=D.employees.filter(e=>(!q||(e.name+" "+e.role+" "+e.email).toLowerCase().includes(q))
  &&(!dept||e.dept===dept)&&(!st||e.status===st));
 if(sort==="name")list.sort((a,b)=>a.name.localeCompare(b.name));
 if(sort==="salary-desc")list.sort((a,b)=>b.salary-a.salary);
 if(sort==="salary-asc")list.sort((a,b)=>a.salary-b.salary);
 if(sort==="joined")list.sort((a,b)=>a.joinDate<b.joinDate?-1:1);
 $("#empCount").textContent=list.length+" of "+D.employees.length+" people";
 $("#empList").innerHTML=list.length?list.map(e=>`
  <div class="emp-row"><div class="avatar">${initials(e.name)}</div>
   <div class="grow"><b>${esc(e.name)}</b><small>${esc(e.role)} · ${esc(e.dept)}</small></div>
   <div style="text-align:right"><b>${fmt(e.salary)}</b><small style="color:var(--muted);display:block">per month</small></div>
   ${statusPill(e.status)}
   <button class="btn ghost sm" data-emp-view="${e.id}">View</button>
   <button class="btn ghost sm" data-emp-edit="${e.id}">Edit</button>
   <button class="btn ghost sm" data-emp-del="${e.id}" aria-label="Remove ${esc(e.name)}">🗑</button></div>`).join("")
  :`<p style="color:var(--muted)">Nobody matches that search. Try a different name, department or status.</p>`;
}
function empForm(emp){
 const e=emp||{name:"",dept:"Engineering",role:"",salary:"",status:"Active",email:"",phone:"",joinDate:todayStr(),leaveBalance:20};
 modal(`<h3>${emp?"Edit employee":"Add employee"}</h3>
 <form id="empForm" class="form-grid" style="margin-top:16px">
  <label class="full">Full name<input id="efName" value="${esc(e.name)}" placeholder="e.g. Sadia Afrin"></label>
  <label>Department<select id="efDept">${DEPTS.map(d=>`<option ${d===e.dept?"selected":""}>${d}</option>`).join("")}</select></label>
  <label>Job title<input id="efRole" value="${esc(e.role)}" placeholder="e.g. Product Designer"></label>
  <label>Monthly salary (৳)<input id="efSalary" type="number" min="5000" step="500" value="${e.salary}"></label>
  <label>Status<select id="efStatus">${["Active","Probation","On leave"].map(s=>`<option ${s===e.status?"selected":""}>${s}</option>`).join("")}</select></label>
  <label>Email<input id="efEmail" type="email" value="${esc(e.email)}" placeholder="name@company.com"></label>
  <label>Mobile<input id="efPhone" value="${esc(e.phone)}" placeholder="01712345678"></label>
  <label>Joining date<input id="efJoin" type="date" value="${e.joinDate}"></label>
  <label>Leave balance (days)<input id="efLeave" type="number" min="0" max="60" value="${e.leaveBalance}"></label>
  <div class="full" style="display:flex;gap:10px"><button class="btn" style="flex:1">${emp?"Save changes":"Add to team"}</button>
  <button type="button" class="btn ghost" onclick="closeModal()">Cancel</button></div></form>`);
 $("#empForm").addEventListener("submit",ev=>{ev.preventDefault();
  const name=$("#efName").value.trim(),role=$("#efRole").value.trim(),salary=Number($("#efSalary").value),
   email=$("#efEmail").value.trim().toLowerCase(),phone=$("#efPhone").value.trim();
  if(name.length<3)return toast("Enter the employee's full name.","err");
  if(role.length<2)return toast("Enter a job title.","err");
  if(!(salary>=5000))return toast("Monthly salary must be at least ৳5,000.","err");
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return toast("Enter a valid email address.","err");
  if(!/^01[3-9]\d{8}$/.test(phone))return toast("Enter a valid 11-digit mobile number.","err");
  const data={name,dept:$("#efDept").value,role,salary,status:$("#efStatus").value,email,phone,
   joinDate:$("#efJoin").value||todayStr(),leaveBalance:Math.max(0,Number($("#efLeave").value)||0)};
  if(emp){Object.assign(emp,data);toast(name+"'s record updated.","ok");}
  else{D.employees.push({id:"emp"+Date.now(),attendanceRate:100,...data});
   D.attendance[D.employees[D.employees.length-1].id]={status:"Present",checkIn:"9:02 AM"};
   notify(D,name+" joined "+data.dept+".");toast(name+" added to the team. Welcome aboard!","ok");}
  saveData(D);closeModal();renderApp();});
}
function empDetail(e){
 modal(`<div style="display:flex;gap:16px;align-items:center"><div class="avatar" style="width:62px;height:62px;font-size:1.3rem">${initials(e.name)}</div>
 <div><h3 style="margin:0">${esc(e.name)}</h3><p style="color:var(--muted);margin:2px 0">${esc(e.role)} · ${esc(e.dept)}</p>${statusPill(e.status)}</div></div>
 <div style="margin-top:18px">
  <div class="mini-row"><span>Monthly salary</span><b>${fmt(e.salary)}</b></div>
  <div class="mini-row"><span>Estimated net pay</span><b>${fmt(payrollEntry(e,0).net)}</b></div>
  <div class="mini-row"><span>Email</span><b>${esc(e.email)}</b></div>
  <div class="mini-row"><span>Mobile</span><b>${esc(e.phone)}</b></div>
  <div class="mini-row"><span>Joined</span><b>${prettyDate(e.joinDate)}</b></div>
  <div class="mini-row"><span>Leave balance</span><b>${e.leaveBalance} days</b></div>
  <div class="mini-row"><span>Attendance (last 90 days)</span><b>${e.attendanceRate}%</b></div>
 </div>
 <div style="display:flex;gap:10px;margin-top:20px">
  <button class="btn" style="flex:1" id="detailEdit">Edit record</button>
  <button class="btn ghost" style="flex:1" onclick="closeModal()">Close</button></div>`);
 $("#detailEdit").onclick=()=>empForm(e);
}
function renderPayroll(){
 const runs=[...D.runs].sort((a,b)=>a.month<b.month?1:-1);
 $("#runList").innerHTML=runs.length?runs.map(r=>`
  <div class="emp-row"><div class="grow"><b>${esc(r.label)} payroll</b>
   <small>${r.headcount} employees · gross ${fmt(r.totalGross)} · deductions ${fmt(r.totalDed)}${r.paidOn?" · paid "+prettyDate(r.paidOn):""}</small></div>
   <b>${fmt(r.totalNet)}</b>${statusPill(r.status)}
   <button class="btn ghost sm" data-run-view="${r.id}">Payslips</button>
   <button class="btn ghost sm" data-run-csv="${r.id}">CSV</button></div>`).join("")
  :`<p style="color:var(--muted)">No payroll runs yet. Run your first one above.</p>`;
}
let draftRun=null;
function renderDraft(){
 const box=$("#draftBox");if(!draftRun){box.innerHTML="";return;}
 box.innerHTML=`<h3 style="margin-top:24px">Review — ${esc(draftRun.label)}</h3>
 <p style="color:var(--muted)">${draftRun.headcount} employees · Gross <b>${fmt(draftRun.totalGross)}</b> ·
  Tax + provident fund <b>${fmt(draftRun.totalDed)}</b> · Net to pay <b>${fmt(draftRun.totalNet)}</b></p>
 <div class="table-wrap"><table><thead><tr><th>Employee</th><th>Basic</th><th>Allowance</th><th>Gross</th><th>Tax</th><th>Provident fund</th><th>Net pay</th></tr></thead>
 <tbody>${draftRun.entries.map(en=>`<tr><td><b>${esc(en.name)}</b><br><small style="color:var(--muted)">${esc(en.role)}</small></td>
  <td>${fmt(en.basic)}</td><td>${fmt(en.allowance)}</td><td>${fmt(en.gross)}</td><td>${fmt(en.tax)}</td><td>${fmt(en.pf)}</td><td><b>${fmt(en.net)}</b></td></tr>`).join("")}</tbody></table></div>
 <div style="display:flex;gap:10px;margin-top:18px;flex-wrap:wrap">
  <button class="btn amber" id="approveRunBtn">✓ Approve &amp; pay ${fmt(draftRun.totalNet)}</button>
  <button class="btn ghost" id="discardRunBtn">Discard draft</button></div>`;
 $("#discardRunBtn").onclick=()=>{draftRun=null;renderDraft();toast("Draft discarded. Nothing was paid.");};
 $("#approveRunBtn").onclick=()=>{
  draftRun.status="Paid";draftRun.paidOn=todayStr();
  D.runs=D.runs.filter(r=>r.month!==draftRun.month);D.runs.push(draftRun);
  notify(D,draftRun.label+" payroll approved — "+fmt(draftRun.totalNet)+" to "+draftRun.headcount+" employees.");
  D.announcements.unshift({id:"an"+Date.now(),title:draftRun.label+" salaries are on the way",
   body:"Payroll for "+draftRun.label+" has been approved. Salaries land in bank accounts today and payslips are in your PayNest profile.",
   date:todayStr(),author:currentUser().name});
  const label=draftRun.label,net=draftRun.totalNet;draftRun=null;
  saveData(D);renderApp();
  modal(`<div class="success-ic">💸</div><h3 style="text-align:center">${esc(label)} payroll paid</h3>
  <p style="text-align:center;color:var(--muted)">${fmt(net)} sent to your team. Payslips are ready under Payroll history.</p>
  <button class="btn" style="width:100%" onclick="closeModal()">Done</button>`);};
}
function payslipModal(run,entry){
 modal(`<div class="payslip">
 <div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap">
  <div><b style="font-family:Georgia,serif;font-size:1.25rem">${esc(D.company.name)}</b>
  <p class="small" style="margin:2px 0">${esc(D.company.address)}</p></div>
  <span class="pill plum">Payslip · ${esc(run.label)}</span></div>
 <hr style="border:0;border-top:1px solid var(--line);margin:16px 0">
 <div class="mini-row"><span>Employee</span><b>${esc(entry.name)}</b></div>
 <div class="mini-row"><span>Role</span><b>${esc(entry.role)} · ${esc(entry.dept)}</b></div>
 <div class="mini-row"><span>Basic salary</span><b>${fmt(entry.basic)}</b></div>
 <div class="mini-row"><span>Allowance</span><b>${fmt(entry.allowance)}</b></div>
 <div class="mini-row"><span>Gross pay</span><b>${fmt(entry.gross)}</b></div>
 <div class="mini-row"><span>Income tax</span><b>− ${fmt(entry.tax)}</b></div>
 <div class="mini-row"><span>Provident fund (5%)</span><b>− ${fmt(entry.pf)}</b></div>
 <div class="mini-row" style="font-size:1.12rem"><span>Net pay</span><b>${fmt(entry.net)}</b></div>
 <p class="small">Paid on ${run.paidOn?prettyDate(run.paidOn):"—"} by bank transfer. Employer provident fund contribution: ${fmt(entry.pf)}.</p></div>
 <div style="display:flex;gap:10px;margin-top:18px">
  <button class="btn" style="flex:1" onclick="window.print()">🖨 Print payslip</button>
  <button class="btn ghost" style="flex:1" onclick="closeModal()">Close</button></div>`);
}
function runDetail(run){
 modal(`<h3>${esc(run.label)} — payslips</h3>
 <p style="color:var(--muted)">${run.headcount} employees · net ${fmt(run.totalNet)} · ${esc(run.status)}${run.paidOn?" on "+prettyDate(run.paidOn):""}</p>
 <div style="max-height:52vh;overflow:auto">${run.entries.map((en,i)=>`
  <div class="emp-row"><div class="avatar">${initials(en.name)}</div>
   <div class="grow"><b>${esc(en.name)}</b><small>${esc(en.role)} · gross ${fmt(en.gross)}</small></div>
   <b>${fmt(en.net)}</b><button class="btn ghost sm" data-payslip="${i}">Payslip</button></div>`).join("")}</div>
 <button class="btn ghost" style="width:100%;margin-top:16px" onclick="closeModal()">Close</button>`);
 $$("[data-payslip]").forEach(b=>b.onclick=()=>payslipModal(run,run.entries[Number(b.dataset.payslip)]));
}
function downloadCsv(name,rows){
 const csv=rows.map(r=>r.map(x=>'"'+String(x).replace(/"/g,'""')+'"').join(",")).join("\n");
 const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));
 a.download=name;a.click();URL.revokeObjectURL(a.href);
}
function renderAttendance(){
 const att=D.attendance;
 const counts={Present:0,Late:0,Absent:0,"On leave":0};
 activeEmps().forEach(e=>{const s=(att[e.id]||{}).status||"Present";counts[s]=(counts[s]||0)+1;});
 $("#attSummary").innerHTML=Object.entries(counts).map(([k,v])=>
  `<div class="card kpi"><b>${v}</b><span>${k} today</span></div>`).join("");
 $("#attList").innerHTML=activeEmps().map(e=>{const a=att[e.id]||{status:"Present",checkIn:"9:02 AM"};return `
  <div class="emp-row"><div class="avatar">${initials(e.name)}</div>
   <div class="grow"><b>${esc(e.name)}</b><small>${esc(e.dept)} · check-in ${esc(a.checkIn)} · 90-day rate ${e.attendanceRate}%</small></div>
   ${statusPill(a.status)}
   <select data-att="${e.id}" style="width:auto;margin:0" aria-label="Mark attendance for ${esc(e.name)}">
    ${["Present","Late","Absent","On leave"].map(s=>`<option ${s===a.status?"selected":""}>${s}</option>`).join("")}
   </select></div>`;}).join("");
 $$("[data-att]").forEach(sel=>sel.onchange=()=>{
  const e=D.employees.find(x=>x.id===sel.dataset.att);
  D.attendance[e.id]={status:sel.value,checkIn:sel.value==="Present"?"9:04 AM":sel.value==="Late"?"9:37 AM":"—"};
  saveData(D);renderApp();toast(e.name+" marked "+sel.value.toLowerCase()+" for today.","ok");});
 const deptAvg=DEPTS.map(d=>{const es=D.employees.filter(e=>e.dept===d);
  return es.length?{d,avg:Math.round(es.reduce((a,e)=>a+e.attendanceRate,0)/es.length)}:null;}).filter(Boolean);
 $("#attMonth").innerHTML=deptAvg.map(x=>`<div class="dept-bar"><span>${esc(x.d)}</span>
  <span class="bar"><i style="width:${x.avg}%"></i></span><b>${x.avg}%</b></div>`).join("")
  +`<p class="small">Average attendance by department, last 90 days.</p>`;
}
function decideLeave(id,decision){
 const l=D.leave.find(x=>x.id===id);if(!l||l.status!=="Pending")return;
 l.status=decision;
 const emp=D.employees.find(e=>e.id===l.empId);
 if(decision==="Approved"&&emp){emp.leaveBalance=Math.max(0,emp.leaveBalance-l.days);
  if(l.from<=todayStr()&&l.to>=todayStr()){emp.status="On leave";D.attendance[emp.id]={status:"On leave",checkIn:"—"};}}
 notify(D,l.name+"'s "+l.type.toLowerCase()+" was "+decision.toLowerCase()+".");
 saveData(D);renderApp();
 toast(l.name+"'s leave "+decision.toLowerCase()+". They have been notified.",decision==="Approved"?"ok":"");
}
function renderLeave(){
 const f=$("#leaveFilter").value;
 const list=D.leave.filter(l=>!f||l.status===f);
 $("#leaveList").innerHTML=list.length?list.map(l=>`
  <div class="emp-row"><div class="avatar">${initials(l.name)}</div>
   <div class="grow"><b>${esc(l.name)} — ${esc(l.type)}</b>
   <small>${prettyDate(l.from)} → ${prettyDate(l.to)} · ${l.days} day${l.days>1?"s":""} · “${esc(l.reason)}”</small></div>
   ${statusPill(l.status)}
   ${l.status==="Pending"?`<button class="btn sm" data-leave-approve="${l.id}">Approve</button>
   <button class="btn ghost sm" data-leave-reject="${l.id}">Reject</button>`:""}</div>`).join("")
  :`<p style="color:var(--muted)">No ${esc(f.toLowerCase())} leave requests.</p>`;
 const sel=$("#lvEmployee");
 if(sel){const cur=sel.value;
  sel.innerHTML=activeEmps().map(e=>`<option value="${e.id}">${esc(e.name)} (${e.leaveBalance} days left)</option>`).join("");
  if(cur)sel.value=cur;}
 $("#balanceList").innerHTML=[...activeEmps()].sort((a,b)=>a.leaveBalance-b.leaveBalance).slice(0,8).map(e=>`
  <div class="mini-row"><span>${esc(e.name)}</span><b>${e.leaveBalance} days</b></div>`).join("")
  +`<p class="small">Lowest balances first — time for a holiday nudge.</p>`;
}
function renderAnnouncements(){
 $("#annList").innerHTML=D.announcements.map(a=>`
  <div class="card" style="margin-bottom:16px"><div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap">
  <h3>${esc(a.title)}</h3><span class="pill plum">${prettyDate(a.date)}</span></div>
  <p>${esc(a.body)}</p><p class="small">Posted by ${esc(a.author)}</p></div>`).join("")
  ||`<p style="color:var(--muted)">No announcements yet. Post the first one.</p>`;
}
function renderSettings(){
 const u=currentUser(),plan=PLANS.find(p=>p.id===D.company.plan)||PLANS[1];
 $("#companyNameOut").textContent=D.company.name;
 $("#planOut").innerHTML=`<b>${esc(plan.name)} plan</b> · ${fmt(plan.monthly)} per employee/month · ${activeEmps().length} seats = <b>${fmt(plan.monthly*activeEmps().length)}/month</b>`;
 $("#coName").value=D.company.name;$("#coIndustry").value=D.company.industry;
 $("#coAddress").value=D.company.address;$("#coPayday").value=D.company.payday;$("#coPlan").value=D.company.plan;
 $("#pfName").value=u.name;$("#pfPhone").value=u.phone;$("#pfEmail").value=u.email;
 const labels={emailPayslips:["Email payslips","Send each employee their payslip when payroll is approved"],
  leaveAlerts:["Leave alerts","Notify managers the moment a leave request arrives"],
  attendanceReminders:["Attendance reminders","Nudge anyone who has not checked in by 9:30 AM"],
  weeklyDigest:["Weekly people digest","Headcount, leave and hiring summary every Sunday"]};
 $("#prefList").innerHTML=Object.entries(labels).map(([k,v])=>`
  <div class="switch-row"><div><b>${v[0]}</b><br><small style="color:var(--muted)">${v[1]}</small></div>
  <button class="toggle ${D.settings[k]?"on":""}" data-setting="${k}" aria-label="Toggle ${v[0]}"></button></div>`).join("");
 $$("[data-setting]").forEach(b=>b.onclick=()=>{const k=b.dataset.setting;
  D.settings[k]=!D.settings[k];saveData(D);renderSettings();
  toast(labels[k][0]+" turned "+(D.settings[k]?"on":"off")+".");});
}
function renderApp(){
 renderOverview();renderEmployees();renderPayroll();renderDraft();
 renderAttendance();renderLeave();renderAnnouncements();renderSettings();
 $$("[data-leave-approve]").forEach(b=>b.onclick=()=>decideLeave(b.dataset.leaveApprove,"Approved"));
 $$("[data-leave-reject]").forEach(b=>b.onclick=()=>decideLeave(b.dataset.leaveReject,"Rejected"));
 $$("[data-emp-view]").forEach(b=>b.onclick=()=>empDetail(D.employees.find(e=>e.id===b.dataset.empView)));
 $$("[data-emp-edit]").forEach(b=>b.onclick=()=>empForm(D.employees.find(e=>e.id===b.dataset.empEdit)));
 $$("[data-emp-del]").forEach(b=>b.onclick=()=>{
  const e=D.employees.find(x=>x.id===b.dataset.empDel);
  modal(`<h3>Remove ${esc(e.name)}?</h3><p style="color:var(--muted)">Their record leaves the directory and future payroll runs. Past payslips stay in payroll history.</p>
  <div style="display:flex;gap:10px"><button class="btn danger" id="confirmDel" style="flex:1">Yes, remove</button>
  <button class="btn ghost" onclick="closeModal()" style="flex:1">Cancel</button></div>`);
  $("#confirmDel").onclick=()=>{D.employees=D.employees.filter(x=>x.id!==e.id);
   delete D.attendance[e.id];saveData(D);closeModal();renderApp();toast(e.name+" removed from the directory.");};});
 $$("[data-run-view]").forEach(b=>b.onclick=()=>runDetail(D.runs.find(r=>r.id===b.dataset.runView)));
 $$("[data-run-csv]").forEach(b=>b.onclick=()=>{const r=D.runs.find(x=>x.id===b.dataset.runCsv);
  downloadCsv("paynest-"+r.month+"-payroll.csv",
   [["Employee","Department","Role","Basic","Allowance","Gross","Tax","Provident fund","Net pay"],
    ...r.entries.map(en=>[en.name,en.dept,en.role,en.basic,en.allowance,en.gross,en.tax,en.pf,en.net])]);
  toast(r.label+" payroll downloaded as CSV.","ok");});
 $$("[data-candidate]").forEach(b=>b.onclick=()=>{
  const c=D.candidates.find(x=>x.id===b.dataset.candidate);
  const stages=["Applied","Screening","Interview","Offer","Hired"];
  c.stage=stages[stages.indexOf(c.stage)+1];
  if(c.stage==="Hired"){D.employees.push({id:"emp"+Date.now(),name:c.name,dept:"Operations",role:c.role,
    salary:60000,status:"Probation",joinDate:todayStr(),leaveBalance:20,attendanceRate:100,
    email:c.name.toLowerCase().replace(/\s+/g,".")+"@nirbhar.example",phone:"01712345678"});
   notify(D,c.name+" was hired as "+c.role+" and added to the directory.");}
  saveData(D);renderApp();toast(c.name+" moved to "+c.stage+".","ok");});
}
function initDashboard(){
 const u=ensureWorkspace();renderChrome();D=getData();
 if(D.attendanceDate!==todayStr()){/* keep today's marks across reloads; a new day keeps last marks until edited */}
 $("#wsTitle").textContent=D.company.name;
 $("#wsSub").textContent="Assalamu alaikum, "+u.name.split(" ")[0]+" — here is your people operations at a glance.";
 const tabs=$$("[data-tab]");
 function showTab(name){tabs.forEach(b=>b.classList.toggle("active",b.dataset.tab===name));
  $$(".tab-panel").forEach(p=>p.classList.toggle("active",p.id==="tab-"+name));
  history.replaceState(null,"","dashboard.html?tab="+name);}
 tabs.forEach(b=>b.onclick=()=>showTab(b.dataset.tab));
 const wanted=new URLSearchParams(location.search).get("tab");
 showTab(["overview","employees","payroll","attendance","leave","announcements","settings"].includes(wanted)?wanted:"overview");
 // employees tools
 ["empSearch","empDept","empStatus","empSort"].forEach(id=>
  document.getElementById(id).addEventListener("input",()=>{renderEmployees();renderAppBindingsOnly();}));
 $("#addEmpBtn").onclick=()=>empForm(null);
 $("#empCsvBtn").onclick=()=>{downloadCsv("paynest-employees.csv",
   [["Name","Department","Role","Monthly salary","Status","Email","Mobile","Joined","Leave balance"],
    ...D.employees.map(e=>[e.name,e.dept,e.role,e.salary,e.status,e.email,e.phone,e.joinDate,e.leaveBalance])]);
  toast("Employee directory downloaded as CSV.","ok");};
 // payroll run builder
 const monthInput=$("#runMonth");monthInput.value=todayStr().slice(0,7);
 $("#buildRunBtn").onclick=()=>{
  const month=monthInput.value,allowance=Math.max(0,Number($("#runAllowance").value)||0);
  if(!/^\d{4}-\d{2}$/.test(month))return toast("Choose a payroll month first.","err");
  if(D.runs.some(r=>r.month===month&&r.status==="Paid"))
   return toast(monthLabel(month)+" payroll is already paid. Pick another month.","err");
  draftRun=makeRun(month,D.employees,allowance,"Draft");
  renderDraft();toast(monthLabel(month)+" draft ready — review every line, then approve.","ok");
  $("#draftBox").scrollIntoView({behavior:"smooth"});};
 // leave
 $("#leaveFilter").addEventListener("input",()=>{renderLeave();renderAppBindingsOnly();});
 $("#leaveForm").addEventListener("submit",e=>{e.preventDefault();
  const emp=D.employees.find(x=>x.id===$("#lvEmployee").value);
  const type=$("#lvType").value,from=$("#lvFrom").value,to=$("#lvTo").value,reason=$("#lvReason").value.trim();
  if(!emp)return toast("Choose an employee.","err");
  if(!from||!to)return toast("Choose the leave dates.","err");
  if(to<from)return toast("The end date is before the start date.","err");
  if(reason.length<4)return toast("Add a short reason for the request.","err");
  const days=Math.round((new Date(to)-new Date(from))/86400000)+1;
  if(type!=="Unpaid leave"&&days>emp.leaveBalance)
   return toast(emp.name+" has "+emp.leaveBalance+" days left — this request is "+days+" days.","err");
  D.leave.unshift({id:"lv"+Date.now(),empId:emp.id,name:emp.name,type,from,to,days,reason,status:"Pending",applied:todayStr()});
  notify(D,emp.name+" requested "+days+" day(s) of "+type.toLowerCase()+".");
  saveData(D);e.target.reset();$("#lvEmployee").innerHTML="";renderApp();
  toast("Leave request sent for "+emp.name+" ("+days+" day"+(days>1?"s":"")+"). A manager can approve it above.","ok");});
 // announcements
 $("#annForm").addEventListener("submit",e=>{e.preventDefault();
  const title=$("#anTitle").value.trim(),body=$("#anBody").value.trim();
  if(title.length<4)return toast("Give the announcement a clear title.","err");
  if(body.length<10)return toast("Write a little more detail for the team.","err");
  D.announcements.unshift({id:"an"+Date.now(),title,body,date:todayStr(),author:u.name});
  notify(D,"Announcement posted: "+title);saveData(D);e.target.reset();renderApp();
  toast("Announcement posted to the whole team.","ok");});
 // settings
 $("#companyForm").addEventListener("submit",e=>{e.preventDefault();
  const name=$("#coName").value.trim(),payday=Number($("#coPayday").value);
  if(name.length<2)return toast("Enter your company name.","err");
  if(!(payday>=1&&payday<=28))return toast("Payday must be between the 1st and 28th.","err");
  D.company={name,industry:$("#coIndustry").value.trim(),address:$("#coAddress").value.trim(),
   payday,plan:$("#coPlan").value};
  const list=users(),me=list.find(x=>x.email===u.email);me.company=name;me.plan=D.company.plan;
  store.set("pn_users",list);saveData(D);$("#wsTitle").textContent=name;renderApp();
  toast("Company profile saved.","ok");});
 $("#profileForm").addEventListener("submit",e=>{e.preventDefault();
  const name=$("#pfName").value.trim(),phone=$("#pfPhone").value.trim();
  if(name.length<3)return toast("Enter your full name.","err");
  if(!/^01[3-9]\d{8}$/.test(phone))return toast("Enter a valid 11-digit mobile number.","err");
  const list=users(),me=list.find(x=>x.email===u.email);me.name=name;me.phone=phone;
  store.set("pn_users",list);renderChrome();renderApp();toast("Your profile updated.","ok");});
 $("#passwordForm").addEventListener("submit",e=>{e.preventDefault();
  const old=$("#pwOld").value,pw=$("#pwNew").value,pw2=$("#pwNew2").value;
  const list=users(),me=list.find(x=>x.email===u.email);
  if(!me.guest&&me.pwHash!==hashPw(old,me.salt))return toast("Current password is incorrect.","err");
  if(pw.length<8)return toast("New password must be at least 8 characters.","err");
  if(pw!==pw2)return toast("New passwords do not match.","err");
  me.salt=Math.random().toString(36).slice(2,12);me.pwHash=hashPw(pw,me.salt);delete me.guest;
  store.set("pn_users",list);e.target.reset();toast("Password changed successfully.","ok");});
 $("#logoutBtn").onclick=()=>{store.set("pn_session",null);
  toast("Logged out. Your workspace data stays saved on this device.","ok");
  setTimeout(()=>location.href="index.html",700);};
 $("#resetBtn").onclick=()=>modal(`<h3>Reset workspace data?</h3>
  <p style="color:var(--muted)">Employees, payroll runs, attendance and leave on this device go back to the starting workspace. Your login stays the same.</p>
  <div style="display:flex;gap:10px"><button class="btn danger" id="confirmReset" style="flex:1">Yes, reset</button>
  <button class="btn ghost" onclick="closeModal()" style="flex:1">Cancel</button></div>`);
 document.addEventListener("click",e=>{if(e.target.id==="confirmReset"){
  D=seedData(D.company.name);draftRun=null;saveData(D);closeModal();
  $("#lvEmployee").innerHTML="";renderApp();toast("Workspace reset to a fresh start.","ok");}});
 renderApp();
}
function renderAppBindingsOnly(){
 $$("[data-leave-approve]").forEach(b=>b.onclick=()=>decideLeave(b.dataset.leaveApprove,"Approved"));
 $$("[data-leave-reject]").forEach(b=>b.onclick=()=>decideLeave(b.dataset.leaveReject,"Rejected"));
 $$("[data-emp-view]").forEach(b=>b.onclick=()=>empDetail(D.employees.find(e=>e.id===b.dataset.empView)));
 $$("[data-emp-edit]").forEach(b=>b.onclick=()=>empForm(D.employees.find(e=>e.id===b.dataset.empEdit)));
 $$("[data-emp-del]").forEach(b=>b.onclick=()=>{
  const e=D.employees.find(x=>x.id===b.dataset.empDel);
  modal(`<h3>Remove ${esc(e.name)}?</h3><p style="color:var(--muted)">Their record leaves the directory and future payroll runs. Past payslips stay in payroll history.</p>
  <div style="display:flex;gap:10px"><button class="btn danger" id="confirmDel" style="flex:1">Yes, remove</button>
  <button class="btn ghost" onclick="closeModal()" style="flex:1">Cancel</button></div>`);
  $("#confirmDel").onclick=()=>{D.employees=D.employees.filter(x=>x.id!==e.id);
   delete D.attendance[e.id];saveData(D);closeModal();renderApp();toast(e.name+" removed from the directory.");};});
}

document.addEventListener("DOMContentLoaded",()=>{
 applyTheme();renderChrome();
 const page=location.pathname.split("/").pop()||"index.html";
 if(page==="index.html"||page==="")initHome();
 if(page==="features.html")initFeatures();
 if(page==="pricing.html")initPricing();
 if(page==="signup.html")initSignup();
 if(page==="login.html")initLogin();
 if(page==="forgot.html")initForgot();
 if(page==="faq.html"||page==="index.html"||page===""||page==="pricing.html")initFaq();
 if(page==="contact.html")initContact();
 if(page==="dashboard.html")initDashboard();
});
