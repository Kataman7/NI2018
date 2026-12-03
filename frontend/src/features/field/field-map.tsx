import {useEffect,useRef,useState} from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {Alert,AlertDescription} from '@/components/ui/alert';
import type {Model} from './shared';

export default function FieldMap({location,destinations}:{location:Model<'LocationView'>;destinations:Model<'DestinationView'>[]}){
 const ref=useRef<HTMLDivElement>(null),[failed,setFailed]=useState(false);
 useEffect(()=>{
  const map=L.map(ref.current!,{scrollWheelZoom:false}).setView([location.latitude,location.longitude],13);
  const tiles=L.tileLayer(import.meta.env.VITE_MAP_TILE_URL||'https://tile.openstreetmap.org/{z}/{x}/{y}.png',{
    maxZoom:19,attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  }).addTo(map);
  tiles.on('tileerror',()=>setFailed(true));
  L.circleMarker([location.latitude,location.longitude],{radius:7,color:'#16a34a'}).addTo(map).bindTooltip('Last recorded location');
  for(const point of destinations){
    const label=document.createElement('span');label.textContent=point.name;
    L.circleMarker([point.latitude,point.longitude],{radius:6,color:'#2563eb'}).addTo(map).bindTooltip(label);
  }
  if(destinations.length) map.fitBounds(L.latLngBounds([[location.latitude,location.longitude],...destinations.map(p=>[p.latitude,p.longitude] as L.LatLngTuple)]),{padding:[20,20],maxZoom:13});
  return ()=>{map.remove();};
 },[location,destinations]);
 return <>{failed&&<Alert><AlertDescription>Some map tiles could not load. Coordinates and destinations remain available.</AlertDescription></Alert>}
 <div ref={ref} className="isolate h-64 w-full rounded-lg" role="region" aria-label="Location and destination map"/>
 <a href="https://www.openstreetmap.org/fixthemap" className="text-sm underline" target="_blank" rel="noreferrer">Report a map issue</a></>;
}
