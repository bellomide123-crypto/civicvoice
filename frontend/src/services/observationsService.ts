import { API_BASE_URL } from "./api";
import type { Observation, ObservationCreate } from "../types/observations";
function auth(token:string){return {Accept:"application/json",Authorization:"Bearer "+token};}
async function errorMessage(response:Response){try{const body=await response.json() as {detail?:string};if(body.detail)return body.detail;}catch{}return "Request failed";}
export async function getObservations(token:string):Promise<Observation[]>{const r=await fetch(API_BASE_URL+"/api/observations",{headers:auth(token)});if(!r.ok)throw new Error("Could not load observations (HTTP "+r.status+")");return await r.json() as Observation[];}
export async function submitObservation(payload:ObservationCreate,token:string):Promise<Observation>{const r=await fetch(API_BASE_URL+"/api/observations",{method:"POST",headers:{...auth(token),"Content-Type":"application/json"},body:JSON.stringify(payload)});if(!r.ok)throw new Error(await errorMessage(r));return await r.json() as Observation;}
export async function reviewObservation(id:number,status:"verified"|"rejected",note:string,token:string):Promise<Observation>{const r=await fetch(API_BASE_URL+"/api/observations/"+id+"/review",{method:"POST",headers:{...auth(token),"Content-Type":"application/json"},body:JSON.stringify({status,note})});if(!r.ok)throw new Error(await errorMessage(r));return await r.json() as Observation;}
