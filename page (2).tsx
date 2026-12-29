import {redirect} from 'next/navigation';
import {configured} from '@/lib/supabase';
import {allowedLocale} from '@/lib/domain';
export default async function Page({params}:{params:Promise<{locale:string}>}){const {locale}=await params;redirect('/'+allowedLocale(locale)+(configured()?'/companies':'/preview'))}
