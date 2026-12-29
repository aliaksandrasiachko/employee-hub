import { redirect } from 'next/navigation';
import { configured } from '@/lib/supabase';
export const dynamic='force-dynamic';
export default function Page(){redirect(configured()?'/en/companies':'/en/preview')}
