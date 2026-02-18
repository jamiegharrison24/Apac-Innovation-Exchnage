import { notFound } from 'next/navigation';
import { PublicProfilePage } from '@/components/profile/PublicProfilePage';
import { isValidUUID } from '@/lib/utils/uuid-validation';

export default async function ProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = await params;

  // Validate that the ID is a valid UUID format
  if (!isValidUUID(resolvedParams.id)) {
    notFound();
  }

  return <PublicProfilePage userId={resolvedParams.id} />;
}
