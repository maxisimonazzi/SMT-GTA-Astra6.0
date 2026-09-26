import {test} from 'node:test';
import assert from 'node:assert/strict';
import {POLE_BREAK_SPEED,reboundVehicle} from '../dist/pole-physics.js';
import {PALM_BREAK_SPEED,sweptTreeImpact} from '../dist/tree-physics.js';
import {stepVehicle} from '../dist/core.js';

test('lamp posts have a higher normal impact threshold than palms',()=>{
 assert.ok(POLE_BREAK_SPEED>PALM_BREAK_SPEED+5);
 const post={x:0,z:0,radius:.12,broken:false},before={x:0,z:-2.5,heading:0};
 assert.ok(sweptTreeImpact(post,before,{x:0,z:-2,heading:0,speed:20}).speed<POLE_BREAK_SPEED);
 assert.ok(sweptTreeImpact(post,before,{x:0,z:-2,heading:0,speed:26}).speed>POLE_BREAK_SPEED);
});
test('a frontal post impact rebounds while the accelerator remains held',()=>{
 const car={x:0,z:-2,heading:0,speed:12,steer:0},before={x:0,z:-2.5};
 reboundVehicle(car,before,{nx:0,nz:-1});assert.ok(car.speed<-5);
 for(let i=0;i<18;i++)stepVehicle(car,{forward:true},1/60);
 assert.ok(car.z<before.z-1,'The car must visibly separate from the post');assert.ok(car.speed<0);
});
test('a glancing post impact deflects lateral velocity without reversing the entire car',()=>{
 const car={x:0,z:0,heading:0,speed:14,steer:0};
 reboundVehicle(car,{x:0,z:-.3},{nx:Math.sqrt(.84),nz:-.4});
 assert.ok(car.speed>8);assert.ok(car.impactVX>5);
 const dot=car.impactVX*Math.sqrt(.84)+car.speed*(-.4);assert.ok(dot>0,'Reflected velocity points away from the surface');
});
