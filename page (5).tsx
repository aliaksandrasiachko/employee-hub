import Link from 'next/link';
import {notFound} from 'next/navigation';
import {CheckCircle2,ArrowRight,ClipboardList} from 'lucide-react';
import {workspace} from '@/lib/access';
import {getDepartments,must} from '@/lib/data';
import {allowedLocale,canOpenDesk,localField,percentage} from '@/lib/domain';
import {dict} from '@/lib/i18n';
import {Shell} from '@/components/shell';
import {PageHeading,ServiceCards,NewRequest,ArticleRows,Status,formatDate} from '@/components/portal';
import {toggleTask} from '@/lib/actions';
import type {Article,Ticket} from '@/lib/types';
export default async function Section({params,searchParams}:{params:Promise<{locale:string;company:string;section:string}>;searchParams:Promise<{q?:string;error?:string}>}){
 const p=await params,l=allowedLocale(p.locale),t=dict(l),c=p.company,base='/'+l+'/w/'+c,s=p.section,q=await searchParams,{db,user,company,membership}=await workspace(l,c);
 const term=(typeof q.q==='string'?q.q:'').trim().toLowerCase(),match=(v:string)=>v.toLowerCase().includes(term);
 let content:React.ReactNode;
 if(s==='services'){
 const departments=await getDepartments(l,c);
 const matching=departments.filter(d=>match(d.name_en+' '+d.name_ru+' '+d.description_en+' '+d.description_ru));
 const articles=term?must(await db.from('articles').select('id,title_en,title_ru,body_en,body_ru,published,updated_at').eq('company_id',c).eq('published',true).limit(500)).filter(a=>match(a.title_en+' '+a.title_ru+' '+a.body_en+' '+a.body_ru)) as Article[]:[];
 content=<><PageHeading title={t.services} description={t.catalogDesc} action={<NewRequest locale={l} href={base+'/requests/new'}/>}/><form className="search-box !mx-0 !mt-0 mb-5" action={base+'/services'}><input aria-label={t.search} name="q" defaultValue={term} placeholder={t.searchPlaceholder}/><button className="btn">{t.search}</button></form><ServiceCards items={matching} locale={l} href={d=>base+'/services/'+d.id}/>{term&&<div className="panel mt-5"><h2 className="section-title">{t.popular}</h2><ArticleRows items={articles} locale={l} href={a=>base+'/knowledge/'+a.id}/></div>}</>;
 }else if(s==='knowledge'){
 const articles=must(await db.from('articles').select('id,title_en,title_ru,published,updated_at').eq('company_id',c).order('updated_at',{ascending:false}).limit(500)) as Article[];
 content=<><PageHeading title={t.popular} description={t.knowledgeDesc}/><form className="search-box !mx-0 !mt-0 mb-5" action={base+'/knowledge'}><input aria-label={t.search} name="q" defaultValue={term} placeholder={t.searchPlaceholder}/><button className="btn">{t.search}</button></form><div className="panel"><ArticleRows items={articles.filter(a=>match(a.title_en+' '+a.title_ru))} locale={l} href={a=>base+'/knowledge/'+a.id}/></div></>;
 }else if(s==='requests'||s==='desk'){
 if(s==='desk'&&!canOpenDesk(membership.role))notFound();
 let query=db.from('tickets').select('id,reference,subject,status,priority,created_at,department_id').eq('company_id',c).order('created_at',{ascending:false}).limit(200);
 if(s==='requests')query=query.eq('requester_id',user.id);
 const tickets=must(await query) as Ticket[],departments=await getDepartments(l,c);
 // RLS allows agents own requests as well; queue only includes manageable departments.
 let scoped=tickets;
 if(s==='desk'&&membership.role!=='admin'){
 const roles=must(await db.from('department_memberships').select('department_id').eq('company_id',c).eq('user_id',user.id));
 const ids=new Set(roles.map(r=>r.department_id));scoped=tickets.filter(r=>ids.has(r.department_id));
 }
 const list=scoped.filter(r=>match(r.subject+' '+r.reference));
 content=<><PageHeading title={s==='desk'?t.desk:t.requests} description={s==='desk'?t.deskDesc:t.requestsDesc} action={s==='requests'?<NewRequest locale={l} href={base+'/requests/new'}/>:<span className="status">{t.readOnly}</span>}/><div className="mb-5 grid grid-cols-2 gap-3 md:grid-cols-4">{['open','in_progress','waiting_employee','resolved'].map(status=><div className="panel" key={status}><p className="text-xs text-muted"><Status value={status} locale={l}/></p><p className="mt-2 text-3xl font-semibold">{scoped.filter(x=>x.status===status).length}</p></div>)}</div><form className="search-box !mx-0 !mt-0 mb-5" action={base+'/'+s}><input aria-label={t.search} name="q" placeholder={t.search} defaultValue={term}/><button className="btn">{t.search}</button></form><div className="overflow-auto rounded-lg border border-line"><table><thead><tr><th>{t.request}</th><th>{t.department}</th><th>{t.status}</th><th>{t.priority}</th><th>{t.created}</th></tr></thead><tbody>{list.map(r=><tr key={r.id} className="hover:bg-surface"><td><Link className="font-semibold" href={base+'/requests/'+r.id}>{r.subject}<span className="block text-xs font-normal text-muted">REQ-{r.reference}</span></Link></td><td>{localField(departments.find(d=>d.id===r.department_id)||{},'name',l)||t.unknown}</td><td><Status value={r.status} locale={l}/></td><td><Status value={r.priority} locale={l}/></td><td>{formatDate(r.created_at,l)}</td></tr>)}</tbody></table>{!list.length&&<p className="p-5 text-muted">{t.noRequests}</p>}</div></>;
 }else if(s==='onboarding'){
 const [ar,tr]=await Promise.all([db.from('onboarding_assignments').select('task_id,completed_at').eq('company_id',c).eq('user_id',user.id),db.from('onboarding_tasks').select('id,title_en,title_ru,stage,position').eq('company_id',c).order('position')]);
 const assignments=must(ar),tasks=must(tr).filter(task=>assignments.some(a=>a.task_id===task.id)),done=assignments.filter(a=>a.completed_at).length;
 content=<><PageHeading title={t.onboarding} description={t.onboardingDesc}/>{q.error&&<p className="mb-4 text-red-700" role="alert">{t.taskError}</p>}<div className="grid gap-4 md:grid-cols-[1fr_2fr]"><aside className="panel h-fit"><h2 className="section-title">{t.yourOnboarding}</h2><p className="my-3 text-4xl font-semibold">{percentage(done,tasks.length)}%</p><div className="h-2 overflow-hidden rounded-full bg-surface"><div className="h-full rounded-full bg-[#a5bd4e]" style={{width:percentage(done,tasks.length)+'%'}}/></div><p className="mt-3 text-muted">{done} / {tasks.length} {t.complete}</p></aside><section className="panel">{!tasks.length&&<p className="text-muted">{t.noTasks}</p>}{tasks.map(task=>{const completed=!!assignments.find(a=>a.task_id===task.id)?.completed_at;return <form className="row-item" key={task.id} action={toggleTask}><input name="locale" type="hidden" value={l}/><input name="company" type="hidden" value={c}/><input name="task" type="hidden" value={task.id}/><input name="done" type="hidden" value={String(!completed)}/><span className="tile-icon">{completed?<CheckCircle2 className="text-[#526523]" size={20}/>:<ClipboardList size={20}/>}</span><span className={'flex-1 font-medium '+(completed?'line-through text-muted':'')}>{localField(task,'title',l)}</span><button type="submit" className={completed?'btn secondary':'btn'}>{completed?t.notDone:t.done}</button></form>})}</section></div></>;
 }else notFound();
 return <Shell locale={l} base={base} company={company.name} name={membership.display_name} role={membership.role} active={s}>{content}</Shell>
}
