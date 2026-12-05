import assert from 'node:assert/strict';
import {createTapSpeed,tapSpeedWindow,tapSpeedMultipliers} from '../dist/tap-speed.mjs';

assert.deepEqual(tapSpeedMultipliers,[1,2,3]);
const speed=createTapSpeed();
const tap=(action,token,time)=>{const value=speed.press(action,token,time);speed.release(token);return value};

// A genuine double/triple tap holds its selected tier without a timer. Releasing
// immediately reports normal speed, while preserving a short unfinished chain.
assert.equal(speed.press('forward','KeyW',0),1);
assert.equal(speed.press('forward','KeyW',80),1,'Keyboard repeat cannot boost');
assert.equal(speed.release('KeyW'),true);
assert.equal(speed.multiplier('forward'),1);
assert.equal(speed.press('forward','KeyW',180),2);
assert.equal(speed.multiplier('forward'),2);
assert.equal(speed.press('forward','KeyW',3000),2,'A held boost does not expire or rise on repeat');
speed.release('KeyW');
assert.equal(speed.press('forward','KeyW',3050),1,'A long hold is not a new rapid tap');
speed.release('KeyW');
assert.equal(tap('forward','KeyW',3150),2);
assert.equal(speed.press('forward','KeyW',3250),3);
assert.equal(speed.press('forward','KeyW',9000),3);
speed.release('KeyW');
assert.equal(speed.multiplier('forward'),1);
speed.reset();
for(let i=0;i<7;i++)assert.equal(tap('reverse','ArrowDown',i*80),Math.min(3,i+1),'Extra taps stay at the third tier');

// W/Up and S/Down are aliases. Simultaneous keys never count as taps and the
// remaining alias keeps its existing hold until every physical key is released.
speed.reset();
assert.equal(speed.press('forward','KeyW',0),1);
assert.equal(speed.press('forward','ArrowUp',50),1);
speed.release('KeyW');assert.equal(speed.multiplier('forward'),1);
assert.equal(speed.press('forward','KeyW',100),1);
speed.release('ArrowUp');speed.release('KeyW');
assert.equal(speed.press('forward','ArrowUp',200),2,'Released aliases can complete the same directional tap chain');
assert.equal(speed.press('forward','KeyW',240),2);
speed.release('ArrowUp');assert.equal(speed.multiplier('forward'),2);
speed.release('KeyW');assert.equal(speed.multiplier('forward'),1);

// Opposing directions clear the old speed, including an active boosted hold.
// Holding both sides cannot prepare a hidden boost for when one side releases.
speed.reset();
tap('forward','KeyW',0);tap('forward','KeyW',80);speed.press('forward','KeyW',160);
assert.equal(speed.multiplier('forward'),3);
assert.equal(speed.press('reverse','KeyS',200),1);
assert.equal(speed.multiplier('forward'),1);
speed.release('KeyS');assert.equal(speed.press('reverse','KeyS',260),1,'Opposing held key prevents building a neutral-axis boost');
speed.release('KeyW');assert.equal(speed.multiplier('reverse'),1);
speed.release('KeyS');assert.equal(speed.press('forward','KeyW',300),1,'Reversing direction breaks the previous tap chain');
speed.release('KeyW');

// Flight height is a separate axis. Pointer tokens use exactly the same rules.
speed.reset();
tap('forward','ArrowUp',0);speed.press('forward','ArrowUp',100);
tap('rise','pointer:7:rise',110);tap('rise','pointer:7:rise',190);
assert.equal(speed.press('rise','KeyR',270),3);
assert.equal(speed.multiplier('forward'),2,'Vertical taps do not reset forward movement');
assert.equal(speed.press('descend','PageDown',300),1);
assert.equal(speed.multiplier('rise'),1);
assert.equal(speed.multiplier('forward'),2);
speed.reset();
tap('descend','KeyC',10);tap('descend','KeyC',90);assert.equal(speed.press('descend','PageDown',170),3);

// The time window has inclusive endpoints; stale or backwards event clocks
// restart at normal speed. Invalid input cannot create or steal a held token.
speed.reset();
tap('forward','KeyW',100);
assert.equal(tap('forward','KeyW',100+tapSpeedWindow),2);
assert.equal(tap('forward','KeyW',101+tapSpeedWindow*2),1);
assert.equal(tap('forward','KeyW',50),1);
assert.equal(speed.press('unknown','KeyQ',60),1);
assert.equal(speed.press('forward','',60),1);
assert.equal(speed.press('forward','KeyW',NaN),1);
assert.equal(speed.multiplier('forward'),1);
assert.equal(speed.release('unheld'),false);
speed.press('forward','KeyW',1000);
assert.equal(speed.press('rise','KeyW',1100),1);
assert.equal(speed.multiplier('rise'),1,'One physical token cannot own two actions');
speed.release('KeyW');assert.equal(speed.multiplier('forward'),1);

// Menus, blur, era changes and transport changes all use the same full reset.
speed.reset();
tap('forward','KeyW',0);speed.press('forward','KeyW',90);
tap('descend','KeyC',0);speed.press('descend','KeyC',90);
speed.reset();
for(const action of ['forward','reverse','rise','descend'])assert.equal(speed.multiplier(action),1);
assert.equal(speed.release('KeyW'),false);
assert.equal(speed.press('forward','ArrowUp',100),1);
assert.equal(speed.press('descend','PageDown',100),1);
console.log('Tap-speed checks passed: three held tiers, release and timeout behavior, repeat suppression, aliases, opposite-key cancellation, independent flight height, pointer input, clock boundaries and full resets.');
