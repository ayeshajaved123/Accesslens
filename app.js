'use strict';
(() => {
const E=window.AccessLensEngine, $=id=>document.getElementById(id);
const samples={
 en:'Photosynthesis is the process by which green plants make their own food. Chlorophyll absorbs light energy from the sun and helps plants convert water and carbon dioxide into glucose, which stores energy for growth and other essential life processes. Oxygen is released during photosynthesis. Plants need sunlight, water and carbon dioxide for this process.',
 ur:'پودے سورج کی روشنی سے اپنی خوراک بناتے ہیں۔ سبز پودوں میں موجود کلوروفل سورج کی روشنی جذب کرتا ہے اور پانی اور کاربن ڈائی آکسائیڈ کو استعمال کر کے گلوکوز بناتا ہے جو پودوں کی نشوونما کے لیے توانائی فراہم کرتا ہے۔ اس عمل کے دوران آکسیجن خارج ہوتی ہے۔',
 mixed:'An algorithm is a step-by-step method for solving a problem. الگورتھم کسی مسئلے کو حل کرنے کے لیے ترتیب وار ہدایات کا مجموعہ ہے۔ A computer follows the instructions in an algorithm to transform input into output, and the accuracy of the result depends on how clearly the instructions are defined. ہر ہدایت واضح ہونی چاہیے۔'
};
const KEY='accesslens.preferences.v1';
let preferences=E.fresh(), history=[], lesson=[], selected=-1, strategy=null, activeBarrier=null, tried=[], chunkIndex=0, answered=false, zoom=100, loadedText='', loadedLanguage='auto', remembered=false, comfortBefore=null, comfortAfter=null;
const TOTAL=Object.keys(E.strategies).length;
function announce(msg){$('announcement').textContent=msg}
function el(tag,text,cls){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n}
function restore(){try{const raw=localStorage.getItem(KEY);if(raw&&raw.length<30000){const val=JSON.parse(raw);if(val?.version===1&&val?.consent===true){preferences=E.valid(val.preferences);remembered=true;$('remember').checked=true}}}catch{/* storage may be blocked */}}
function persist(){try{if(remembered)localStorage.setItem(KEY,JSON.stringify({version:1,consent:true,preferences}));else localStorage.removeItem(KEY);return true}catch{return false}}
function updateLength(){$('length').textContent=$('lesson').value.length.toLocaleString('en')+' / 20,000'}
function textDirection(node,text,lang){node.lang=E.language(text,lang);node.dir=node.lang==='ur'?'rtl':'ltr';if(lang==='auto'&&/[A-Za-z]/.test(text)&&/[\u0600-\u06ff]/u.test(text))node.dir='auto'}
function clearAttempt(){strategy=null;activeBarrier=null;tried=[];answered=false;chunkIndex=0;$('intervention').hidden=true;$('feedback-note').textContent='';$('retry').hidden=true;$('start').disabled=selected<0}
function loadLesson(initial=false){
 const text=$('lesson').value.trim(), lang=$('language').value;
 if(!text){$('source-note').textContent='Paste some lesson text first.';return}
 if(text.length>20000){$('source-note').textContent='Maximum lesson length is 20,000 characters.';return}
 if(!initial&&text===loadedText&&lang===loadedLanguage){$('source-note').textContent='This lesson is already open.';return}
 if(!initial&&history.length&&!window.confirm('Open a new lesson? Current lesson report and history will be cleared. Your repair preferences will remain.'))return;
 lesson=E.sentences(text,lang);loadedText=text;loadedLanguage=lang;history=[];selected=-1;clearAttempt();resetConsent();renderSentences();renderInsights();
 $('source-note').textContent='Lesson opened safely. Select a sentence to begin.';$('selection-info').textContent='Choose a sentence to begin.';
 $('lesson-info').textContent=lesson.length+' sentence'+(lesson.length===1?'':'s')+' · '+lesson.filter(E.flag).length+' possible density barrier(s)';
 if(!initial&&lesson.length)$('sentences').querySelector('button')?.focus();
}
function renderSentences(){
 const list=$('sentences');list.replaceChildren();
 lesson.forEach((sentence,i)=>{
 const button=el('button',undefined,'sentence');button.type='button';button.setAttribute('aria-pressed',String(i===selected));
 const meta=el('span',undefined,'sentence-meta');meta.append(el('span','Sentence '+(i+1)));if(E.flag(sentence))meta.append(el('span','Long sentence','flag'));
 const content=el('span',sentence,'sentence-text');textDirection(content,sentence,loadedLanguage);button.append(meta,content);
 button.addEventListener('click',()=>selectSentence(i));list.append(button);
 });
}
function selectSentence(i){
 if(i<0||i>=lesson.length)return;
 selected=i;clearAttempt();[...$('sentences').children].forEach((b,n)=>b.setAttribute('aria-pressed',String(n===i)));
 $('selection-info').textContent='Repairing sentence '+(i+1)+'. The original text remains unchanged.';
 $('start').disabled=false;document.querySelector('input[name="barrier"][value="'+(E.flag(lesson[i])?'density':'unknown')+'"]').checked=true;
 announce('Sentence '+(i+1)+' selected. Choose a barrier in the repair panel.');
 $('barrier-field').querySelector('input:checked').focus();
}
function barrierValue(){return document.querySelector('input[name="barrier"]:checked').value}
function begin(){if(selected<0)return;activeBarrier=barrierValue();tried=[];showNext()}
function setFeedbackDisabled(state){for(const id of ['helpful','partial','no'])$(id).disabled=state}
function showNext(){
 if(selected<0||!activeBarrier)return;
 strategy=E.recommend(activeBarrier,preferences,tried);
 if(!strategy){$('feedback-note').textContent='All '+TOTAL+' formats tried. You can begin a new repair or select another sentence.';$('retry').hidden=true;return}
 tried.push(strategy);answered=false;chunkIndex=0;$('intervention').hidden=false;$('retry').hidden=true;$('feedback-note').textContent='';
 $('strategy-name').textContent=E.strategies[strategy].name;$('attempt').textContent='Attempt '+tried.length+' of '+TOTAL;
 const learned=E.score(preferences[activeBarrier][strategy]);
 $('why').textContent=E.strategies[strategy].description+(learned>0?' Prioritized from your previous feedback for this barrier.':'');
 renderAdaptation();setFeedbackDisabled(false);$('adapted').focus();announce('Trying '+E.strategies[strategy].name);
}
function renderAdaptation(){
 const node=$('adapted'), original=lesson[selected];node.className='adapted';textDirection(node,original,loadedLanguage);
 $('chunk-controls').hidden=strategy!=='focus';$('listen-controls').hidden=strategy!=='listen';if(strategy!=='listen'&&window.speechSynthesis)speechSynthesis.cancel();
 if(strategy==='chunk'){node.classList.add('chunked');node.textContent=E.chunks(original).join('\n\n')}
 else if(strategy==='spacing'){node.classList.add('spaced');node.textContent=original}
 else if(strategy==='large'){node.classList.add('large');node.textContent=original}
 else if(strategy==='focus'){const parts=E.chunks(original);node.classList.add('focused');node.textContent=parts[chunkIndex];$('chunk-counter').textContent=(chunkIndex+1)+' / '+parts.length;$('prev-chunk').disabled=chunkIndex===0;$('next-chunk').disabled=chunkIndex===parts.length-1}
 else if(strategy==='listen'){node.classList.add('large');node.textContent=original}
 else if(strategy==='highlight'){node.classList.add('highlighted');node.replaceChildren();original.split(/(\s+)/u).forEach(part=>{const clean=part.replace(/[^\p{L}\p{N}]/gu,'');if(clean.length>=7){const m=document.createElement('mark');m.textContent=part;node.append(m)}else node.append(document.createTextNode(part))})}
}
function feedback(value){
 if(!strategy||answered||selected<0)return;answered=true;
 E.record(preferences,activeBarrier,strategy,value);history.push({sentence:selected+1,barrier:activeBarrier,strategy,feedback:value});setFeedbackDisabled(true);persist();resetConsent();renderInsights();
 if(value==='no'){if(tried.length<TOTAL){showNext();$('feedback-note').textContent='Recorded. Trying a different format automatically.';}else{$('feedback-note').textContent='All formats tried. No successful repair yet.'}}
 else if(value==='some'){$('feedback-note').textContent='Partial improvement recorded. Try another format if you want.';$('retry').hidden=tried.length>=TOTAL;(tried.length<TOTAL?$('retry'):$('start')).focus()}
 else{$('feedback-note').textContent='Helpful format recorded. It will be prioritized when you report this barrier again.';announce('Repair successful. Feedback saved in current session.');$('start').focus()}
}
function resetConsent(){$('consent').checked=false;$('download').disabled=true;$('copy').disabled=true;$('report-note').textContent=''}
function statsFor(strategy){return Object.keys(E.order).reduce((sum,b)=>{const c=preferences[b][strategy];sum.yes+=c.yes;sum.some+=c.some;sum.no+=c.no;return sum},{yes:0,some:0,no:0})}
function renderInsights(){
 const totals=E.totals(history);$('count').textContent=String(totals.attempts);
 const metrics=$('metrics');metrics.replaceChildren();for(const [n,v] of [['Repair attempts',totals.attempts],['Easier',totals.helpful],['Still difficult or partial',totals.partial+totals.notYet]]){const m=el('div',undefined,'metric');m.append(el('strong',String(v)),el('span',n));metrics.append(m)}
 const stats=$('strategy-stats');stats.replaceChildren();const has=Object.keys(E.strategies).some(s=>Object.values(statsFor(s)).some(Boolean));
 if(!has)stats.append(el('p','No feedback yet. Try a repair in the reading lab.','muted'));
 else{
   for(const s of Object.keys(E.strategies)){
   const c=statsFor(s), n=c.yes+c.some+c.no;const row=el('div',undefined,'stat'), head=el('div',undefined,'stat-head');head.append(el('span',E.strategies[s].name),el('span','Score '+E.score(c)));row.append(head);
   const bar=el('div',undefined,'meter');bar.setAttribute('aria-hidden','true');
   if(n)for(const key of ['yes','some','no']){const part=el('span',undefined,key);part.style.width=(100*c[key]/n)+'%';bar.append(part)}row.append(bar,el('div',n?c.yes+' easier · '+c.some+' partial · '+c.no+' not yet':'Not tried','small muted'));stats.append(row)
   }
   const preferred=el('div',undefined,'stat');preferred.append(el('strong','Preferred format by barrier'));for(const b of Object.keys(E.order)){const s=E.recommend(b,preferences);if(E.score(preferences[b][s])>0)preferred.append(el('p',E.barriers[b]+': '+E.strategies[s].name,'small'))}stats.append(preferred);
 }
 const h=$('history');h.replaceChildren();if(!history.length)h.append(el('p','Your current lesson has no repair attempts yet.','muted'));
 else for(const item of [...history].reverse()){const line=el('div',undefined,'history-item');line.append(el('strong','Sentence '+item.sentence+' · '+E.barriers[item.barrier]),el('div',E.strategies[item.strategy].name+' — '+E.feedback[item.feedback].label,'small'));h.append(line)}
 $('report-preview').textContent=reportText();
}
function reportText(){const report=E.report(history,{before:comfortBefore,after:comfortAfter});return ['ACCESSLENS — LEARNING BARRIER REPORT',report.scope,report.notice,'','Reading comfort before: '+(comfortBefore??'not rated')+' / 5 | after: '+(comfortAfter??'not rated')+' / 5','Attempts: '+report.summary.attempts+' | Easier: '+report.summary.helpful+' | Partial: '+report.summary.partial+' | Not yet: '+report.summary.notYet,'',...(report.repairs.length?report.repairs.map(r=>'Sentence '+r.sentence+' | '+r.barrier+' | '+r.strategy+' | '+r.feedback):['No attempts recorded.']),'','Teacher suggestion: Consider the formats that students found easier. Preserve the original meaning and ask students whether the revised material is accessible.'].join('\n')}
function tab(name){for(const [key,id] of [['read','workspace'],['profile','profile'],['report','report']]){$(id).hidden=key!==name;if(key===name)$('tab-'+key).setAttribute('aria-current','page');else $('tab-'+key).removeAttribute('aria-current')}renderInsights();$(name==='read'?'workspace':name).focus()}
function download(){if(!$('consent').checked||!history.length)return;const url=URL.createObjectURL(new Blob([JSON.stringify(E.report(history,{before:comfortBefore,after:comfortAfter}),null,2)],{type:'application/json'}));const a=el('a');a.href=url;a.download='accesslens-teacher-report.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);$('report-note').textContent='Report download requested.'}
async function copy(){if(!$('consent').checked||!history.length)return;try{await navigator.clipboard.writeText(reportText());$('report-note').textContent='Report copied.'}catch{$('report-note').textContent='Clipboard unavailable. Select the preview text and copy it manually.';$('report-preview').focus()}}
function clearSession(){if(!window.confirm('Clear lesson, repair history and saved preferences from this device?'))return;remembered=false;$('remember').checked=false;preferences=E.fresh();const removed=persist();history=[];lesson=[];selected=-1;loadedText='';loadedLanguage='auto';$('lesson').value='';$('sample').value='custom';$('language').value='auto';updateLength();clearAttempt();renderSentences();renderInsights();resetConsent();$('lesson-info').textContent='No lesson open.';$('selection-info').textContent='Choose a sentence to begin.';$('source-note').textContent=removed?'Session cleared.':'Session cleared in memory; browser blocked access to stored preferences.';tab('read');$('lesson').focus()}
$('sample').addEventListener('change',()=>{if(samples[$('sample').value]){$('lesson').value=samples[$('sample').value];$('language').value='auto';updateLength();$('source-note').textContent='Sample selected. Open lesson to apply.'}});
$('lesson').addEventListener('input',()=>{$('sample').value='custom';updateLength()});
$('load').addEventListener('click',()=>loadLesson());$('start').addEventListener('click',begin);
document.querySelectorAll('input[name=barrier]').forEach(n=>n.addEventListener('change',()=>{if(strategy){clearAttempt();$('selection-info').textContent='Barrier changed. Start a new repair.'}}));
$('helpful').addEventListener('click',()=>feedback('yes'));$('partial').addEventListener('click',()=>feedback('some'));$('no').addEventListener('click',()=>feedback('no'));$('retry').addEventListener('click',showNext);
$('prev-chunk').addEventListener('click',()=>{if(chunkIndex>0){chunkIndex--;renderAdaptation();$('adapted').focus()}});
$('next-chunk').addEventListener('click',()=>{if(chunkIndex<E.chunks(lesson[selected]).length-1){chunkIndex++;renderAdaptation();$('adapted').focus()}});
$('remember').addEventListener('change',()=>{remembered=$('remember').checked;if(!persist()){$('source-note').textContent='Browser storage unavailable. Preferences still work in this session.';remembered=false;$('remember').checked=false}else $('source-note').textContent=remembered?'Preference scores saved with your consent.':'Saved preference scores removed; session scores are still active.'});
$('zoom').addEventListener('click',()=>{zoom=zoom===200?100:zoom+25;document.documentElement.style.setProperty('--reading-size',zoom/100+'rem');$('zoom').textContent='Text size: '+zoom+'%'});
for(const name of ['read','profile','report'])$('tab-'+name).addEventListener('click',()=>tab(name));
$('consent').addEventListener('change',()=>{$('download').disabled=$('copy').disabled=!$('consent').checked||!history.length});
$('download').addEventListener('click',download);$('copy').addEventListener('click',copy);$('reset').addEventListener('click',clearSession);

function buildComfort(id,setter){const box=$(id);for(let n=1;n<=5;n++){const b=el('button',String(n),'quiet comfort-btn');b.type='button';b.setAttribute('aria-label','Comfort '+n+' of 5');b.addEventListener('click',()=>{setter(n);[...box.children].forEach((c,i)=>c.setAttribute('aria-pressed',String(i===n-1)));resetConsent();renderInsights()});box.append(b)}}
buildComfort('comfort-before',n=>comfortBefore=n);buildComfort('comfort-after',n=>comfortAfter=n);
$('speak').addEventListener('click',()=>{if(selected<0)return;if(!window.speechSynthesis){$('speak-note').textContent='Read aloud is not supported in this browser. Try Chrome or Edge.';return}speechSynthesis.cancel();const text=lesson[selected];const u=new SpeechSynthesisUtterance(text);u.lang=/[\u0600-\u06ff]/u.test(text)?'ur-PK':'en-US';u.rate=0.92;const voice=speechSynthesis.getVoices().find(v=>v.lang&&v.lang.toLowerCase().startsWith(u.lang.slice(0,2)));if(voice)u.voice=voice;$('speak-note').textContent='Reading aloud in '+(u.lang==='ur-PK'?'Urdu':'English')+'.';speechSynthesis.speak(u)});
$('stop-speak').addEventListener('click',()=>{if(window.speechSynthesis)speechSynthesis.cancel();$('speak-note').textContent='Stopped.'});
$('quiz-check').addEventListener('click',()=>{const v=document.querySelector('input[name=quiz]:checked')?.value;$('quiz-note').textContent=!v?'Choose an answer first. This check is optional.':v==='oxygen'?'Correct. Plants release oxygen during photosynthesis.':'Not quite. Plants release oxygen during photosynthesis.'});
restore();$('lesson').value=samples.en;updateLength();loadLesson(true);
})();
