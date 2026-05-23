export type UserRole = 'guest' | 'host' | 'moderator'

export function isGuest(role: UserRole | null): boolean {
  return role === 'guest'
}

export function isHost(role: UserRole | null): boolean {
  return role === 'host'
}

export function isModerator(role: UserRole | null): boolean {
  return role === 'moderator'
}
