// FloodReady Yeronga Google Sheets backend.
// Paste your spreadsheet ID below, run setupSheet(), then deploy as a Web App.
const SPREADSHEET_ID = "PASTE_YOUR_GOOGLE_SHEET_ID_HERE";
const SHEET_NAME = "CommunityReports";
const CATEGORIES = ["Rising water","Road condition","Evacuation information","Help requested","General update"];
const MAX_ROWS = 100;

function setupSheet(){
  const ss=SpreadsheetApp.openById(SPREADSHEET_ID);
  let sheet=ss.getSheetByName(SHEET_NAME);
  if(!sheet)sheet=ss.insertSheet(SHEET_NAME);
  if(sheet.getLastRow()===0){
    sheet.appendRow(["Timestamp","Category","General location","Message"]);
    sheet.setFrozenRows(1);sheet.getRange(1,1,1,4).setFontWeight("bold");
  }
  return "CommunityReports sheet ready.";
}
function doGet(e){
  if(!e||!e.parameter||e.parameter.action!=="list")return output({ok:true,message:"FloodReady community reports"});
  const data={ok:true,reports:readReports()};
  const cb=e.parameter.callback||"";
  if(cb&&/^[A-Za-z_$][0-9A-Za-z_$]{0,60}$/.test(cb))
    return ContentService.createTextOutput(cb+"("+JSON.stringify(data)+");").setMimeType(ContentService.MimeType.JAVASCRIPT);
  return output(data);
}
function doPost(e){
  try{
    const p=e&&e.parameter?e.parameter:{};
    if(String(p.website||"").trim())return output({ok:false,message:"Rejected"});
    const category=clean(p.category,40),location=clean(p.location,80),message=clean(p.message,500);
    if(!CATEGORIES.includes(category)||!location||!message)return output({ok:false,message:"Invalid fields"});
    const lock=LockService.getScriptLock();lock.waitLock(10000);
    try{getSheet().appendRow([new Date(),category,location,message]);}finally{lock.releaseLock();}
    return output({ok:true,message:"Saved"});
  }catch(err){console.error(err);return output({ok:false,message:"Could not save"});}
}
function readReports(){
  const s=getSheet(),last=s.getLastRow();if(last<2)return [];
  const first=Math.max(2,last-MAX_ROWS+1);
  return s.getRange(first,1,last-first+1,4).getValues().reverse().map(r=>({
    timestamp:r[0] instanceof Date?r[0].toISOString():String(r[0]||""),
    category:String(r[1]||""),location:String(r[2]||""),message:String(r[3]||"")
  }));
}
function getSheet(){
  if(!SPREADSHEET_ID||SPREADSHEET_ID.indexOf("PASTE_")===0)throw new Error("Set SPREADSHEET_ID");
  const s=SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(SHEET_NAME);
  if(!s)throw new Error("Run setupSheet() first");return s;
}
function clean(v,max){return String(v||"").replace(/[<>]/g,"").replace(/\\s+/g," ").trim().slice(0,max);}
function output(obj){return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);}
