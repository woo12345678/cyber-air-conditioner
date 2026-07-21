const assert=require('node:assert/strict');
const Climate=require('../climate-engine.js');

const cooling={roomTemp:31,humidity:68,frost:0,comfort:0};
for(let i=0;i<600;i++)Climate.stepClimate(cooling,{powered:true,targetTemp:18,fan:5,mode:'cool'},1/60);
assert(cooling.roomTemp<29,'강한 냉방은 실내 온도를 실제로 내려야 합니다.');
assert(cooling.humidity<68,'냉방은 습도를 조금 낮춰야 합니다.');

const resting={roomTemp:25,humidity:45,frost:0,comfort:0};
for(let i=0;i<600;i++)Climate.stepClimate(resting,{powered:false,targetTemp:16,fan:5,mode:'cool'},1/60);
assert(resting.roomTemp>25,'전원이 꺼지면 실내 온도는 외기 온도로 돌아가야 합니다.');

assert.equal(Climate.clampTarget(9),16);
assert.equal(Climate.clampTarget(40),30);
console.log('PASS: cyber AC climate cooling, humidity and target bounds');
