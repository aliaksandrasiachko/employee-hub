import {allowedLocale} from '@/lib/domain';
import {getPortal} from '@/lib/data';
import {Dashboard} from '@/components/portal';
import {Shell} from '@/components/shell';
export default async function Home({params}:{params:Promise<{locale:string;company:string}>}){
 const p=await params,l=allowedLocale(p.locale),data=await getPortal(l,p.company),base='/'+l+'/w/'+p.company;
 return <Shell locale={l} base={base} company={data.company.name} name={data.membership.display_name} role={data.membership.role}><Dashboard locale={l} name={data.membership.display_name.split(' ')[0]} {...data} base={base}/></Shell>
}
