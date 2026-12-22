// Pure calculation functions. Usable in a browser or in Node's test runner.
(function (root) {
  'use strict';
  function validDate(date) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
    const parsed = new Date(date + 'T00:00:00Z');
    return Number.isFinite(parsed.valueOf()) && parsed.toISOString().slice(0,10) === date;
  }
  function reading(date, kwh) {
    if (!validDate(date) || typeof kwh !== 'number' || !Number.isFinite(kwh) || kwh < 0 || kwh > 10000) throw new Error('Enter a valid date and a non-negative usage value up to 10,000 kWh.');
    return {date, kwh};
  }
  function upsert(rows, date, kwh) {
    const item = reading(date,kwh);
    return [...rows.filter(row=>row.date!==date),item].sort((a,b)=>a.date.localeCompare(b.date));
  }
  function summary(rows, rate) {
    if (!Number.isFinite(rate) || rate<0) throw new Error('Rate must be non-negative.');
    const sorted = [...rows].sort((a,b)=>a.date.localeCompare(b.date));
    const total = sorted.reduce((sum,row)=>sum+row.kwh,0);
    const recent = sorted.slice(-7);
    const average = recent.length ? recent.reduce((sum,row)=>sum+row.kwh,0)/recent.length : null;
    const projection = average===null ? null : average*30;
    return {total, count:sorted.length, average, projection, cost:projection===null?null:projection*rate};
  }
  function appliance(watts,hours,rate) {
    if (![watts,hours,rate].every(Number.isFinite)||watts<0||hours<0||hours>24||rate<0) throw new Error('Use non-negative numbers and no more than 24 hours per day.');
    const daily=watts*hours/1000;
    return {daily,monthly:daily*30,cost:daily*30*rate};
  }
  function csv(rows, rate) {
    return ['date,kwh,estimated_cost_inr',...rows.map(row=>[row.date,row.kwh.toFixed(2),(row.kwh*rate).toFixed(2)].join(','))].join('\r\n')+'\r\n';
  }
  const api={validDate,reading,upsert,summary,appliance,csv};
  if (typeof module!=='undefined' && module.exports) module.exports=api;
  else root.Energy=api;
})(typeof globalThis!=='undefined'?globalThis:this);
