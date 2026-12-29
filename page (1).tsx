import Link from 'next/link';
import {ArrowUpRight,LockKeyhole} from 'lucide-react';
import {dict} from '@/lib/i18n';
import {allowedLocale} from '@/lib/domain';
import {configured} from '@/lib/supabase';
import {signIn} from '@/lib/actions';
import {Brand} from '@/components/shell';
export default async function Login({params,searchParams}:{params:Promise<{locale:string}>;searchParams:Promise<{error?:string}>}){
 const l=allowedLocale((await params).locale),t=dict(l),error=(await searchParams).error;
 return <><header className="flex items-center justify-between bg-ink px-6 py-4"><Brand href={'/'+l+'/preview'}/><Link className="text-white" href={'/'+(l==='en'?'ru':'en')+'/login'}>{l==='en'?'RU':'EN'}</Link></header><main className="mx-auto grid min-h-[75vh] max-w-5xl items-center gap-10 px-6 py-12 md:grid-cols-2"><section className="hidden rounded-xl bg-surface p-10 md:block"><div className="mb-6 grid h-14 w-14 place-items-center rounded-lg bg-lime"><LockKeyhole size={25}/></div><h1 className="text-5xl font-semibold leading-tight tracking-[-2px]">{t.hero}</h1><p className="mt-5 text-lg text-muted">{t.tagline}</p></section><section className="panel p-7"><h1 className="heading">{t.signIn}</h1><p className="my-4 text-muted">{t.loginHelp}</p>{!configured()?<div className="mb-4 rounded bg-surface p-4"><h2 className="font-semibold">{t.configuration}</h2><p className="mt-2 text-muted">{t.setup}</p></div>:<form action={signIn}><input type="hidden" name="locale" value={l}/>{error&&<p role="alert" className="mb-4 text-red-700">{t.loginError}</p>}<div className="field"><label htmlFor="email">{t.email}</label><input id="email" name="email" type="email" required autoComplete="email" maxLength={320}/></div><div className="field"><label htmlFor="password">{t.password}</label><input id="password" name="password" type="password" required autoComplete="current-password" maxLength={1024}/></div><button className="btn w-full">{t.signIn}<ArrowUpRight size={16}/></button><p className="mt-3 text-xs text-muted">{t.noAccount}</p></form>}<Link className="mt-4 inline-flex font-semibold text-[#526523]" href={'/'+l+'/preview'}>{t.previewPrompt} →</Link></section></main></>
}
