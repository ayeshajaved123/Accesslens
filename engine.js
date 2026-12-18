'use strict';
(function(root){
 const strategies={chunk:{name:'Information chunks',description:'Breaks the original text into short, manageable lines.'},spacing:{name:'Comfort spacing',description:'Adds word spacing and line height without changing the wording.'},large:{name:'Clear large print',description:'Enlarges text with strong contrast.'},focus:{name:'One chunk at a time',description:'Shows one part of the original sentence at a time.'},listen:{name:'Listen to the sentence',description:'Reads the original sentence aloud using the device voice.'},highlight:{name:'Key words highlighted',description:'Highlights longer key words so the main ideas stand out.'}};
 const order={density:['chunk','focus','spacing','large','highlight','listen'],spacing:['spacing','chunk','large','focus','highlight','listen'],visibility:['large','spacing','focus','chunk','highlight','listen'],focus:['focus','chunk','spacing','large','listen','highlight'],unknown:['chunk','spacing','large','focus','listen','highlight']};
 const feedback={yes:{label:'Easier',score:2},some:{label:'A little easier',score:1},no:{label:'Not yet',score:-1}};
 const barriers={density:'Information density',spacing:'Crowded words',visibility:'Text visibility',focus:'Keeping focus',unknown:'Not sure'};
 const own=(obj,key)=>Object.prototype.hasOwnProperty.call(obj,key);
 function language(text,choice='auto'){if(choice==='en'||choice==='ur')return choice;return /[\u0600-\u06ff]/u.test(text)?'ur':'en'}
 function sentences(text,choice='auto'){
  const lang=language(text,choice); const clean=text.trim();
  if(!clean)return [];
  try{return Array.from(new Intl.Segmenter(lang,{granularity:'sentence'}).segment(clean),s=>s.segment.trim()).filter(Boolean)}catch{return (clean.match(/[^.!?۔؟\n]+(?:[.!?۔؟]+|$)|[^\n]+/gu)||[clean]).map(s=>s.trim()).filter(Boolean)}
 }
 function words(text){return text.trim().split(/\s+/u).filter(Boolean)}
 function chunks(text){const list=words(text), out=[];for(let i=0;i<list.length;i+=7)out.push(list.slice(i,i+7).join(' '));return out}
 function flag(text){return words(text).length>=20}
 function fresh(){return Object.fromEntries(Object.keys(order).map(b=>[b,Object.fromEntries(Object.keys(strategies).map(s=>[s,{yes:0,some:0,no:0}]))]))}
 function valid(raw){const out=fresh();if(!raw||typeof raw!=='object'||Array.isArray(raw))return out;for(const b of Object.keys(order))for(const s of Object.keys(strategies))for(const f of Object.keys(feedback)){const v=raw[b]?.[s]?.[f];if(Number.isInteger(v)&&v>=0&&v<=10000)out[b][s][f]=v}return out}
 function score(c){return 2*c.yes+c.some-c.no}
 function recommend(b,stats,tried=[]){if(!own(order,b))b='unknown';return order[b].filter(s=>!tried.includes(s)).sort((a,c)=>score(stats[b][c])-score(stats[b][a])||order[b].indexOf(a)-order[b].indexOf(c))[0]||null}
 function record(stats,b,s,f){if(!own(order,b)||!own(strategies,s)||!own(feedback,f))return false;stats[b][s][f]=Math.min(10000,stats[b][s][f]+1);return true}
 const totals=(history)=>({attempts:history.length,helpful:history.filter(h=>h.feedback==='yes').length,partial:history.filter(h=>h.feedback==='some').length,notYet:history.filter(h=>h.feedback==='no').length});
 function report(history,comfort){const c=(comfort&&typeof comfort==='object')?{before:(Number.isInteger(comfort.before)&&comfort.before>=1&&comfort.before<=5)?comfort.before:null,after:(Number.isInteger(comfort.after)&&comfort.after>=1&&comfort.after<=5)?comfort.after:null}:null;return {version:1,comfort:c,scope:'Current lesson only; sentence numbers refer to the original order.',notice:'Student-reported reading ease, not a diagnosis or evidence of comprehension.',summary:totals(history),repairs:history.map(h=>({sentence:h.sentence,barrier:barriers[h.barrier],strategy:strategies[h.strategy].name,feedback:feedback[h.feedback].label}))}}
 const api={strategies,order,feedback,barriers,language,sentences,words,chunks,flag,fresh,valid,score,recommend,record,totals,report};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.AccessLensEngine=api;
})(typeof globalThis!=='undefined'?globalThis:this);
