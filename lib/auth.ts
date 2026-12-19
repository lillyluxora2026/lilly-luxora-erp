import { cache } from 'react';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase';
import type { PermissionKey } from '@/lib/permissions';

type UserProfile = {
  id: string;
  role_id: string | null;
  is_active: boolean;
};

type NestedRolePermissionsRow = {
  id: string;
  role_id: string | null;
  is_active: boolean;
  role?:
    | {
        role_permissions?: Array<{
          permission:
            | { key: PermissionKey }
            | Array<{ key: PermissionKey }>
            | null;
        }> | null;
      }
    | Array<{
        role_permissions?: Array<{
          permission:
            | { key: PermissionKey }
            | Array<{ key: PermissionKey }>
            | null;
        }> | null;
      }>
    | null;
};

export const getCurrentAccess = cache(async () => {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { user: null, profile: null, permissions: [] as PermissionKey[] };
  }

  const { data: profileRow } = await supabase
    .from('users')
    .select(`
      id,
      role_id,
      is_active,
      role:roles (
        role_permissions (
          permission:permissions (
            key
          )
        )
      )
    `)
    .eq('id', user.id)
    .maybeSingle();

  if (!profileRow) {
    return { user, profile: null, permissions: [] as PermissionKey[] };
  }

  const typedRow = profileRow as unknown as NestedRolePermissionsRow;
  const profile: UserProfile = {
    id: typedRow.id,
    role_id: typedRow.role_id,
    is_active: typedRow.is_active,
  };

  if (!profile.role_id) {
    return { user, profile, permissions: [] as PermissionKey[] };
  }

  const roleObj = Array.isArray(typedRow.role) ? typedRow.role[0] : typedRow.role;
  const rolePermissions = roleObj?.role_permissions || [];

  const permissions = rolePermissions
    .flatMap((row) => {
      if (Array.isArray(row.permission)) {
        return row.permission.map((item) => item.key);
      }

      return row.permission?.key ? [row.permission.key] : [];
    })
    .filter((value): value is PermissionKey => Boolean(value));

  return { user, profile, permissions };
});

export async function requireAuthenticatedAdmin() {
  const access = await getCurrentAccess();

  if (!access.user) {
    redirect('/login');
  }

  if (!access.profile?.is_active) {
    redirect('/login');
  }

  return access;
}

export async function requirePagePermission(permission: PermissionKey | PermissionKey[]) {
  const access = await requireAuthenticatedAdmin();
  const required = Array.isArray(permission) ? permission : [permission];

  if (!required.some((item) => access.permissions.includes(item))) {
    redirect('/admin/unauthorized');
  }

  return access;
}

export async function requireActionPermission(permission: PermissionKey | PermissionKey[]) {
  const access = await requireAuthenticatedAdmin();
  const required = Array.isArray(permission) ? permission : [permission];

  if (!required.some((item) => access.permissions.includes(item))) {
    throw new Error('Unauthorized');
  }

  return access;
}
