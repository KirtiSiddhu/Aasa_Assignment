import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';

export default async function DashboardRouter() {
  const session = await getServerSession(authOptions);
  if (!session) redirect('/login');

  const role = (session.user as any).role;
  if (role === 'ADMIN') redirect('/admin');
  if (role === 'SELLER') redirect('/seller');
  if (role === 'BUYER') redirect('/buyer');

  redirect('/login');
}
