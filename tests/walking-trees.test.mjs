import {test} from 'node:test';
import assert from 'node:assert/strict';
import {walkingDirection,stepWalker} from '../dist/walking.js';
import {TREE_BREAK_SPEED,sweptTreeImpact} from '../dist/tree-physics.js';
import {SpatialHash,collisionResolve} from '../dist/core.js';

test('walking arrows follow screen directions for every camera heading, with normalized diagonals',()=>{
  for(const heading of [0,Math.PI/2,Math.PI,-1.776]){
    const right=walkingDirection({right:true},heading),up=walkingDirection({forward:true},heading);
    assert.ok(right.x*-Math.cos(heading)+right.z*Math.sin(heading)>.999);
    assert.ok(up.x*Math.sin(heading)+up.z*Math.cos(heading)>.999);
    const diagonal=walkingDirection({right:true,forward:true},heading);assert.ok(Math.abs(Math.hypot(diagonal.x,diagonal.z)-1)<1e-10);
    const foot={x:0,z:0,heading};for(let i=0;i<60;i++)stepWalker(foot,{right:true},heading,1/60);
    assert.ok(Math.abs(foot.x*up.x+foot.z*up.z)<1e-8,'Strafing must not spiral as the person turns');
    for(let i=0;i<30;i++)stepWalker(foot,{},heading,1/60);assert.equal(foot.vx,0);assert.equal(foot.vz,0);
  }
});
test('tree impacts distinguish slow, fast, glancing and already-broken trees',()=>{
  const tree={x:0,z:0,radius:.23,broken:false};
  const before={x:0,z:-2.5,heading:0};
  assert.ok(sweptTreeImpact(tree,before,{x:0,z:-2.2,heading:0,speed:3}).speed<TREE_BREAK_SPEED);
  assert.ok(sweptTreeImpact(tree,before,{x:0,z:-1.7,heading:0,speed:18}).speed>TREE_BREAK_SPEED);
  const glance=sweptTreeImpact(tree,{x:1.15,z:-2,heading:0},{x:1.15,z:-.4,heading:0,speed:18});
  assert.ok(!glance||glance.speed<TREE_BREAK_SPEED);
  assert.equal(sweptTreeImpact({...tree,broken:true},before,{x:0,z:0,heading:0,speed:18}),null);
});
test('a broken trunk stops blocking vehicles and walkers; intact trunks remain solid',()=>{
  const index=new SpatialHash(10),points=[{x:-.25,z:-.25},{x:.25,z:-.25},{x:.25,z:.25},{x:-.25,z:.25}],tree={points,active:true};index.insert(tree,points);
  assert.ok(collisionResolve({x:0,z:-.4},.4,index)>0);tree.active=false;
  assert.equal(collisionResolve({x:0,z:-.4},.4,index),0);
});
