import 'server-only';
import { cache } from 'react';
import { redirect,notFound } from 'next/navigation';
import { configured,serverSupabase } from './supabase';
import { isUuid,type Locale,type Role } from './domain';
export const authenticated=cache(async(locale:Locale)=>{
 if(!configured())redirect('/'+locale+'/login');
 const db=await serverSupabase();
 const {data,error}=await db.auth.getUser();
 if(error||!data.user)redirect('/'+locale+'/login');
 return {db,user:data.user};
});
export const workspace=cache(async(locale:Locale,company:string)=>{
 if(!isUuid(company))notFound();
 const {db,user}=await authenticated(locale);
 const {data:m,error}=await db.from('memberships').select('company_id,display_name,role,active').eq('company_id',company).eq('user_id',user.id).eq('active',true).maybeSingle();
 if(error||!m)notFound();
 const {data:c,error:ce}=await db.from('companies').select('id,name').eq('id',company).maybeSingle();
 if(ce||!c)notFound();
 return {db,user,company:c as {id:string;name:string},membership:m as {display_name:string;role:Role}};
});
