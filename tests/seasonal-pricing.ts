import { verifiedNightPrice } from '../lib/pricing-seasonal';
let fail=0; const ok=(c:boolean,m:string)=>{console.log(c?'PASS':'FAIL',m); if(!c)fail++;};
const total=(slug:string,dates:string[])=>dates.reduce<number|null>((s,d)=>{const p=verifiedNightPrice(slug,d).priceMad;return s==null||p==null?null:s+p;},0);
ok(total('centrico-1',['2027-01-12','2027-01-13'])===1240,'C1 Jan 1240');
ok(total('centrico-3',['2027-01-12','2027-01-13'])===1470,'C3 Jan 1470');
ok(total('centrico-3',['2027-08-03','2027-08-04'])===2688,'C3 Aug exact 2688 incl taxes');
ok(total('centrico-3',['2027-08-05','2027-08-06'])===null,'C3 other Aug unconfirmed');
ok(total('centrico-1',['2027-05-14','2027-05-15'])===null,'C1 May unconfirmed');
ok(total('centrico-1',['2027-08-03','2027-08-04'])===null,'C1 Aug unconfirmed');
for(const s of ['centrico-6','centrico-7','centrico-12'])
 ok(total(s,['2027-01-12','2027-01-13'])===null && total(s,['2027-08-03','2027-08-04'])===null,`${s} always confirm`);
ok(total('centrico-10',['2027-08-03','2027-08-04'])===1400,'C10 700 all dates');
for(let i=1;i<=17;i++){const s=`centrico-${i}`;
 if(![6,7,10,12].includes(i)) ok(verifiedNightPrice(s,'2027-01-12').priceMad!=null,`${s} Jan priced`);
 ok(i===10||verifiedNightPrice(s,'2027-05-14').priceMad==null,`${s} May not Jan price`);}
process.exit(fail?1:0);
