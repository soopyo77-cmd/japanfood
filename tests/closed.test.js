// 실행: node tests/closed.test.js  (index.html 안의 휴무·일차 함수를 그대로 꺼내 검사)
const fs=require("fs"),path=require("path"),assert=require("assert");
const src=fs.readFileSync(path.join(__dirname,"../index.html"),"utf8");
const cut=(a,b)=>{const i=src.indexOf(a),j=src.indexOf(b,i);if(i<0||j<0)throw new Error("not found: "+a);return src.slice(i,j);};
const code=cut("const OH=(()=>","const ICR=")+cut("const dayOf=","const tripWarn=")+cut("const closedRanges=","const rowWarn=");
const mk=(PL)=>new Function("PL",code+";return{closeWarn,setDays,daysOf,inDay,rawDays};")(PL);
// 2026-12-14 = 월요일
const W=(h,k,start="2026-12-14",only=0)=>{const PL={n:7,a:{x:k},x:{},s:start};const f=mk(PL);return f.closeWarn({id:"x",hours:h},only);};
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
assert.strictEqual(W("월 휴무",0),"","날짜 미정은 경고 없음");
// 여러 일차
const PL={n:4,a:{},x:{},s:"2026-12-14"};const f=mk(PL);const d={id:"x",hours:"11:00~21:00\n월요일 휴무"};
f.setDays("x",[3,1,3]);assert.deepStrictEqual(f.daysOf(d),[1,3],"정렬·중복 제거");assert.strictEqual(PL.a.x,1);assert.deepStrictEqual(PL.x.x,[3]);
assert.ok(f.inDay(d,3)&&!f.inDay(d,2));
assert.strictEqual(f.closeWarn(d,0),"1일차(월)는 쉬는 날이에요","월요일인 1일차만 휴무");
assert.strictEqual(f.closeWarn(d,3),"","3일차만 볼 땐 영업");
f.setDays("x",[1]);assert.deepStrictEqual(f.daysOf(d),[1]);assert.strictEqual(PL.x.x,undefined);
f.setDays("x",[]);assert.deepStrictEqual(f.daysOf(d),[]);assert.strictEqual(PL.a.x,undefined,"모두 빼면 날짜 미정");
f.setDays("x",[2,6]);assert.deepStrictEqual(f.daysOf(d),[2],"여행 일수(4)를 넘는 일차는 무시");
assert.deepStrictEqual(f.rawDays("x"),[2,6]);
console.log("closed: all passed");
