'use server';
import {redirect} from 'next/navigation';
import {revalidatePath} from 'next/cache';
import {configured,serverSupabase} from './supabase';
import {allowedLocale,isUuid,validateRequest} from './domain';
import {workspace} from './access';
export async function signIn(form:FormData){
 const l=allowedLocale(form.get('locale')),email=form.get('email'),password=form.get('password');
 if(!configured()||typeof email!=='string'||typeof password!=='string'||email.length>320||password.length>1024)redirect('/'+l+'/login?error=1');
 const db=await serverSupabase();const {error}=await db.auth.signInWithPassword({email:email.trim(),password});
 if(error)redirect('/'+l+'/login?error=1');
 redirect('/'+l+'/companies');
}
export async function signOut(form:FormData){
 const l=allowedLocale(form.get('locale'));if(configured()){const db=await serverSupabase();await db.auth.signOut()}
 redirect('/'+l+'/login');
}
export async function createRequest(form:FormData){
 const l=allowedLocale(form.get('locale')),company=String(form.get('company')??'');
 const {db}=await workspace(l,company),base='/'+l+'/w/'+company;
 const clean=validateRequest({type:form.get('type'),subject:form.get('subject'),description:form.get('description'),priority:form.get('priority')});
 if(!clean)redirect(base+'/requests/new?error=1');
 const {data,error}=await db.rpc('create_request',{p_company:company,p_type:clean.type,p_subject:clean.subject,p_description:clean.description,p_priority:clean.priority});
 if(error||typeof data!=='string'||!isUuid(data))redirect(base+'/requests/new?error=1');
 revalidatePath(base,'layout');redirect(base+'/requests/'+data+'?created=1');
}
export async function toggleTask(form:FormData){
 const l=allowedLocale(form.get('locale')),company=String(form.get('company')??''),task=String(form.get('task')??'');
 const {db}=await workspace(l,company),base='/'+l+'/w/'+company;
 if(!isUuid(task))redirect(base+'/onboarding?error=1');
 const {error}=await db.rpc('complete_onboarding_task',{p_company:company,p_task:task,p_done:form.get('done')==='true'});
 if(error)redirect(base+'/onboarding?error=1');
 revalidatePath(base,'layout');redirect(base+'/onboarding');
}
