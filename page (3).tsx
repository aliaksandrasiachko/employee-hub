import Link from 'next/link';
import {notFound} from 'next/navigation';
import {allowedLocale,localField} from '@/lib/domain';
import {dict} from '@/lib/i18n';
import {Shell} from '@/components/shell';
import {Dashboard,ServiceCards,ArticleRows,PageHeading} from '@/components/portal';
import {previewArticles,previewDepartments,previewTickets} from '@/lib/preview';
export default async function Preview({params,searchParams}:{params:Promise<{locale:string;section?:string[]}>;searchParams:Promise<{q?:string;article?:string;department?:string}>}){
 const p=await params,l=allowedLocale(p.locale),t=dict(l),s=p.section?.[0]||'',base='/'+l+'/preview',q=await searchParams;
 if((p.section?.length||0)>1||!['','services','knowledge'].includes(s))notFound();
 const query=(typeof q.q==='string'?q.q:'').trim().toLowerCase(),matches=(v:string)=>v.toLowerCase().includes(query);
 const departments=previewDepartments.filter(d=>matches(d.name_en+' '+d.name_ru+' '+d.description_en+' '+d.description_ru)),articles=previewArticles.filter(a=>matches(a.title_en+' '+a.title_ru+' '+a.body_en+' '+a.body_ru));
 const selected=previewArticles.find(a=>a.id===q.article),department=previewDepartments.find(d=>d.id===q.department);
 const localePath=base+(s?'/'+s:'')+(selected?'?article='+selected.id:department?'?department='+department.id:'');
 return <Shell locale={l} base={base} active={s} localePath={localePath} preview>{!s?<Dashboard locale={l} name={l==='ru'?'Алекс':'Alex'} departments={previewDepartments} articles={previewArticles} tickets={previewTickets} done={3} total={8} base={base} preview/>:s==='services'&&department?<><Link className="mb-4 inline-block text-muted" href={base+'/services'}>← {t.back}</Link><PageHeading title={localField(department,'name',l)} description={localField(department,'description',l)}/><div className="panel max-w-3xl"><p className="mb-4 text-muted">{t.signInToUse}</p><Link className="btn" href={'/'+l+'/login'}>{t.signIn} →</Link></div></>:s==='services'?<><PageHeading title={t.services} description={t.catalogDesc}/><form className="search-box !mx-0 !mt-0 mb-5" action={base+'/services'}><input name="q" defaultValue={query} placeholder={t.searchPlaceholder} aria-label={t.search}/><button className="btn">{t.search}</button></form><ServiceCards items={departments} locale={l} href={d=>base+'/services?department='+d.id}/>{query&&<section className="panel mt-5"><h2 className="section-title">{t.popular}</h2><ArticleRows items={articles} locale={l} href={a=>base+'/knowledge?article='+a.id}/></section>}<p className="mt-4 text-muted">{t.signInToUse}</p></>:selected?<><Link className="mb-4 inline-block text-muted" href={base+'/knowledge'}>← {t.back}</Link><PageHeading title={localField(selected,'title',l)} description={t.previewLabel}/><article className="panel max-w-3xl whitespace-pre-wrap leading-7">{localField(selected,'body',l)}</article></>:<><PageHeading title={t.popular} description={t.knowledgeDesc}/><div className="panel"><ArticleRows items={previewArticles} locale={l} href={a=>base+'/knowledge?article='+a.id}/></div></>}</Shell>
}
