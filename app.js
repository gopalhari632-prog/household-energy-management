'use strict';
const E=Energy;
const $=id=>document.getElementById(id);
const key='home-energy-monitor-v1';
const fmt=n=>n===null?'—':n.toLocaleString('en-IN',{maximumFractionDigits:2,minimumFractionDigits:2});
const energy=n=>n===null?'—':fmt(n)+' kWh';
const rupees=n=>n===null?'—':'₹'+fmt(n);
function localDate(date=new Date()){
  return [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
}
function demo(){
 return [4.2,5.1,4.7,6.3,5.8,4.9,5.4].map((kwh,i)=>{const d=new Date();d.setDate(d.getDate()-6+i);return {date:localDate(d),kwh};});
}
function fresh(){return {rows:demo(),rate:7,budget:1200,sample:true};}
let state=fresh(),storage=true;
try {
 const raw=localStorage.getItem(key);
 if(raw){
  const obj=JSON.parse(raw);
  if(!Array.isArray(obj.rows)||!Number.isFinite(obj.rate)||obj.rate<0||obj.rate>1000||!Number.isFinite(obj.budget)||obj.budget<0||obj.budget>1000000) throw Error('Invalid saved data');
  const rows=obj.rows.reduce((acc,row)=>E.upsert(acc,row.date,row.kwh),[]);
  state={rows,rate:obj.rate,budget:obj.budget,sample:Boolean(obj.sample)};
 }
} catch(e){storage=false;}
function save(){try{localStorage.setItem(key,JSON.stringify(state));storage=true;}catch(e){storage=false;}}
function element(tag,text,cls){const el=document.createElement(tag);if(text!==undefined)el.textContent=text;if(cls)el.className=cls;return el;}
function render(){
 const s=E.summary(state.rows,state.rate);
 $('notice').textContent=(state.sample?'Sample readings are fictional; clear them before recording your household.':'Your own readings — not an actual utility bill.')+(storage?' Data is saved locally when changes are made.':' Local storage unavailable; export your readings before closing.');
 $('total').textContent=energy(s.total);
 $('period').textContent=s.count+' recorded day'+(s.count===1?'':'s');
 $('average').textContent=energy(s.average);
 $('projection').textContent=energy(s.projection);
 $('cost').textContent=rupees(s.cost);
 const over=s.cost!==null && s.cost>state.budget;
 $('budget-status').classList.toggle('over',over);
 $('budget-status').textContent=s.cost===null?'Add a reading to estimate':over?rupees(s.cost-state.budget)+' over budget':rupees(state.budget-s.cost)+' within budget';
 const chart=$('chart');chart.replaceChildren();
 const recent=state.rows.slice(-14);
 const max=Math.max(1,...recent.map(x=>x.kwh));
 for(const row of recent){
   const line=element('div',undefined,'bar-row');
   const track=element('div',undefined,'track');
   const bar=element('div',undefined,'bar');bar.style.width=(row.kwh/max*100)+'%';track.append(bar);
   line.append(element('span',row.date.slice(5)),track,element('span',fmt(row.kwh),'bar-value'));chart.append(line);
 }
 $('chart-message').textContent=recent.length?'Each bar shows one logged day.':'No readings yet.';
 const tbody=$('rows');tbody.replaceChildren();
 for(const row of [...state.rows].reverse()){
  const tr=element('tr');const cell=element('td');
  const del=element('button','Delete');del.type='button';del.setAttribute('aria-label','Delete '+row.date);
  del.onclick=()=>{state.rows=state.rows.filter(x=>x.date!==row.date);save();render();$('reading-result').textContent='Deleted '+row.date+'.';};
  cell.append(del);tr.append(element('td',row.date),element('td',fmt(row.kwh)),element('td',rupees(row.kwh*state.rate)),cell);tbody.append(tr);
 }
 if(!state.rows.length){const tr=element('tr'),td=element('td','No readings. Add a date and usage above.');td.colSpan=4;tr.append(td);tbody.append(tr);}
}
$('date').value=localDate();$('date').max=localDate();$('rate').value=state.rate;$('budget').value=state.budget;
$('reading').addEventListener('submit',event=>{
 event.preventDefault();
 try{
  const date=$('date').value,kwh=Number($('kwh').value);
  if(date>localDate())throw Error('Future dates are not accepted.');
  if(state.sample && !confirm('Replace the fictional demo readings with your own data?')) return;
  state.rows=E.upsert(state.sample?[]:state.rows,date,kwh);state.sample=false;
  save();render();$('reading-result').textContent='Saved reading for '+date+'.';$('kwh').value='';
 }catch(e){$('reading-result').textContent=e.message;}
});
$('settings').addEventListener('submit',event=>{
 event.preventDefault();state.rate=Number($('rate').value);state.budget=Number($('budget').value);save();render();showAppliance();$('settings-result').textContent='Estimates updated.';
});
function showAppliance(){if(!$('appliance').checkValidity())return;const result=E.appliance(Number($('watts').value),Number($('hours').value),state.rate);$('appliance-result').textContent=energy(result.daily)+' / day · '+energy(result.monthly)+' / 30 days · '+rupees(result.cost);}
$('appliance').addEventListener('submit',event=>{event.preventDefault();showAppliance();});
$('clear').onclick=()=>{if(!confirm('Clear all readings? Export first if you need to keep them.'))return;state.rows=[];state.sample=false;save();render();$('reading-result').textContent='All readings cleared.';};
$('sample').onclick=()=>{if(state.rows.length&&!confirm('Replace all readings with fictional sample data?'))return;state.rows=demo();state.sample=true;save();render();$('reading-result').textContent='Sample data loaded.';};
$('export').onclick=()=>{
 const url=URL.createObjectURL(new Blob([E.csv(state.rows,state.rate)],{type:'text/csv;charset=utf-8'}));
 const a=document.createElement('a');a.href=url;a.download='energy-readings.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
};
render();showAppliance();
