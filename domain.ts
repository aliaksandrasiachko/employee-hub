export const locales = ['en','ru'] as const;
export type Locale = typeof locales[number];
export type Role = 'employee'|'agent'|'content_editor'|'admin';
export const priorities = ['low','normal','high','urgent'] as const;
export type Priority = typeof priorities[number];
export const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isLocale = (s:string): s is Locale => (locales as readonly string[]).includes(s);
export const isUuid = (s:string) => uuidPattern.test(s);
export const allowedLocale = (s:unknown):Locale => s==='ru'?'ru':'en';
export function validateRequest(input:{type:unknown;subject:unknown;description:unknown;priority:unknown}) {
 const {type,subject,description,priority}=input;
 if(typeof type!=='string'||!isUuid(type)||typeof subject!=='string'||typeof description!=='string'||typeof priority!=='string'||!(priorities as readonly string[]).includes(priority)) return null;
 const s=subject.trim(), d=description.trim();
 if(!s||s.length>120||!d||d.length>4000) return null;
 return {type,subject:s,description:d,priority:priority as Priority};
}
export function canOpenDesk(role:Role){return role==='agent'||role==='admin'}
export function percentage(done:number,total:number){return total>0?Math.round(Math.min(Math.max(done,0),total)/total*100):0}
export function localField<T extends Record<string,unknown>>(r:T,key:string,locale:Locale){return String(r[key+'_'+locale]??'')}
