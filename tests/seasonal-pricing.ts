import { verifiedNightPrice } from '../lib/pricing-seasonal';
let fail=0; const ok=(c:boolean,m:string)=>{console.log(c?'PASS':'FAIL',m); if(!c)fail++;};
const total=(slug:string,dates:string[])=>dates.reduce<number|null>((s,d)=>{const p=verifiedNightPrice(slug,d).priceMad;return s==null||p==null?null:s+p;},0);
const PRICES:Record<number,number>={1:620,2:735,3:735,4:735,5:702,6:873,7:658,8:661,9:744,10:700,11:744,12:658,13:744,14:744,15:669,16:669,17:599};
for(const [i,price] of Object.entries(PRICES)) for(const dates of [['2027-01-12','2027-01-13'],['2027-05-14','2027-05-15'],['2027-08-03','2027-08-04']]) ok(total(`centrico-${i}`,dates)===price*2,`C${i} ${dates[0]} ${price*2}`);
process.exit(fail?1:0);
