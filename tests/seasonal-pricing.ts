import { verifiedNightPrice } from '../lib/pricing-seasonal';
let fail=0; const ok=(c:boolean,m:string)=>{console.log(c?'PASS':'FAIL',m); if(!c)fail++;};
const total=(slug:string,dates:string[])=>dates.reduce<number|null>((s,d)=>{const p=verifiedNightPrice(slug,d).priceMad;return s==null||p==null?null:s+p;},0);
const FLAT:Record<number,number>={1:620,2:735,3:735,4:735,5:702,6:873,7:658,8:661,9:744,10:700,11:744,12:658,13:744,14:744,15:669,16:669,17:599};
const PERIODS:[string,string[]][]=[['Jan',['2027-01-12','2027-01-13']],['May',['2027-05-14','2027-05-15']],['Aug',['2027-08-03','2027-08-04']]];
for(const [name,dates] of PERIODS){
  for(const [i,price] of Object.entries(FLAT))
    ok(total(`centrico-${i}`,dates)===price*2,`C${i} ${name} flat ${price*2}`);
  ok(Object.keys(FLAT).length===17,`${name} all 17 priced`);
}
process.exit(fail?1:0);
