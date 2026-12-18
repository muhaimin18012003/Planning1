export const DEFAULT_SIMULATOR={monthlySaving:5000000,bbcaReturn:5,inflation:4.5,rubberIncome:1250000,includeThirteenth:true,carDepreciation:true,mode:'car-first'};
export const defaultTargets=[
  {id:'motor',name:'Motor',short:'Motor',amount:8000000,icon:'\u25d2',image:'motor.jpg',inflate:false,note:'Mobilitas awal',location:''},
  {id:'emergency',name:'Dana Darurat',short:'Dana Darurat',amount:20000000,icon:'\u25c8',image:'dana-darurat.jpg',inflate:false,note:'Buffer 6 bulan',location:''},
  {id:'rubber',name:'Kebun Karet',short:'Kebun Karet',amount:40000000,icon:'\u274b',image:'kebun-karet.jpg',inflate:false,note:'Passive income',location:''},
  {id:'land',name:'Tanah Kavling',short:'Tanah Kavling',amount:30000000,icon:'\u2302',image:'tanah-kavling.jpg',inflate:false,note:'Aset tanah',location:''},
  {id:'car',name:'Honda Brio RS',short:'Honda Brio RS',amount:166000000,icon:'\u25b0',image:'honda-brio-rs.jpg',inflate:false,note:'Mobil keluarga',location:''},
  {id:'house',name:'Rumah Type 70 Grand Astoria',short:'Rumah Grand Astoria',amount:420000000,icon:'\u2302',image:'rumah-grand-astoria.jpg',note:'Rumah utama',location:''}
];
const CAREER={2028:5000000,2029:6000000,2030:6500000,2031:7000000,2032:7500000,2033:7750000,2034:8000000};
export function orderForMode(mode,targets=defaultTargets){const available=new Set(targets.map(target=>target.id));const preferred=mode==='house-first'?['motor','emergency','rubber','land','house','car']:['motor','emergency','rubber','land','car','house'];return [...preferred.filter(id=>available.has(id)),...targets.map(target=>target.id).filter(id=>!preferred.includes(id))]}
function costAt(target,date,settings){const amount=Math.max(0,Number(target.amount)||0),year=date.getUTCFullYear()+date.getUTCMonth()/12,yearsFrom2026=Math.max(0,year-2026);if(target.id==='house')return amount*Math.pow(1+(Number(settings.inflation)||0)/100,yearsFrom2026);if(target.id==='car'&&settings.carDepreciation)return amount*Math.pow(1-0.08,yearsFrom2026);return amount}
export function calculateProjection({startingBalance=0,targets=defaultTargets,settings=DEFAULT_SIMULATOR}={}){
  const mode=settings.mode||'car-first',byId=Object.fromEntries(targets.map(t=>[t.id,t])),order=orderForMode(mode,targets),months=[],results={};let balance=Math.max(0,Number(startingBalance)||0),cursor=0,passiveActive=false;
  order.forEach((id,i)=>{const t=byId[id]||defaultTargets.find(x=>x.id===id);results[id]={id,name:t.name,order:i,completed:false,progress:0,eta:null,amount:t.amount,required:t.amount,allocated:0}});
  for(let index=0;index<240&&order.length>0&&(index<180||cursor<order.length);index++){
    const date=new Date(Date.UTC(2028,index,1)),year=date.getUTCFullYear(),base=CAREER[year]||8000000;
    const interest=balance*(Math.pow(1+settings.bbcaReturn/100,1/12)-1);balance+=interest;
    let contribution=base*(Number(settings.monthlySaving||5000000)/5000000);
    if(passiveActive)contribution+=Number(settings.rubberIncome)||0;
    if(settings.includeThirteenth&&date.getUTCMonth()===11)contribution+=base*2;
    balance+=contribution;let spent=0;
    while(cursor<order.length){const id=order[cursor],t=byId[id]||defaultTargets.find(x=>x.id===id),r=results[id],required=costAt(t,date,settings);if(t.manualComplete){r.completed=true;r.progress=100;r.eta={index:-1,year:0,month:0,label:'manual'};if(id==='rubber')passiveActive=true;cursor++;continue}r.required=required;r.progress=Math.min(100,(balance/required)*100);if(balance<required)break;balance-=required;spent+=required;r.completed=true;r.progress=100;r.allocated=required;r.eta={index,year,month:date.getUTCMonth()+1,label:date.toLocaleDateString('id-ID',{month:'short',year:'numeric'})};if(id==='rubber')passiveActive=true;cursor++}
    const current=order[cursor];if(current){const t=byId[current]||defaultTargets.find(x=>x.id===current);results[current].required=costAt(t,date,settings);results[current].progress=Math.min(100,(balance/results[current].required)*100)}
    months.push({index,date,year,month:date.getUTCMonth()+1,balance,contribution,interest,spent,activeTarget:current,passiveActive});
  }
  const totalTarget=order.reduce((sum,id)=>sum+Number(results[id].required||results[id].amount),0);const completed=order.filter(id=>results[id].completed).length;
  return {months,results,order,balance,completed,total:order.length,overall:totalTarget?Math.min(100,(completed/order.length)*100):0,passiveActive};
}
export function calculateRealProgress({startingBalance=0,targets=defaultTargets,mode='car-first'}={}){const byId=Object.fromEntries(targets.map(t=>[t.id,t])),order=orderForMode(mode,targets),results={};let balance=Math.max(0,Number(startingBalance)||0),completed=0;for(const id of order){const target=byId[id]||defaultTargets.find(t=>t.id===id);const amount=Math.max(0,Number(target.amount)||0);if(target.manualComplete){results[id]={progress:100,completed:true,allocated:amount,remaining:0};completed++;continue}const allocated=Math.min(balance,amount);balance-=allocated;const progress=amount?Math.min(100,allocated/amount*100):100;const done=progress>=100;results[id]={progress,completed:done,allocated,remaining:Math.max(0,amount-allocated)};if(done)completed++}return {order,results,completed,total:order.length,balance}}
export function calculateRemainingTargetTotal({targets=defaultTargets,realProgress}={}){return targets.reduce((sum,target)=>{const result=realProgress?.results?.[target.id];if(result&&Number.isFinite(Number(result.remaining)))return sum+Math.max(0,Number(result.remaining));const amount=Math.max(0,Number(target.amount)||0),progress=Math.min(100,Math.max(0,Number(result?.progress)||0));return sum+amount*(1-progress/100)},0)}
export function getStartingBalance(transactions=[]){return transactions.reduce((sum,t)=>sum+(t.type==='income'?1:-1)*Number(t.amount||0),0)}
