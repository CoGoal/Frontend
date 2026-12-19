// Keep existing browser sessions for the original local installation.
export function storageKeys(scope = 'local') {
  const prefix = scope && scope !== 'local' ? scope + ':' : ''
  return {
    auth: prefix + 'cogoal-auth',
    readInvitations: (userId: number | undefined) => prefix + 'cogoal:invitations:read:' + userId,
  }
}

export const browserKeys = storageKeys(import.meta.env?.VITE_STORAGE_SCOPE)
