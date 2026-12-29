import 'server-only';
import {workspace} from './access';
import type {Locale} from './domain';
import type {Department,Article,Ticket,RequestType} from './types';
export function must<T>(result:{data:T|null;error:unknown}):T{if(result.error||result.data===null)throw new Error('Data unavailable');return result.data}
export async function getPortal(l:Locale,c:string){
 const ctx=await workspace(l,c),{db,user}=ctx;
 const [dr,ar,tr,or]=await Promise.all([
 db.from('departments').select('id,name_en,name_ru,description_en,description_ru,icon').eq('company_id',c).eq('enabled',true).order('position'),
 db.from('articles').select('id,title_en,title_ru,published,updated_at').eq('company_id',c).eq('published',true).order('updated_at',{ascending:false}).limit(3),
 db.from('tickets').select('id,reference,subject,status,priority,created_at,department_id').eq('company_id',c).eq('requester_id',user.id).order('created_at',{ascending:false}).limit(3),
 db.from('onboarding_assignments').select('task_id,completed_at').eq('company_id',c).eq('user_id',user.id)
 ]);
 const assignments=must(or);
 return {...ctx,departments:must(dr) as Department[],articles:must(ar) as Article[],tickets:must(tr) as Ticket[],done:assignments.filter(a=>a.completed_at).length,total:assignments.length};
}
export async function getDepartments(l:Locale,c:string){const {db}=await workspace(l,c);return must(await db.from('departments').select('id,name_en,name_ru,description_en,description_ru,icon').eq('company_id',c).eq('enabled',true).order('position')) as Department[]}
export async function getTypes(l:Locale,c:string){const {db}=await workspace(l,c);return must(await db.from('request_types').select('id,department_id,name_en,name_ru').eq('company_id',c).eq('enabled',true).order('name_en')) as RequestType[]}
