import {distance, nearestOnSegment, pointInPolygon, polygonCenter, project} from './core.js';
import {plazaEnvelope} from './public-spaces.js';

// Shared by the ground baker and vegetation placement. Coordinates retained
// from OSM stay in the map projection; hand-drawn anchors are stored as lat/lon.
export const PARK_IDS=Object.freeze({independencia:83586371,sanMartin:368765199,alberdi:87317878,yrigoyen:90620241});
const cache=new WeakMap();
const municipalPlan='https://aycrevista.com.ar/obras/jerarquizacion-y-puesta-en-valor-de-la-plaza-independencia-y-su-entorno-san-miguel-de-tucuman/';
const materialSource='https://www.mediterraneosa.com.ar/plaza-independencia-en-san-miguel-de-tucuman/';
const xy=(lat,lon)=>project({lat,lon});
const copy=points=>points.map(({x,z})=>({x,z}));
const close=points=>distance(points[0],points.at(-1))<.001?copy(points):[...copy(points),{...points[0]}];
function circle(center,radius,count=48){return Array.from({length:count},(_,i)=>({x:center.x+Math.cos(i*Math.PI*2/count)*radius,z:center.z+Math.sin(i*Math.PI*2/count)*radius}));}
function frame(points){
 const corners=plazaEnvelope(points,0),center=polygonCenter(corners);
 let edge=null;
 for(let i=0;i<corners.length;i++){const a=corners[i],b=corners[(i+1)%corners.length],dx=b.x-a.x,dz=b.z-a.z;if(Math.abs(dx)>Math.abs(dz)){edge={dx,dz};break;}}
 const len=Math.hypot(edge.dx,edge.dz),sign=edge.dx<0?-1:1,ux=edge.dx/len*sign,uz=edge.dz/len*sign;
 return {center,ux,uz,vx:-uz,vz:ux,at:(x,z)=>({x:center.x+ux*x-uz*z,z:center.z+uz*x+ux*z})};
}
function square(center,half,rotation,cut=0){
 const coords=cut?[[half-cut,-half],[half,-half+cut],[half,half-cut],[half-cut,half],[-half+cut,half],[-half,half-cut],[-half,-half+cut],[-half+cut,-half]]:[[-half,-half],[half,-half],[half,half],[-half,half]];
 const c=Math.cos(rotation),s=Math.sin(rotation);
 return coords.map(([x,z])=>({x:center.x+x*c-z*s,z:center.z+x*s+z*c}));
}
function insetOutline(points,inset){
 const f=frame(points),coords=points.map(p=>({u:(p.x-f.center.x)*f.ux+(p.z-f.center.z)*f.uz,v:(p.x-f.center.x)*f.vx+(p.z-f.center.z)*f.vz}));
 const halfU=Math.max(...coords.map(p=>Math.abs(p.u))),halfV=Math.max(...coords.map(p=>Math.abs(p.v)));
 return coords.map(p=>f.at(p.u*Math.max(0,halfU-inset)/halfU,p.v*Math.max(0,halfV-inset)/halfV));
}
function offsetLine(points,offset){
 const loop=distance(points[0],points.at(-1))<.001,src=loop?points.slice(0,-1):points;
 const result=src.map((p,i)=>{
  const a=src[i?i-1:loop?src.length-1:0],b=src[i<src.length-1?i+1:loop?0:src.length-1];
  const normal=(from,to)=>{const length=distance(from,to)||1;return{x:-(to.z-from.z)/length,z:(to.x-from.x)/length};};
  const before=normal(a,p),after=normal(p,b);
  const n=i===0&&!loop?after:i===src.length-1&&!loop?before:{x:before.x+after.x,z:before.z+after.z};
  const length=Math.hypot(n.x,n.z)||1,unit={x:n.x/length,z:n.z/length},reference=i===src.length-1&&!loop?before:after;
  const miter=Math.min(1.7,1/Math.max(.6,unit.x*reference.x+unit.z*reference.z));
  return{x:p.x+unit.x*offset*miter,z:p.z+unit.z*offset*miter};
 });
 return loop?close(result):result;
}
function path(layout,id,points,width,material='porphyry',role='path',guards=false){
 layout.paths.push({id,points:copy(points),width,material,role});
 if(guards)for(const side of [-1,1])layout.paths.push({id:`${id}-guard-${side}`,points:offsetLine(points,side*(width/2-.45)),width:.55,material:'granite',role:'guard',boundaryOf:id});
}
function area(layout,id,points,material='porphyry',role='forecourt'){layout.areas.push({id,points:copy(points),material,role});}
function perimeter(layout,park,width=3.6,material='granite'){
 path(layout,`${park.id}-perimeter`,close(insetOutline(park.points,width/2)),width,material,'perimeter');
}
function independence(map,park,layout){
 layout.sources.push(
  {title:'Proyecto municipal de puesta en valor, láminas de trazado y mobiliario (2021)',url:municipalPlan,kind:'plan'},
  {title:'Obra ejecutada: solados de pórfido y guardas de granito',url:materialSource,kind:'materials'}
 );
 layout.approximation='Ejes y contorno OSM; anchuras y guardas interpretadas proporcionalmente de la lámina municipal de 2021, sin levantamiento métrico. Vegetación y mobiliario no relevados individualmente.';
 const widths={112531375:15.2,112531360:10,112531366:10,112531376:5.4,112531381:5.4,112531382:5.4,112531384:5.4,601883910:4.4,601883911:5.8,601883912:10.8,601883913:10.8,603558855:3.5,1250584508:3.5,1250584509:4.4};
 for(const [id,width]of Object.entries(widths)){
  const road=map.roads.find(r=>r.id===Number(id));if(!road)continue;
  // The north bypasses share the widened axis: they must not draw additional
  // parallel inlays inside that single paved approach to the amphitheatre.
  path(layout,Number(id),road.points,width,'porphyry',Number(id)===112531375?'perimeter':'path',![601883910,601883911,603558855,1250584508,1250584509].includes(Number(id)));
 }
 const center=xy(-26.8304818,-65.2038419),rotation=Math.atan2(frame(park.points).uz,frame(park.points).ux);
 area(layout,'independencia-central',square(center,13.7,rotation,4.7));
 path(layout,'independencia-central-guard',close(square(center,12.5,rotation,4.2)),.6,'granite','guard');
 layout.paths.at(-1).boundaryOf='independencia-central';
 path(layout,'independencia-libertad-guard',close(square(center,5.7,rotation)),.65,'granite','guard');
 layout.paths.at(-1).inlay=true;
 const amphi=xy(-26.830179,-65.203786),fountain=xy(-26.8307448,-65.2039015);
 area(layout,'independencia-amphitheatre',circle(amphi,10.4),'granite','amphitheatre');
 area(layout,'independencia-fountain-court',circle(fountain,11.3),'porphyry','fountain-court');
 // The 2021 plan widens the north/south axis around its existing dry amphitheatre
 // and fountain. Retain both OSM curved bypasses instead of inventing a new site.
 const north=map.roads.find(r=>r.id===112531375)?.points[1];
 if(north)path(layout,'independencia-north-axis',[north,amphi,center],10.8,'porphyry','axis',true);
 const mast=xy(-26.830268,-65.20415),f=frame(park.points);
 area(layout,'independencia-mast-court',[
  {x:mast.x-f.ux*7-f.vx*10,z:mast.z-f.uz*7-f.vz*10},
  {x:mast.x+f.ux*13+f.vx*6,z:mast.z+f.uz*13+f.vz*6},
  {x:mast.x-f.ux*7+f.vx*10,z:mast.z-f.uz*7+f.vz*10}
 ],'granite','mast-court');
 layout.anchors={libertad:center,amphitheatre:amphi,fountain,mast};
}
function sanMartin(map,park,layout){
 layout.sources.push({title:'Referencia visual del prototipo local SMT-GTA claude; trazado manual, no relevamiento',kind:'approximate-reference'});
 layout.sources.push({title:'Municipalidad, recuperación de canteros y tres fuentes (2024)',url:'https://comunicacionsmt.gob.ar/contenido/4682/la-plaza-san-martin-volvio-a-brillar-en-el-acto-de-homenaje-al-libertador-de-ame',kind:'features'});
 layout.approximation='Contorno y monumento OSM. Ocho senderos y explanada interpretados de la referencia visual SMT-GTA claude; sus anchuras, solados y encuentros son aproximados. La fuente municipal confirma tres fuentes, no la geometría de los caminos.';
 const center=xy(-26.8390025,-65.2106891),ring=insetOutline(plazaEnvelope(park.points,0),2.2);
 perimeter(layout,park,4.2);
 for(let i=0;i<ring.length;i++){
  const a=ring[i],b=ring[(i+1)%ring.length];
  path(layout,`sanmartin-corner-${i}`,[a,center],4.4,'redtile');
  path(layout,`sanmartin-side-${i}`,[{x:(a.x+b.x)/2,z:(a.z+b.z)/2},center],5.2,'redtile');
 }
 area(layout,'sanmartin-central',circle(center,16),'redtile');
 path(layout,'sanmartin-central-guard',close(circle(center,15.6)),.6,'granite','guard');
 layout.paths.at(-1).boundaryOf='sanmartin-central';
 layout.anchors={monument:center};
}
function alberdi(map,park,layout){
 layout.sources.push({title:'Referencia visual del prototipo local SMT-GTA claude; trazado manual, no relevamiento',kind:'approximate-reference'});
 layout.approximation='Contorno y posición del monumento OSM. Conexiones peatonales interpretadas de la referencia visual SMT-GTA claude; no existe aquí un plano verificado de sus senderos. Anchuras y materiales aproximados.';
 const center=xy(-26.8217451,-65.2111866),f=frame(park.points),ring=insetOutline(plazaEnvelope(park.points,0),1.8);
 perimeter(layout,park,3.8);
 for(let i=0;i<ring.length;i++){
  const a=ring[i],b=ring[(i+1)%ring.length],p={x:(a.x+b.x)/2,z:(a.z+b.z)/2};
  path(layout,`alberdi-axis-${i}`,[p,center],Math.abs((p.x-center.x)*f.vx+(p.z-center.z)*f.vz)>35?5:3.6,'redtile');
 }
 const northCorners=[...ring].sort((a,b)=>a.z-b.z).slice(0,2);
 northCorners.forEach((p,i)=>path(layout,`alberdi-north-${i}`,[p,center],3.2,'redtile'));
 area(layout,'alberdi-monument-court',circle(center,11.2),'granite');
 layout.anchors={monument:center};
}
function yrigoyen(map,park,layout){
 layout.sources.push({title:'Referencia visual del prototipo local SMT-GTA claude; trazado manual, no relevamiento',kind:'approximate-reference'});
 layout.approximation='Contorno OSM. Eje ancho, pasos laterales y monumento interpretados de la referencia visual SMT-GTA claude y anclados por latitud/longitud; posiciones, anchuras y materiales interiores aproximados, sin plano municipal verificado.';
 perimeter(layout,park,3.8);
 path(layout,'yrigoyen-main-axis',[xy(-26.8366075,-65.2052895),xy(-26.8371914,-65.2054405)],16,'redtile','axis');
 path(layout,'yrigoyen-west',[xy(-26.8367512,-65.2059942),xy(-26.836868,-65.2054707)],3.6,'redtile');
 path(layout,'yrigoyen-east',[xy(-26.8369129,-65.2052694),xy(-26.8370477,-65.2046452)],3.6,'redtile');
 const center=xy(-26.8371106,-65.2054204);
 area(layout,'yrigoyen-monument-court',square(center,8,.23),'redtile');
 layout.anchors={monument:center};layout.memorialCenter=center;
}
const builders=new Map([[PARK_IDS.independencia,independence],[PARK_IDS.sanMartin,sanMartin],[PARK_IDS.alberdi,alberdi],[PARK_IDS.yrigoyen,yrigoyen]]);

export function getParkLayout(map,park){
 const build=builders.get(park.id);if(!build)return null;
 let layouts=cache.get(map);if(!layouts){layouts=new Map();cache.set(map,layouts);}if(layouts.has(park.id))return layouts.get(park.id);
 const layout={id:park.id,name:park.tags.name,clip:plazaEnvelope(park.points,0),paths:[],areas:[],sources:[{title:'OpenStreetMap: contorno de la plaza',url:`https://www.openstreetmap.org/way/${park.id}`,license:'ODbL',kind:'outline'}],approximation:''};
 build(map,park,layout);layouts.set(park.id,layout);return layout;
}

export function parkWalkways(layout,p,margin=0){
 if(!layout||!pointInPolygon(p,layout.clip))return false;
 for(const path of layout.paths)for(let i=1;i<path.points.length;i++)if(nearestOnSegment(p,path.points[i-1],path.points[i]).distance<=path.width/2+margin)return true;
 for(const area of layout.areas){if(pointInPolygon(p,area.points))return true;if(margin>0)for(let i=0;i<area.points.length;i++)if(nearestOnSegment(p,area.points[i],area.points[(i+1)%area.points.length]).distance<=margin)return true;}
 return false;
}
