import {notFound} from 'next/navigation';
import {isLocale} from '@/lib/domain';
export default async function Layout({children,params}:{children:React.ReactNode;params:Promise<{locale:string}>}) {
 const {locale}=await params;if(!isLocale(locale))notFound();return <div lang={locale}>{children}</div>
}
