// 실행: node tests/meal-hours.test.js  (index.html 안의 OH 파서와 끼니 함수를 그대로 꺼내 검사)
const fs=require("fs"),path=require("path"),assert=require("assert");
const src=fs.readFileSync(path.join(__dirname,"../index.html"),"utf8");
const cut=(a,b)=>{const i=src.indexOf(a),j=src.indexOf(b,i);if(i<0||j<0)throw new Error("not found: "+a);return src.slice(i,j);};
const code=cut("const OH=(()=>","const ICR=")+cut("const MEAL=[","const mealOk=")+'const mealOf=d=>d._v||"";const mealLbl=v=>({m:"아침",l:"점심",c:"카페·디저트",d:"저녁",b:"밤·술"})[v]||"";';
const f=new Function(code+";return{mealPos,mealSug,mealWarn};")();
const P=h=>f.mealPos({hours:h});
const eq=(h,exp,msg)=>assert.deepStrictEqual(P(h),exp,msg||h);
eq("11:00~21:00",["l","d"]);
eq("11:30~14:00, 17:00~21:00",["l","d"],"multiple ranges");
eq("17:00~다음날 2:00",["d","b"],"overnight");
eq("18:00~0:30",["d","b"],"midnight wrap");
eq("11:00~다음 날 01:00\n육수 소진 시 종료",["l","d","b"]);
eq("7:00~22:30\nL.O. 22:00\n연말연시 휴무",["m","l","d"]);
eq("24시간",["m","l","d","b"],"24h");
eq("",null,"empty");
eq("▸미소긴 みそ吟\n9:00~14:00",null,"market lines are unknown");
eq("평일 11:00~15:00, 17:00~21:00 / 주말·공휴일 11:00~21:00",["l","d"],"weekday/weekend");
eq("11:00~14:00\n월 휴무",["l"]);
eq("14:00~14:20",[],"too short overlaps nothing");
eq("8:00~",["m","l"],"open-ended = 8h guess");
eq("월·화 휴무",null,"only closures");
// 추천
assert.strictEqual(f.mealSug({hours:"7:00~22:30",cat:"라멘·면"}),"l","점심 우선");
assert.strictEqual(f.mealSug({hours:"17:00~다음날 2:00",cat:"전골·이자카야"}),"d");
assert.strictEqual(f.mealSug({hours:"6:30~10:00",cat:"향토 요리"}),"m");
assert.strictEqual(f.mealSug({hours:"21:30~다음날 4:00",cat:"라멘·면"}),"b");
assert.strictEqual(f.mealSug({hours:"",cat:"라멘·면"}),"","unknown = no default");
assert.strictEqual(f.mealSug({hours:"",cat:"디저트·카페"}),"c","cafe by category");
// 경고
const W=(h,v)=>f.mealWarn({hours:h,cat:"x",_v:v});
assert.strictEqual(W("17:00~23:00","l"),"점심으로 정했는데 17:00에 열어요");
assert.strictEqual(W("11:30~14:00","d"),"저녁으로 정했는데 14:00에 닫아요");
assert.strictEqual(W("11:00~21:00","l"),"");
assert.strictEqual(W("","l"),"","unknown hides");
assert.strictEqual(W("17:00~23:00","c"),"","cafe chip never warns");
console.log("meal-hours: all passed");
