"use strict";

/* ---------- Quiz ---------- */
const QUESTIONS_PER_ROUND = 10;
let quiz = [], qIndex = 0, selected = null, score = 0, finished = false;
const questionText = $("questionText"), answerList = $("answerList"), quizFeedback = $("quizFeedback"), nextButton = $("nextQuestion"), quizHint = $("quizHint");
function startQuiz(){
  quiz = shuffle(questionBank).slice(0, QUESTIONS_PER_ROUND).map(item => {
    const answers = shuffle(item.a.map((text, index) => ({text, correct: index === item.correct})));
    return {...item, a: answers.map(x => x.text), correct: answers.findIndex(x => x.correct)};
  });
  qIndex = 0; score = 0; finished = false; renderQuestion();
}
function renderQuestion(){
  const item = quiz[qIndex]; selected = null; finished = false;
  $("quizCount").textContent = "QUESTION " + (qIndex + 1) + " OF " + quiz.length;
  $("quizProgress").style.width = (qIndex / quiz.length * 100) + "%";
  questionText.textContent = item.q; answerList.replaceChildren(); quizFeedback.textContent = ""; quizHint.textContent = "Select one answer to continue.";
  const box = $("quizBox"); box.classList.remove("pop"); void box.offsetWidth; box.classList.add("pop");
  item.a.forEach((text, index) => {
    const b = document.createElement("button"); b.type = "button"; b.className = "answer"; b.textContent = text;
    b.addEventListener("click", () => {
      if(selected !== null) return;
      selected = index;
      const ok = index === item.correct; if(ok) score++;
      [...answerList.children].forEach((el, i) => { el.disabled = true; if(i === item.correct) el.classList.add("right"); else if(i === index) el.classList.add("wrong"); });
      quizFeedback.textContent = (ok ? "✓ Correct! " : "Not quite. ") + item.why;
      nextButton.disabled = false; nextButton.textContent = qIndex === quiz.length - 1 ? "See my result →" : "Next question →"; quizHint.textContent = "Score so far: " + score + "/" + (qIndex + 1);
      nextButton.focus({preventScroll:true});
    });
    answerList.append(b);
  });
  nextButton.disabled = true; nextButton.textContent = "Next question →";
}
function showResult(){
  $("quizCount").textContent = "QUIZ COMPLETE"; $("quizProgress").style.width = "100%";
  answerList.replaceChildren(); questionText.textContent = "Your digital safety knowledge check";
  const r = document.createElement("div"); r.className = "result-score"; r.textContent = score + "/" + quiz.length; answerList.append(r);
  const p = document.createElement("p"), pc = score / quiz.length;
  p.textContent = pc === 1 ? "Excellent work! You showed a strong understanding of the safety basics. Keep reviewing your privacy settings." : pc >= .7 ? "Good effort! Review the learning hub topics to strengthen the areas you missed." : "A good start. Visit the learning hub and try a fresh set of questions when you are ready.";
  answerList.append(p);
  quizFeedback.textContent = "You answered " + score + " out of " + quiz.length + " correctly. Your result is temporary and is not sent or saved.";
  quizHint.textContent = ""; nextButton.disabled = false; nextButton.textContent = "Try a new random quiz ↻"; finished = true;
}
nextButton.addEventListener("click", () => {
  if(finished){ startQuiz(); return; }
  if(selected === null) return;
  if(qIndex < quiz.length - 1){ qIndex++; renderQuestion(); } else showResult();
});
startQuiz();

/* ---------- Checklist ---------- */
let checks = [];
let previousChecklist = [];
function updateChecklist(){
 const n=checks.filter(c=>c.checked).length;
 $("checkProgress").textContent=n+" of "+checks.length+" habits reviewed";
 $("checkBar").style.width=(n/checks.length*100)+"%";
 $("checkMsg").textContent=n===checks.length?"✓ Nice. Revisit these habits every few months, because settings and apps change.":"";
 checks.forEach(input=>{
  const status=input.closest(".check-row")?.querySelector(".print-status");
  if(status) status.textContent=input.checked?"☑ Checked":"☐ Not checked";
 });
}
function renderChecklist(items){
 const container=$("privacyChecklist");container.replaceChildren();
 items.forEach(([title,description])=>{
  const label=document.createElement("label");label.className="check-row";
  const input=document.createElement("input");input.type="checkbox";
  const span=document.createElement("span");span.className="habit-text";const strong=document.createElement("strong");
  strong.textContent=title+": ";span.append(strong,document.createTextNode(description));
  const status=document.createElement("small");status.className="print-status";status.textContent="☐ Not checked";
  label.append(input,span,status);container.append(label);
 });
 checks=[...container.querySelectorAll('input[type="checkbox"]')];
 checks.forEach(c=>c.addEventListener("change",updateChecklist));updateChecklist();
}
function createNewChecklist(){
 let next=shuffle(checklistPool).slice(0,10);
 while(previousChecklist.length&&next.every(item=>previousChecklist.includes(item))) next=shuffle(checklistPool).slice(0,10);
 previousChecklist=next;renderChecklist(next);

}
createNewChecklist();
$("newChecklist").addEventListener("click",createNewChecklist);
$("resetChecklist").addEventListener("click",()=>{
 checks.forEach(c=>c.checked=false);

 updateChecklist();
});
function escapePrintText(value){
 return String(value).replace(/[&<>"']/g, char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
}
$("printChecklist").addEventListener("click",()=>{
 const rows = [...$("privacyChecklist").querySelectorAll(".check-row")].map(row=>{
   const label = row.querySelector(".habit-text")?.innerText || row.querySelector("span")?.innerText || row.innerText || "";
   const input = row.querySelector("input[type=checkbox]");
   const status = input?.checked ? "☑ Checked" : "☐ Not checked";
   return `<div class="item"><span class="habit">${escapePrintText(label)}</span><span class="status">${status}</span></div>`;
 }).join("");
 const printWindow = window.open("", "_blank", "width=900,height=700");
 if(!printWindow){
   alert("Please allow pop-ups for this file so the checklist print preview can open.");
   return;
 }
 printWindow.document.open();
 printWindow.document.write(`<!doctype html>
 <html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
 <title>SafeHer — Digital Privacy Check-up</title>
 <style>
 @page{size:A4 portrait;margin:12mm}
 *{box-sizing:border-box}
 html,body{margin:0;padding:0;background:#fff;color:#171717;font-family:Arial,Helvetica,sans-serif}
 body{padding:0}
 h1{font-family:Georgia,serif;font-size:20pt;font-weight:400;margin:0 0 12px}
 .meta{font-size:8pt;color:#555;margin-bottom:8px}
 .checklist{display:grid;grid-template-columns:1fr;gap:6px;align-items:start}
 .item{display:flex;align-items:flex-start;justify-content:space-between;gap:7px;border:1px solid #aaa;border-radius:8px;padding:6px 8px;break-inside:avoid;page-break-inside:avoid;min-width:0}
 .habit{font-size:8.5pt;line-height:1.22;font-weight:600;overflow-wrap:anywhere}
 .status{font-size:7.5pt;font-weight:700;white-space:nowrap;flex:0 0 auto}
 .footer{font-size:8pt;color:#666;margin-top:12px}
 @media screen{body{max-width:210mm;min-height:297mm;margin:18px auto;padding:16mm;box-shadow:0 1px 8px #bbb}.toolbar{position:sticky;top:0;display:flex;justify-content:flex-end;gap:8px;background:#fff;padding:10px 0}.toolbar button{border:0;border-radius:20px;padding:10px 18px;background:#25202a;color:#fff;font-weight:700;cursor:pointer}}
 @media print{.toolbar{display:none!important}body{padding:0}}
 </style></head><body>
 
 <div class="meta">SafeHer | Your Digital Space. Your Rules.</div>
 <h1>SafeHer — Digital Privacy Check-up</h1>
 <div class="checklist">${rows}</div>
 <p class="footer">Checklist status reflects the selections made on the SafeHer page.</p>
 </body></html>`);
 printWindow.document.close();
 setTimeout(()=>{printWindow.focus();printWindow.print();},350);
});

/* ---------- Scenarios ---------- */
let scenarioIndex = Math.floor(Math.random() * scenarios.length);
function loadScenario(){
  const s = scenarios[scenarioIndex], opts = $("scenarioOptions");
  $("scenarioKicker").textContent = "Scenario · " + s.title; $("scenarioQuestion").textContent = s.question; opts.replaceChildren(); $("scenarioFeedback").textContent = "";
  s.options.forEach((text, index) => {
    const b = document.createElement("button"); b.type = "button"; b.textContent = text;
    b.addEventListener("click", () => {
      [...opts.children].forEach((el, i) => { el.disabled = true; if(i === s.correct) el.classList.add("right"); else if(i === index) el.classList.add("wrong"); });
      $("scenarioFeedback").textContent = (index === s.correct ? "✓ " : "Consider the privacy and safety risks in that choice. ") + s.feedback;
    });
    opts.append(b);
  });
}
$("newScenario").addEventListener("click", () => { scenarioIndex = (scenarioIndex + 1) % scenarios.length; loadScenario(); });
loadScenario();

/* ---------- Red flag or fine ---------- */
let rfOrder = [], rfI = 0, rfScore = 0, rfDone = false;
const rfBtns = [...document.querySelectorAll("#rfBtns button")], rfNext = $("rfNext");
function rfRender(){
  const it = rfOrder[rfI];
  $("rfCount").textContent = "CARD " + (rfI + 1) + " OF " + rfOrder.length; $("rfText").textContent = it.t; $("rfFeedback").textContent = "";
  rfBtns.forEach(b => { b.disabled = false; b.classList.remove("right", "wrong"); b.hidden = false; });
  rfNext.disabled = true; rfNext.textContent = "Next →"; rfDone = false;
}
const RF_QUESTIONS_PER_ROUND = 10;
function rfStart(){ rfOrder = shuffle(rfItems).slice(0, RF_QUESTIONS_PER_ROUND); rfI = 0; rfScore = 0; rfRender(); }
rfBtns.forEach(b => b.addEventListener("click", () => {
  const it = rfOrder[rfI], ok = b.dataset.ans === it.a; if(ok) rfScore++;
  rfBtns.forEach(x => { x.disabled = true; if(x.dataset.ans === it.a) x.classList.add("right"); else if(x === b) x.classList.add("wrong"); });
  $("rfFeedback").textContent = (ok ? "✓ " : "Not quite. ") + it.why;
  rfNext.disabled = false; rfNext.textContent = rfI === rfOrder.length - 1 ? "See my score →" : "Next →";
}));
rfNext.addEventListener("click", () => {
  if(rfDone){ rfStart(); return; }
  if(rfI < rfOrder.length - 1){ rfI++; rfRender(); return; }
  $("rfCount").textContent = "ALL DONE"; $("rfText").textContent = "You spotted " + rfScore + " of " + rfOrder.length + ".";
  rfBtns.forEach(b => b.hidden = true); $("rfFeedback").textContent = "Trust your instincts. If something feels wrong, you can block, report, and ask for help.";
  rfNext.textContent = "Play again ↻"; rfDone = true;
});
rfStart();

/* ---------- Privacy detective activity ---------- */
(function(){
 const root=$("privacyDetective");if(!root)return;
 const choicesEl=$("detectiveChoices"),feedback=$("detectiveFeedback");
 let previous=-1;
 function renderProfile(){
  let next=Math.floor(Math.random()*profileSets.length);
  if(profileSets.length>1)while(next===previous)next=Math.floor(Math.random()*profileSets.length);
  previous=next;
  const profile=profileSets[next];
  $("detectiveProfileName").textContent=profile.name;
  choicesEl.replaceChildren();
  feedback.textContent="";
  [...profile.items].sort(()=>Math.random()-.5).forEach(([label,detail,risk])=>{
   const row=document.createElement("label");row.className="detective-choice";
   const input=document.createElement("input");input.type="checkbox";input.dataset.risk=String(risk);
   const span=document.createElement("span");span.className="habit-text";const strong=document.createElement("strong");
   strong.textContent=label+": ";span.append(strong,document.createTextNode(detail));
   row.append(input,span);choicesEl.append(row);
  });
 }
 $("checkDetective").addEventListener("click",()=>{
  const choices=[...choicesEl.querySelectorAll('input[type="checkbox"]')];
  let correct=0,missed=0,extra=0;
  choices.forEach(input=>{
   const risky=input.dataset.risk==="true",row=input.closest(".detective-choice");
   row.classList.remove("correct-pick","missed-pick");
   if(input.checked&&risky){correct++;row.classList.add("correct-pick");}
   else if(!input.checked&&risky){missed++;row.classList.add("missed-pick");}
   else if(input.checked&&!risky){extra++;row.classList.add("missed-pick");}
  });
  const total=choices.filter(x=>x.dataset.risk==="true").length;
  feedback.textContent=correct===total&&missed===0&&extra===0
   ?"✓ Great work! You identified all the details that should not be public."
   :"You identified "+correct+" of "+total+" risky details. Review the highlighted choices and consider what could reveal someone's identity, routine, or location.";
 });
 $("resetDetective").addEventListener("click",renderProfile);
 renderProfile();
})();


