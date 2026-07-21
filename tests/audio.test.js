const assert=require('node:assert/strict');
const Audio=require('../audio-engine.js');
const quiet=Audio.mixProfile('cool',1),turbo=Audio.mixProfile('turbo',5);
assert(turbo.airGain>quiet.airGain,'터보는 바람 소리가 더 커야 합니다.');
assert(turbo.fanGain>=.09,'휴대폰에서 팬 소리가 들릴 최소 게인이 필요합니다.');
assert(turbo.airHz>=700,'휴대폰 스피커용 바람 중역대가 필요합니다.');
assert(turbo.humHz>=110,'컴프레서가 서브베이스에만 머물면 안 됩니다.');
assert.equal(typeof Audio.create,'function');
console.log('PASS: cyber AC layered phone-friendly sound mix');
