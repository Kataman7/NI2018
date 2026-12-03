import {lazy,Suspense,useState} from 'react';
import {LocateFixed,MapPin} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {Empty,EmptyHeader,EmptyTitle,EmptyMedia} from '@/components/ui/empty';
import {Badge} from '@/components/ui/badge';
import {Alert,AlertDescription} from '@/components/ui/alert';
import {api,errorMessage} from '@/services/api';
import {dated,Loading,useFieldRefresh,type Model} from './shared';
const FieldMap=lazy(()=>import('./field-map'));

export function Position({value,destinations=[]}:{value:Model<'LocationCurrent'>;destinations?:Model<'DestinationView'>[]}){
 const refresh=useFieldRefresh();
 const [waiting,setWaiting]=useState(false),[error,setError]=useState('');
 const location=value.location;
 const [showMap,setShowMap]=useState(false);
 function locate(){
   setError('');
   if(!navigator.geolocation){setError('Location is unavailable in this browser. You can enter coordinates manually.');return;}
   setWaiting(true);
   navigator.geolocation.getCurrentPosition(async fix=>{
     try{
       await api.post('/locations',{latitude:fix.coords.latitude,longitude:fix.coords.longitude,accuracy:fix.coords.accuracy,
         recordedAt:new Date(fix.timestamp).toISOString(),source:'EXTERNAL'});
       await refresh();
     }catch(e){setError(errorMessage(e));}finally{setWaiting(false);}
   },e=>{
     setError(e.code===1?'Location permission was denied. You can enter coordinates manually.':'No position fix was available. You can enter coordinates manually.');
     setWaiting(false);
   },{maximumAge:0,timeout:8000});
 }
 const action=<Button disabled={waiting} onClick={locate}><LocateFixed data-icon="inline-start"/>{waiting?'Finding location…':'Use my location'}</Button>;
 return <>{location?
   <div className="grid gap-3"><p>{location.latitude.toFixed(5)}, {location.longitude.toFixed(5)}{location.accuracy!=null?' · ±'+location.accuracy.toFixed(0)+' m':''}</p>
   <p className="text-sm text-muted-foreground">{dated(location.recordedAt)} · {location.source} · <Badge variant="secondary">{value.freshness}</Badge></p>
   <div className="flex flex-wrap gap-2">{action}<Button variant="outline" onClick={()=>setShowMap(!showMap)}>{showMap?'Hide map':'Load map'}</Button></div>
   {showMap?<Suspense fallback={<Loading/>}><FieldMap location={location} destinations={destinations}/></Suspense>:<p className="text-sm text-muted-foreground">Loading the map shares the visible area with OpenStreetMap.</p>}</div>:
   <div className="grid min-h-56 place-items-center rounded-lg border border-border py-4"><div className="grid justify-items-center gap-3"><Empty className="p-0"><EmptyHeader><EmptyMedia><MapPin/></EmptyMedia><EmptyTitle>No location recorded.</EmptyTitle></EmptyHeader></Empty>{action}<p className="text-center text-sm text-muted-foreground">Location shared only when you choose.</p></div></div>}
   {error&&<Alert variant="destructive"><AlertDescription>{error}</AlertDescription></Alert>}</>;
}
