export function getAdminPortalTarget(user: { role?: string } | null | undefined) {
  if (user?.role === 'admin' || user?.role === 'super_admin') {
    return '/admin'
  }

  return '/admin/login'
}
