// Supplemental landmark envelopes: street side and address verified against the
// institutions; dimensions without OSM footprints remain visual approximations.
// Front coordinates follow the local OSM street alignment, not cadastral surveys.
import {project,polygonCenter} from './core.js';
export const PLACE_SOURCES={
 north:'https://www.cajapopular.gov.ar/index.php/museo/',
 jockey:'https://jockeyclubtucuman.com/contacto',
 padilla:'https://enteculturaltucuman.gob.ar/museo-provincial-casa-padilla/',
 fet:'https://fet.com.ar/public/contacto',
 hacienda:'https://hacienda.mecontuc.gob.ar/',
 corona:'https://enteculturaltucuman.gob.ar/gestor/wp-content/uploads/2017/02/Solar-Tucum%C3%A1n-Turismo.pdf',
 bluebell:'https://bluebell.com.ar/index.php/sucursales-3/',
 pizzada:'https://www.tucumanturismo.gob.ar/articulos/articulo/174/bares-y-restaurantes',
 hospital:'https://msptucuman.gov.ar/hospitales/hospital-de-dia-presidente-nestor-c-kirchner/',
 mayo:'https://clinicamayo.com.ar/contacto-reclamo/'
};
export function rectangleAtFront(front,width,depth,rotation){
 const nx=Math.sin(rotation),nz=Math.cos(rotation),tx=Math.cos(rotation),tz=-Math.sin(rotation);
 return [[-width/2,0],[width/2,0],[width/2,-depth],[-width/2,-depth],[-width/2,0]].map(([u,v])=>({x:front.x+tx*u+nx*v,z:front.z+tz*u+nz*v}));
}
export function cityPlaces(data){
 const list=[
  {id:'jockey',name:'Jockey Club',address:'San Martín 451',front:{x:44,z:-55.7},width:20,depth:31,height:19,rotation:-.205},
  {id:'caja',name:'Caja Popular de Ahorros',address:'San Martín 469',front:{x:23.7,z:-59.92},width:21.3,depth:33,height:22,rotation:-.205},
  {id:'teatro',name:'Teatro Mercedes Sosa',address:'San Martín 479',front:{x:-1.7,z:-65.2},width:30.2,depth:49,height:17,rotation:-.205},
  {id:'fet',name:'Casa Frías Helguera · Federación Económica',address:'San Martín 427',front:{x:65.2,z:-51.29},width:21.5,depth:30,height:18,rotation:-.205},
  {id:'corona',name:'Ex Hotel Corona · Información Turística',address:'24 de Septiembre 498',front:{x:-38,z:91.35},width:16.5,depth:23.5,height:36,rotation:Math.PI-.205},
  {id:'nougues',name:'Casa Nougués · Ente Tucumán Turismo',address:'24 de Septiembre 484',front:{x:-21.4,z:94.80},width:17.4,depth:28,height:16,rotation:Math.PI-.205},
  {id:'pizzada',name:'La Pizzada Centro',address:'25 de Mayo 22 / 24 de Septiembre',front:{x:-62.3,z:57.4},width:9.6,depth:25,height:7.1,rotation:1.359},
  {id:'bluebell',name:'Blue Bell · Plaza Independencia',address:'25 de Mayo 26',front:{x:-60.4,z:47.0},width:10.2,depth:26,height:7.1,rotation:1.359},
  // 11.22 m east frontage in the provincial heritage catalogue; the envelope,
  // positioning on the local road and simplified rear courtyards remain approximate.
  {id:'padilla',name:'Museo Casa Padilla',address:'25 de Mayo 36',front:{x:-54.5,z:18.6},width:11.22,depth:66,height:8.6,rotation:1.359},
 ];
 for(const p of list)p.points=rectangleAtFront(p.front,p.width,p.depth,p.rotation);
 const treasury=data.elements.find(e=>e.id===109353323);
 if(treasury){const points=treasury.geometry.map(project),a=points[3],b=points[4],dx=b.x-a.x,dz=b.z-a.z;
 list.push({id:'hacienda',name:'Secretaría de Hacienda',address:'San Martín 362 / Laprida',points,front:{x:(a.x+b.x)/2,z:(a.z+b.z)/2},width:Math.hypot(dx,dz),depth:37,height:29,rotation:Math.atan2(-dz,dx),osmId:treasury.id});}
 const hospital=data.elements.find(e=>e.id===337815028);if(hospital){const points=hospital.geometry.map(project);list.push({id:'hospital',name:'Hospital de Día Néstor Kirchner',address:'Mendoza 128',points,front:{x:545.8,z:-106.82},width:48.8,depth:58,height:22.5,rotation:Math.PI-.203,osmId:hospital.id});}
 const mayo=data.elements.find(e=>e.id===1551315096);if(mayo){const points=mayo.geometry.map(project);list.push({id:'mayo',name:'Clínica Mayo',address:'9 de Julio 279',points:rectangleAtFront({x:-155.2,z:457.33},16.1,13.3,1.357),front:{x:-155.2,z:457.33},width:16.1,depth:13.3,height:18,rotation:1.357,osmId:mayo.id,approximateFootprint:true});}
 return list.map(p=>({...p,center:polygonCenter(p.points),approximateHeight:true,approximateFootprint:p.approximateFootprint||!p.osmId}));
}
