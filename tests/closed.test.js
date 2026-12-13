// 실행: node tests/closed.test.js  (index.html 안의 휴무 판정 함수를 그대로 꺼내 검사)
const fs=require("fs"),path=require("path"),assert=require("assert");
const src=fs.readFileSync(path.join(__dirname,"../index.html"),"utf8");
const cut=(a,b)=>{const i=src.indexOf(a),j=src.indexOf(b,i);if(i<0||j<0)throw new Error("not found: "+a);return src.slice(i,j);};
const code=cut("const OH=(()=>","const ICR=")+cut("const closedRanges=","const rowWarn=");
const mk=(start,k)=>new Function("d",'const DNK="월화수목금토일";const PL={s:"'+start+'"};const dayOf=()=>'+k+';const wdOf=k=>{const t=new Date(Date.parse(PL.s+"T00:00:00Z")+(k-1)*864e5);return (t.getUTCDay()+6)%7;};'+code+";return closeWarn(d);");
// 2026-12-14 = 월요일
const W=(h,k,start="2026-12-14")=>mk(start,k)({hours:h});
assert.strictEqual(W("11:00~21:00\n월요일 휴무",1),"1일차(월)는 쉬는 날이에요");
assert.strictEqual(W("11:00~21:00\n월요일 휴무",2),"","화요일은 영업");
assert.strictEqual(W("11:00~21:00\n수·목 휴무",3),"3일차(수)는 쉬는 날이에요");
assert.strictEqual(W("11:00~21:00\n7:00~22:30\n연말연시 휴무",1,"2026-12-30"),"1일차(12/30)는 휴무 기간이에요");
assert.strictEqual(W("11:00~21:00\n연말연시 휴무",3,"2026-12-30"),"3일차(1/1)는 휴무 기간이에요","해 넘김");
assert.strictEqual(W("11:00~21:00\n연말연시 휴무",1,"2026-12-14"),"","연말연시 아님");
assert.strictEqual(W("11:00~21:00\n12/29~1/3 휴무",1,"2026-12-29"),"1일차(12/29)는 휴무 기간이에요");
assert.strictEqual(W("11:00~21:00\n8/13~8/16 휴무",1,"2026-12-29"),"");
assert.strictEqual(W("11:00~21:00\n쉬는 날 불규칙",1),"","불규칙은 경고하지 않음(확인 필요 칩이 따로 있음)");
assert.strictEqual(W("",1),"");
assert.strictEqual(mk("","0")({hours:"월 휴무"}),"","날짜 미정은 경고 없음");
console.log("closed: all passed");
