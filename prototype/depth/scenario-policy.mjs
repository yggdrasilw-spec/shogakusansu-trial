// Opt-in entry candidate only. Never imports raw history into the pilot.
// A scheduled but not yet shown form does not count as a direct observation.
import {broad} from './neutral-routes.mjs';
export function entryPlan(bank,graph,grade,{history,sameLearner=false,now,until=false,force=[],uncertain=[]}={}){
 const result=broad(bank,graph,grade,{history,sameLearner,now,until,force,uncertain});
 return {ids:result.ask,pending:result.pending,previous:result.rows.filter(r=>r.mode==='recent-direct')
   .map(r=>({code:r.code,used:r.evidence,today:'unseen'})),inferred:[],mastered:[]}
}
export function calculationFirstAfterBreadth(state,anchor){
 if(state.log.length||state.history||state.mode!=='wide')throw Error('new sessions only');
 const i=state.broad.indexOf(anchor);
 if(i<0)throw Error('outside selected scope');
 if(i>5){state.broad.splice(i,1);state.broad.splice(5,0,anchor)}
 state.limit=Math.min(state.limit,5)
}
// Separate deferral from consent to reproduce a troublesome input method.
// Keep the original held row, other pending branches and accessibility probes.
export function postpone(api,state){
 const offer=state.offer;
 if(!offer)throw Error('missing decision');
 const before=state.focus.length;
 api.decide(state,'later');
 if(offer.kind!=='held'||offer.branch)return;
 state.focus=state.focus.filter((t,i)=>i<before||t.stage!=='fresh'||t.origin!==offer.c)
}
