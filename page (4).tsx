import Link from 'next/link';
import {notFound} from 'next/navigation';
import {ArrowUpRight,Plus} from 'lucide-react';
import {workspace} from '@/lib/access';
import {getDepartments,getTypes,must} from '@/lib/data';
import {allowedLocale,isUuid,localField,priorities} from '@/lib/domain';
import {dict} from '@/lib/i18n';
import {Shell} from '@/components/shell';
import {PageHeading,Status,ServiceIcon,formatDate} from '@/components/portal';
import {createRequest} from '@/lib/actions';
export default async function Detail({params,searchParams}:{params:Promise<{locale:string;company:string;section:string;item:string}>;searchParams:Promise<{error?:string;type?:string;created?:string}>}){
 const p=await params,l=allowedLocale(p.locale),t=dict(l),c=p.company,base='/'+l+'/w/'+c,s=p.section,id=p.item,q=await searchParams,{db,company,membership}=await workspace(l,c);
 let content:React.ReactNode;
 if(s==='requests'&&id==='new'){
 const [departments,types]=await Promise.all([getDepartments(l,c),getTypes(l,c)]);
 const available=types.filter(r=>departments.some(d=>d.id===r.department_id));
 content=<><PageHeading title={t.newRequest} description={t.newDesc}/><section className="panel max-w-2xl">{q.error&&<p className="mb-4 rounded bg-red-50 p-3 text-red-700" role="alert">{t.requestError}</p>}{!available.length?<p className="text-muted">{t.serviceUnavailable}</p>:<form action={createRequest}><input type="hidden" name="locale" value={l}/><input type="hidden" name="company" value={c}/><div className="field"><label htmlFor="type">{t.requestType}</label><select required id="type" name="type" defaultValue={available.some(r=>r.id===q.type)?q.type:available[0].id}>{departments.map(d=><optgroup key={d.id} label={localField(d,'name',l)}>{available.filter(r=>r.department_id===d.id).map(r=><option key={r.id} value={r.id}>{localField(r,'name',l)}</option>)}</optgroup>)}</select></div><div className="field"><label htmlFor="subject">{t.subject}</label><input required name="subject" id="subject" maxLength={120}/></div><div className="field"><label htmlFor="description">{t.description}</label><textarea required name="description" id="description" maxLength={4000}/><p className="mt-1 text-xs text-muted">{t.sensitive}</p></div><div className="field"><label htmlFor="priority">{t.priority}</label><select name="priority" id="priority" defaultValue="normal">{priorities.map(r=><option key={r} value={r}>{t[r]}</option>)}</select></div><div className="flex justify-end gap-2"><Link className="btn secondary" href={base+'/requests'}>{t.cancel}</Link><button className="btn">{t.submit}<ArrowUpRight size={16}/></button></div></form>}</section></>;
 }else{
 if(!isUuid(id))notFound();
 if(s==='services'){
 const departments=await getDepartments(l,c),d=departments.find(d=>d.id===id);if(!d)notFound();
 const types=(await getTypes(l,c)).filter(r=>r.department_id===id);
 content=<><PageHeading title={localField(d,'name',l)} description={localField(d,'description',l)}/><div className="panel max-w-3xl">{types.length?types.map(r=><Link className="row-item" key={r.id} href={base+'/requests/new?type='+r.id}><span className="tile-icon"><Plus size={20}/></span><span className="flex-1 font-semibold">{localField(r,'name',l)}</span><ArrowUpRight size={18}/></Link>):<p className="text-muted">{t.serviceUnavailable}</p>}</div></>;
 }else if(s==='knowledge'){
 const {data:a,error}=await db.from('articles').select('id,title_en,title_ru,body_en,body_ru,published,updated_at').eq('company_id',c).eq('id',id).maybeSingle();
 if(error)throw new Error('Article unavailable');if(!a)notFound();
 content=<><PageHeading title={localField(a,'title',l)} description={t.updated+' '+formatDate(a.updated_at,l)} action={<span className="status">{a.published?t.published:t.draft}</span>}/><article className="panel max-w-4xl whitespace-pre-wrap leading-7">{localField(a,'body',l)}</article></>;
 }else if(s==='requests'){
 const {data:r,error}=await db.from('tickets').select('*').eq('company_id',c).eq('id',id).maybeSingle();
 if(error)throw new Error('Request unavailable');if(!r)notFound();
 const comments=must(await db.from('ticket_comments').select('id,body,internal,created_at').eq('company_id',c).eq('ticket_id',id).order('created_at'));
 const depts=await getDepartments(l,c),dept=depts.find(d=>d.id===r.department_id);
 content=<>{q.created&&<p role="status" className="mb-4 rounded bg-lime p-3 font-semibold">{t.requestCreated}</p>}<PageHeading title={r.subject} description={'REQ-'+r.reference+' · '+formatDate(r.created_at,l)} action={<Status value={r.status} locale={l}/>}/><div className="grid gap-4 md:grid-cols-[2fr_1fr]"><div><article className="panel"><h2 className="section-title">{t.description}</h2><p className="mt-4 whitespace-pre-wrap break-words leading-7">{r.description}</p></article><article className="panel mt-4"><h2 className="section-title">{t.conversation}</h2>{comments.length?comments.map(comment=><div className="mt-4 border-t border-line pt-4" key={comment.id}>{comment.internal&&<span className="status">{t.internal}</span>}<p className="whitespace-pre-wrap">{comment.body}</p><p className="mt-2 text-xs text-muted">{formatDate(comment.created_at,l)}</p></div>):<p className="mt-3 text-muted">{t.noComments}</p>}</article></div><aside className="panel h-fit"><h2 className="section-title">{t.details}</h2><p className="mt-4 mb-1 text-xs text-muted">{t.department}</p><div className="flex items-center gap-2">{dept&&<ServiceIcon name={dept.icon}/>}<span>{dept?localField(dept,'name',l):t.unknown}</span></div><p className="mt-4 mb-1 text-xs text-muted">{t.priority}</p><Status value={r.priority} locale={l}/><p className="mt-4 mb-1 text-xs text-muted">{t.status}</p><Status value={r.status} locale={l}/></aside></div></>;
 }else notFound();
 }
 return <Shell locale={l} base={base} company={company.name} name={membership.display_name} role={membership.role} active={s} localePath={base+'/'+s+'/'+id}><Link className="mb-4 inline-block text-muted hover:text-ink" href={base+'/'+s}>← {t.back}</Link>{content}</Shell>
}
