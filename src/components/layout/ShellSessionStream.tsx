import { ShellSessionHydrator } from '@/components/layout/ShellSessionHydrator';
import { getServerShellContextData } from '@/server/services/progress.service';

export async function ShellSessionStream() {
  const { session, profiles, state } = await getServerShellContextData();

  return (
    <ShellSessionHydrator
      state={state}
      activeProfileId={session.profile?.id ?? session.ownerId ?? 'guest'}
      profile={session.profile}
      profiles={profiles}
    />
  );
}
