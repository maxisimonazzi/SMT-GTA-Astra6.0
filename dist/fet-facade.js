import * as THREE from 'three';
import {box} from './actors.js';
import {plain,rectifiedCutout} from './landmarks.js';

const plaster=plain(0xc3b28e),roof=plain(0x65635a),iron=plain(0x292e2a),base=plain(0x888477);

// Casa Frías Helguera / Federación Económica, San Martín 427.
// Marcelo Ois Lagarde, 23 July 2006, CC BY-SA 3.0. Coordinates use the
// original 1149 × 1532 image. The photograph crops the highest finials;
// height, depth, hidden lower wall and unseen elevations are approximate.
export function createFet(g,p){
 const {width:w,depth:d}=p,z=d/2;
 // Keep the solid roof below the cornice. A thin silhouette backing supplies
 // the photographed crown instead of a tall rectangular block behind it.
 box(g,plaster,0,6.2,0,w,12.4,d);
 box(g,roof,0,12.43,-.12,w,.12,d-.24);
 const front=new THREE.Group();front.name='fet:photographic-front';g.add(front);
 const quad=[[36,155],[1135,451],[1121,1408],[13,1430]];
 const outline=[
  [42,38],[200,63],[396,153],[431,136],[431,48],[498,9],
  [638,42],[781,101],[783,275],[827,286],[942,333],[1065,371],[1138,404],
  [1125,1270],[1012,1274],[1008,1328],[924,1329],
  [882,1240],[805,1234],[801,1404],[345,1435],[343,1246],[15,1238]
 ];
 rectifiedCutout(front,'fet',outline,0,6.60,z+.075,w,12.70,quad,plaster);
 // Cars hide the bottom of the small left-hand opening in the source.
 // Continue that grille with simple ironwork instead of baking a parked car
 // into the wall. The remaining photo occlusions are not surveyed geometry.
 const x=-w*.395,doorWidth=w*.107;
 box(front,iron,x,1.27,z+.027,doorWidth,2.45,.06);
 for(let i=0;i<8;i++)box(front,base,x-doorWidth/2+(i+.5)*doorWidth/8,1.27,z+.068,.025,2.45,.035);
 for(const y of [.42,1.35,2.30])box(front,base,x,y,z+.073,doorWidth,.035,.035);
 box(g,base,0,.17,z+.015,w,.30,.12);
 g.userData.referencePhoto='Federación Económica de Tucumán 02.JPG (2006)';
 g.userData.photoApproximation='Rectified historical facade; cropped finials and concealed lower wall remain approximate.';
}
