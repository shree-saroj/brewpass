export type AdminUser = any;

export const ADMIN_PERMISSIONS = {
  "shops.view": "View shop listings and details",
  "shops.manage": "Create, update and manage shops",
  "customers.view": "View customer listings",
  "customers.manage": "Manage customer accounts",
  "users.view": "View admin users",
  "users.manage": "Create and manage admin users",
  "roles.view": "View roles",
  "roles.manage": "Manage roles and permissions",
  "menu.view": "View menu items",
  "menu.manage": "Manage menu items",
  "programs.view": "View loyalty programs",
  "programs.manage": "Manage loyalty programs",
  "offers.view": "View special offers",
  "offers.manage": "Manage special offers",
  "waitlist.view": "View waitlist entries",
  "waitlist.manage": "Manage waitlist",
  "emojis.view": "View emoji library",
  "emojis.manage": "Manage emoji library",
  "stats.view": "View admin analytics dashboard",
  "system.settings": "Manage system settings",
  "system.reports": "View system reports",
} as const;

export type AdminPermission = keyof typeof ADMIN_PERMISSIONS;

const PERMISSION_ALIASES: Record<string, AdminPermission> = {
  "shops.read": "shops.view",
  "customers.read": "customers.view",
  "users.read": "users.view",
  "roles.read": "roles.view",
  "waitlist.read": "waitlist.view",
  "emojis.read": "emojis.view",
  "stats.read": "stats.view",
};

export const ADMIN_ROUTE_PERMISSIONS: Array<{
  path: string;
  permission: AdminPermission;
}> = [
  { path: "/admin", permission: "stats.view" },
  { path: "/admin/shops", permission: "shops.view" },
  { path: "/admin/customers", permission: "customers.view" },
  { path: "/admin/roles", permission: "roles.view" },
  { path: "/admin/users", permission: "users.view" },
  { path: "/admin/emojis", permission: "emojis.view" },
  { path: "/admin/waitlist", permission: "waitlist.view" },
  { path: "/admin/menu-images", permission: "menu.view" },
];

export function normalizePermission(
  permission: string,
): AdminPermission | string {
  return PERMISSION_ALIASES[permission] || permission;
}

export function normalizePermissions(
  permissions: string[] | undefined | null,
): string[] {
  if (!Array.isArray(permissions)) return [];
  return [
    ...new Set(
      permissions.map((permission) => normalizePermission(permission)),
    ),
  ];
}

export function hasPermission(
  user: any,
  permission: AdminPermission | string,
): boolean {
  if (!user || !user.role || !Array.isArray(user.role.permissions))
    return false;
  if (user.role?.name === "Super Admin") return true;
  const normalizedPermissions = new Set(
    normalizePermissions(user.role.permissions),
  );
  const normalizedRequested = normalizePermission(permission);

  if (normalizedPermissions.has(normalizedRequested)) return true;

  const permissionParts = String(normalizedRequested).split(".");
  if (permissionParts.length === 2 && permissionParts[1] === "view") {
    return normalizedPermissions.has(`${permissionParts[0]}.manage`);
  }

  return false;
}

export function checkPermissions(
  user: any,
  requiredPermissions: Array<AdminPermission | string>,
): boolean {
  if (!user || !user.role || !Array.isArray(user.role.permissions))
    return false;
  if (user.role?.name === "Super Admin") return true;
  return requiredPermissions.some((perm) => hasPermission(user, perm));
}

export function getRoutePermission(pathname: string): AdminPermission | null {
  const match = ADMIN_ROUTE_PERMISSIONS.filter(
    (item) => pathname === item.path || pathname.startsWith(`${item.path}/`),
  ).sort((a, b) => b.path.length - a.path.length)[0];

  return match?.permission || null;
}
