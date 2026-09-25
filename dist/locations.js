import {project,polygonCenter,distance} from './core.js';
// Names come from actual OSM ways. Mission stops are on drivable streets.
export function makeLocations(map,data){
 const nodes=new Map();for(const s of map.segments)for(const [id,p] of [[s.ai,s.a],[s.bi,s.b]]){if(!nodes.has(id))nodes.set(id,{...p,names:new Set()});nodes.get(id).names.add(s.road.name);}
 const safe=(p,name)=>{const q=map.nearRoad(p),s=q.seg;const margin=Math.min(.35,13/s.len),t=Math.max(margin,Math.min(1-margin,q.t));return{x:s.a.x+(s.b.x-s.a.x)*t,z:s.a.z+(s.b.z-s.a.z)*t,name};};
 const cross=(a,b,name)=>{const found=[...nodes.values()].find(n=>[...n.names].some(s=>s.startsWith(a))&&[...n.names].some(s=>s.startsWith(b)));if(!found)throw Error(`Cruce OSM ausente: ${a} / ${b}`);return safe(found,name||`${a} y ${b}`);};
 const landmark=(id,name)=>{const e=data.elements.find(e=>e.id===id);if(!e?.geometry)throw Error(`Hito OSM ausente: ${id}`);const c=polygonCenter(e.geometry.map(project));return safe(c,name);};
 return{
  plaza:cross('San Martín','25 de Mayo','Plaza Independencia · San Martín / 25 de Mayo'),
  catedral:landmark(98348068,'Catedral · 24 de Septiembre'),
  casa:cross('Congreso de Tucumán','San Lorenzo','Casa Histórica · acceso por Congreso / San Lorenzo'),
  merced:landmark(98822064,'Basílica de La Merced · 24 de Septiembre'),
  mendoza:cross('Mendoza','Junín','Mendoza y Junín'),
  santiago:cross('Santiago del Estero','25 de Mayo','Santiago del Estero y 25 de Mayo'),
  yrigoyen:landmark(90620241,'Plaza Hipólito Yrigoyen'),
  avellaneda:cross('24 de Setiembre','Avenida Avellaneda','24 de Septiembre y Av. Avellaneda'),
  sanjuan:cross('San Juan','Junín','San Juan y Junín'),
  laprida:cross('Laprida','Córdoba','Laprida y Córdoba')
 };
}
