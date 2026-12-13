// 실행: node tests/walk-route.test.js  (index.html 안의 길안내 순수 함수를 그대로 꺼내 검사)
const fs=require("fs"),path=require("path"),assert=require("assert");
const src=fs.readFileSync(path.join(__dirname,"../index.html"),"utf8");
const i=src.indexOf("const mxy="),j=src.indexOf("let MC=null",i);if(i<0||j<0)throw new Error("not found");
const f=new Function(src.slice(i,j).replace(/const remM=[\s\S]*?\n(?=\/\*)/,"")+";return{okLL,fmtM,projRoute,turnKo,stepKo,curStep};")();
const M=(type,modifier)=>({type,modifier});
// 좌표 검사
assert(f.okLL(35.68,139.76));assert(!f.okLL(48.8,2.3));assert(!f.okLL(NaN,139));assert(!f.okLL("35","139"));assert(!f.okLL(null,undefined));
// 거리 표기
assert.strictEqual(f.fmtM(300),"300m");assert.strictEqual(f.fmtM(3),"10m");assert.strictEqual(f.fmtM(1500),"1.5km");assert.strictEqual(f.fmtM(2000),"2km");
// 안내문
const S=[{maneuver:M("depart","north"),distance:300,name:"A"},{maneuver:M("turn","left"),distance:120,name:"큰길"},{maneuver:M("turn","sharp right"),distance:50,name:""},{maneuver:M("something-new","x"),distance:80},{maneuver:M("arrive"),distance:0}];
assert.strictEqual(f.stepKo(S,0),"300m 직진 후 좌회전 · 큰길");
assert.strictEqual(f.stepKo(S,1),"120m 직진 후 크게 우회전");
assert.strictEqual(f.stepKo(S,2),"50m 이동","알 수 없는 다음 동작은 이동");
assert.strictEqual(f.stepKo(S,3),"80m 직진 후 도착");
assert.strictEqual(f.stepKo(S,4),"목적지 도착");
assert.strictEqual(f.turnKo(M("roundabout")),"회전교차로 진입");assert.strictEqual(f.turnKo(M("turn","uturn")),"U턴");assert.strictEqual(f.turnKo(null),null);
// 경로 이탈 거리: 동쪽으로 약 111m(위도 0.001 아님, 경도 0.001≈91m @35°)
const c=[[35,139],[35,139.002]];
let r=f.projRoute(c,[35,139.001]);assert(r.off<1&&Math.abs(r.along-91)<3,JSON.stringify(r));
r=f.projRoute(c,[35.001,139.001]);assert(Math.abs(r.off-110.5)<2,"북쪽 110m 벗어남 "+r.off);
r=f.projRoute(c,[35,138.99]);assert(r.along===0&&r.off>800,"경로 앞쪽 밖");
// 현재 단계: pos 기준 15m 앞까지 다음 단계로
assert.strictEqual(f.curStep([0,300,420],0),0);assert.strictEqual(f.curStep([0,300,420],290),1);assert.strictEqual(f.curStep([0,300,420],500),2);
console.log("walk-route tests OK");
