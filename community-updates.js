// Paste your deployed Apps Script Web App URL ending in /exec.
const APPS_SCRIPT_URL = "PASTE_YOUR_APPS_SCRIPT_WEB_APP_URL_HERE";
const form = document.getElementById("updateForm");
const statusBox = document.getElementById("formStatus");
const listBox = document.getElementById("updatesList");
const filter = document.getElementById("filterCategory");
const submitButton = document.getElementById("submitButton");
let reports = [];

function ready(){return APPS_SCRIPT_URL.startsWith("https://script.google.com/macros/s/") && APPS_SCRIPT_URL.endsWith("/exec");}
function el(tag, cls, value){const n=document.createElement(tag);if(cls)n.className=cls;n.textContent=value??"";return n;}
function dateText(value){const d=new Date(value);return isNaN(d)? "Date unavailable":d.toLocaleString("en-AU",{dateStyle:"medium",timeStyle:"short"});}
function render(){
  listBox.replaceChildren();
  const shown=filter.value==="All"?reports:reports.filter(r=>r.category===filter.value);
  if(!shown.length){listBox.append(el("p","empty","No community reports to show."));return;}
  shown.forEach(r=>{
    const card=el("article","report","");
    const top=document.createElement("div");top.className="form-footer";
    top.append(el("span","tag",r.category));top.append(el("span","date",dateText(r.timestamp)));
    card.append(top,el("p","",r.location),el("p","",r.message),el("p","date","Resident-submitted · Not verified"));
    listBox.append(card);
  });
}
// JSONP is used for GET because Apps Script web apps can trigger browser CORS restrictions.
function loadReports(){
  if(!ready()){listBox.textContent="Setup required: add the Apps Script Web App URL in community-updates.js.";return;}
  listBox.textContent="Loading reports…";
  const callback="floodReadyReportsCallback";
  const old=document.getElementById("reportsJsonp");if(old)old.remove();
  window[callback]=data=>{
    delete window[callback];const s=document.getElementById("reportsJsonp");if(s)s.remove();
    if(!data||!data.ok||!Array.isArray(data.reports)){listBox.textContent="Could not load reports. Check deployment settings.";return;}
    reports=data.reports;render();
  };
  const script=document.createElement("script");script.id="reportsJsonp";
  script.onerror=()=>{delete window[callback];script.remove();listBox.textContent="Connection failed. Check the Apps Script URL and public access setting.";};
  script.src=APPS_SCRIPT_URL+"?action=list&callback="+callback+"&_="+Date.now();document.body.append(script);
}
form.addEventListener("submit",async e=>{
  e.preventDefault();
  if(!ready()){statusBox.textContent="Complete the Apps Script setup before posting.";return;}
  const category=document.getElementById("category").value;
  const location=document.getElementById("location").value.trim();
  const message=document.getElementById("message").value.trim();
  if(!category||!location||!message){statusBox.textContent="Complete all fields.";return;}
  if(location.length>80||message.length>500){statusBox.textContent="Please shorten your entry.";return;}
  if(document.getElementById("website").value.trim()){statusBox.textContent="Submission rejected.";return;}
  submitButton.disabled=true;submitButton.textContent="Posting…";statusBox.textContent="";
  try{
    const body=new URLSearchParams({category,location,message,website:""});
    // no-cors means the browser cannot inspect the response; reload the feed afterwards.
    await fetch(APPS_SCRIPT_URL,{method:"POST",mode:"no-cors",body});
    form.reset();statusBox.textContent="Report sent. Refreshing the feed…";
    setTimeout(loadReports,2500);
  }catch(err){console.error(err);statusBox.textContent="Could not submit. Please try again.";}
  finally{submitButton.disabled=false;submitButton.textContent="Post update";}
});
filter.addEventListener("change",render);
document.getElementById("refreshButton").addEventListener("click",loadReports);
loadReports();
