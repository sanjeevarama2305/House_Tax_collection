const $ = id => document.getElementById(id);
const store = (key, value) => localStorage.setItem(key, JSON.stringify(value));
const read = key => { try { return JSON.parse(localStorage.getItem(key) || "[]"); } catch { return []; } };
const money = n => new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR"}).format(n);
let role = "citizen", currentUser = null, currentProperty = null, selectedProvider = "";
let users = read("nexoraUsers"), properties = read("nexoraProperties"), payments = read("nexoraPayments");

function setRole(next) {
  role = next;
  document.querySelectorAll(".auth-tab").forEach(b => b.classList.toggle("selected", b.dataset.role === role));
  $("authTitle").textContent = role === "citizen" ? "Welcome back" : "Municipal office access";
  $("authSubtitle").textContent = role === "citizen" ? "Sign in to access your property tax account." : "Sign in with your authorized office credentials.";
  $("registerPrompt").classList.toggle("hidden", role !== "citizen");
  $("registerForm").classList.add("hidden");
  $("loginForm").classList.remove("hidden");
  $("authNote").textContent = role === "citizen" ? "Your account is for accessing your own property tax services." : "Office access is restricted to authorized municipal personnel.";
}
document.querySelectorAll(".auth-tab").forEach(b => b.addEventListener("click", () => setRole(b.dataset.role)));
$("showRegister").addEventListener("click", () => { $("loginForm").classList.add("hidden"); $("registerForm").classList.remove("hidden"); });
$("showLogin").addEventListener("click", () => { $("registerForm").classList.add("hidden"); $("loginForm").classList.remove("hidden"); });

$("registerForm").addEventListener("submit", e => {
  e.preventDefault();
  const name = $("newName").value.trim(), username = $("newUsername").value.trim(), password = $("newPassword").value;
  if (!name || username.length < 3 || password.length < 6) return alert("Enter a name, a username of at least 3 characters and a password of at least 6 characters.");
  if (users.some(u => u.username.toLowerCase() === username.toLowerCase())) return alert("That username is already registered.");
  users.push({name, username, password});
  store("nexoraUsers", users);
  alert("Account created. You can now sign in.");
  $("registerForm").reset(); $("registerForm").classList.add("hidden"); $("loginForm").classList.remove("hidden");
  $("username").value = username;
});

$("loginForm").addEventListener("submit", e => {
  e.preventDefault();
  const username = $("username").value.trim(), password = $("password").value;
  if (role === "officer") {
    // Prototype-only local credentials. Replace with server-side authentication before deployment.
    if (username !== "officer" || password !== "Office@123") return alert("Invalid office username or password.");
    currentUser = {name:"Municipal Officer", username, role:"officer"};
    showView("officerView"); renderOfficer();
    return;
  }
  const user = users.find(u => u.username.toLowerCase() === username.toLowerCase() && u.password === password);
  if (!user) return alert("Invalid username or password. Register first if you are a new citizen.");
  currentUser = {...user, role:"citizen"};
  showView("citizenView"); $("citizenName").textContent = user.name.split(" ")[0]; renderCitizen();
});

function showView(viewId) {
  ["authView","citizenView","officerView"].forEach(id => $(id).classList.toggle("hidden", id !== viewId));
  $("mainNav").classList.toggle("hidden", viewId !== "citizenView");
  $("logoutBtn").classList.toggle("hidden", viewId === "authView");
  window.scrollTo({top:0,behavior:"smooth"});
}
$("logoutBtn").addEventListener("click", () => { currentUser = null; currentProperty = null; selectedProvider = ""; showView("authView"); $("loginForm").reset(); });

function userProperties() { return properties.filter(p => p.username === currentUser.username); }
function renderCitizen() {
  const mine = userProperties();
  $("propertyCount").textContent = mine.length;
  $("paymentCount").textContent = payments.filter(p => p.username === currentUser.username).length;
  $("estimatedTotal").textContent = mine.length ? money(mine[mine.length-1].tax) : money(0);
  $("citizenRecords").innerHTML = mine.length ? mine.map(p => `<div class="record"><div><strong>${esc(p.owner)} · ${esc(p.id)}</strong><small>${esc(p.address)} · ${p.area} sq. ft.</small></div><div><strong>${money(p.tax)}</strong><small>Tax assessment</small></div></div>`).join("") : '<p class="empty-state">No property records available. Submit your property details to begin.</p>';
}
function renderOfficer() {
  $("officerPropertyCount").textContent = properties.length;
  $("officerTaxTotal").textContent = money(properties.reduce((s,p)=>s+p.tax,0));
  $("officerPaymentCount").textContent = payments.length;
  $("officerProperties").innerHTML = properties.length ? properties.map(p=>`<div class="record"><div><strong>${esc(p.owner)} · ${esc(p.id)}</strong><small>${esc(p.address)} · Account: ${esc(p.username)}</small></div><div><strong>${money(p.tax)}</strong><small>${p.area} sq. ft.</small></div></div>`).join("") : '<p class="empty-state">No property submissions are available in this browser.</p>';
  $("officerPayments").innerHTML = payments.length ? payments.map(p=>`<div class="record"><div><strong>${esc(p.receipt)} · ${esc(p.propertyId)}</strong><small>${esc(p.owner)} · ${esc(p.provider)} · ${esc(p.date)}</small></div><div><span class="status">${esc(p.status)}</span><br><small>${money(p.amount)}</small></div></div>`).join("") : '<p class="empty-state">No payment transactions are recorded.</p>';
}
function esc(v) { return String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }

$("propertyForm").addEventListener("submit", e => {
  e.preventDefault();
  const owner=$("ownerName").value.trim(), id=$("propertyId").value.trim(), address=$("address").value.trim(), area=Number($("area").value), rate=Number($("rate").value);
  if (!owner || !id || !address || area<=0 || rate<=0) return alert("Please enter valid property details.");
  const tax=area*rate;
  currentProperty={owner,id,address,area,rate,tax,username:currentUser.username};
  const idx=properties.findIndex(p=>p.username===currentUser.username && p.id.toLowerCase()===id.toLowerCase());
  if(idx>=0) properties[idx]=currentProperty; else properties.push(currentProperty);
  store("nexoraProperties",properties);
  $("taxAmount").textContent=money(tax); $("payAmount").textContent=money(tax);
  $("taxBasis").textContent=`${area.toLocaleString("en-IN")} sq. ft. × ${money(rate)} per sq. ft.`;
  $("assessmentStatus").textContent="Assessment prepared"; $("assessmentProperty").textContent=id;
  $("goPayment").disabled=false; $("payButton").disabled=false;
  renderCitizen();
});
$("goPayment").addEventListener("click",()=> $("payment").scrollIntoView({behavior:"smooth"}));
document.querySelectorAll(".pay-option").forEach(btn=>btn.addEventListener("click",()=>{
  selectedProvider=btn.dataset.provider;
  document.querySelectorAll(".pay-option").forEach(b=>b.classList.toggle("selected",b===btn));
  $("gatewayNote").textContent=`${selectedProvider} selected. A verified municipal payment gateway must be connected before you can continue.`;
}));
$("payButton").addEventListener("click",()=>{
  if(!currentProperty) return;
  if(!selectedProvider) return alert("Please select Google Pay or PhonePe.");
  alert(`${selectedProvider} has been selected. Live payment cannot start until the municipality's authorized payment gateway is integrated. No payment has been made or recorded.`);
});

refreshAuthDefaults();
function refreshAuthDefaults() { setRole("citizen"); }
