import Link from 'next/link';
import {Building2,ArrowUpRight,LogOut} from 'lucide-react';
import {authenticated} from '@/lib/access';
import {allowedLocale} from '@/lib/domain';
import {dict} from '@/lib/i18n';
import {Brand} from '@/components/shell';
import {signOut} from '@/lib/actions';
export default async function Companies({params}:{params:Promise<{locale:string}>}){
 const l=allowedLocale((await params).locale),t=dict(l),{db,user}=await authenticated(l);
 const {data:members,error}=await db.from('memberships').select('company_id,display_name,role').eq('user_id',user.id).eq('active',true);
 if(error)throw new Error('Memberships unavailable');
 const {data:companies,error:ce}=await db.from('companies').select('id,name').order('name');
 if(ce)throw new Error('Companies unavailable');
 return <><header className="flex items-center gap-3 bg-ink px-6 py-4"><Brand href={'/'+l+'/companies'}/><Link className="ml-auto text-white" href={'/'+(l==='en'?'ru':'en')+'/companies'}>{l==='en'?'RU':'EN'}</Link><form action={signOut}><input type="hidden" name="locale" value={l}/><button aria-label={t.signOut} className="text-white"><LogOut size={19}/></button></form></header><main className="wrap"><h1 className="heading">{t.chooseCompany}</h1><p className="mb-7 mt-2 text-muted">{t.companyDesc}</p><div className="grid gap-3 md:grid-cols-3">{(companies||[]).filter(c=>members?.some(m=>m.company_id===c.id)).map(c=><Link className="service-card group" key={c.id} href={'/'+l+'/w/'+c.id}><div className="flex w-full justify-between"><span className="tile-icon"><Building2/></span><ArrowUpRight size={18}/></div><h2 className="section-title">{c.name}</h2><p className="text-muted">{t[members!.find(m=>m.company_id===c.id)!.role as 'employee'|'agent'|'admin'|'content_editor']}</p></Link>)}</div>{!companies?.length&&<p className="panel">{t.noCompanies}</p>}</main></>
}
