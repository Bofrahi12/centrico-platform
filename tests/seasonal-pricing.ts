import { verifiedNightPrice } from '../lib/pricing-seasonal';
let fail=0; const ok=(c:boolean,m:string)=>{console.log(c?'PASS':'FAIL',m); if(!c)fail++;};
const total=(slug:string,dates:string[])=>dates.reduce<number|null>((s,d)=>{const p=verifiedNightPrice(slug,d).priceMad;return s==null||p==null?null:s+p;},0);
const JAN:Record<number,number|null>={1:620,2:735,3:735,4:735,5:702,6:null,7:null,8:661,9:744,10:700,11:744,12:null,13:744,14:744,15:669,16:669,17:599};
for(const [i,price] of Object.entries(JAN)) ok(total(`centrico-${i}`,['2027-01-12','2027-01-13'])===(price==null?null:price*2),`C${i} Jan ${price}`);
ok(total('centrico-3',['2027-08-03','2027-08-04'])===2688,'C3 Aug 2688');
ok(total('centrico-10',['2027-08-03','2027-08-04'])===1400,'C10 Aug 1400');
for(let i=1;i<=17;i++) if(i!==3&&i!==10) ok(total(`centrico-${i}`,['2027-08-03','2027-08-04'])===null,`C${i} Aug confirm`);
process.exit(fail?1:0);
