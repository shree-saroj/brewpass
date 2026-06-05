"use client";

import { useEffect, useState } from "react";
import { Plus, Edit2, Trash2, Shield, Loader2 } from "lucide-react";
import { useNotifications } from "@/components/ui/NotificationsProvider";
import { ADMIN_PERMISSIONS } from "@/lib/admin-permissions";

interface Role {
  id: string;
  name: string;
  permissions: string[];
  _count: {
    users: number;
  };
}

const AVAILABLE_PERMISSIONS = Object.entries(ADMIN_PERMISSIONS).map(([permission, description]) => ({
  permission,
  description,
}));

export default function RolesPage() {
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<Role | null>(null);
  const [formData, setFormData] = useState({ name: "", permissions: [] as string[] });
  const [saving, setSaving] = useState(false);
  const [openRoleId, setOpenRoleId] = useState<string | null>(null);
  const { confirm, toast } = useNotifications();

  useEffect(() => {
    fetchRoles();
  }, []);

  async function fetchRoles() {
    try {
      const res = await fetch("/api/admin/roles");
      const d = await res.json();
      if (d.success) setRoles(d.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  function handleOpenModal(role?: Role) {
    if (role) {
      setEditingRole(role);
      setFormData({ name: role.name, permissions: [...role.permissions] });
    } else {
      setEditingRole(null);
      setFormData({ name: "", permissions: [] });
    }
    setIsModalOpen(true);
  }

  function toggleRoleDrawer(roleId: string) {
    setOpenRoleId((current) => (current === roleId ? null : roleId));
  }

  function togglePermission(perm: string) {
    setFormData(prev => ({
      ...prev,
      permissions: prev.permissions.includes(perm)
        ? prev.permissions.filter(p => p !== perm)
        : [...prev.permissions, perm]
    }));
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const url = editingRole ? `/api/admin/roles/${editingRole.id}` : "/api/admin/roles";
      const method = editingRole ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const d = await res.json();
      if (d.success) {
        toast(`Role ${editingRole ? "updated" : "created"} successfully`, "success");
        setIsModalOpen(false);
        fetchRoles();
      } else {
        toast(d.error || "Failed to save role", "error");
      }
    } catch {
      toast("An unexpected error occurred", "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(role: Role) {
    if (role._count.users > 0) {
      toast("Cannot delete a role that has active users assigned to it.", "error");
      return;
    }
    const yes = await confirm({ message: `Are you sure you want to delete the role "${role.name}"?` });
    if (!yes) return;

    try {
      const res = await fetch(`/api/admin/roles/${role.id}`, { method: "DELETE" });
      const d = await res.json();
      if (d.success) {
        toast("Role deleted", "success");
        fetchRoles();
      } else {
        toast(d.error || "Failed to delete role", "error");
      }
    } catch {
      toast("An unexpected error occurred", "error");
    }
  }

  if (loading) {
    return <div className="p-8 text-center text-[#f5ede0]/60"><Loader2 className="w-8 h-8 animate-spin mx-auto" /></div>;
  }

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-serif font-bold text-[#f5ede0]">Roles & Permissions</h1>
          <p className="text-sm text-[#f5ede0]/60">Manage access levels and capabilities for admin users.</p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="bg-[#e8a24b] hover:bg-[#d69545] text-[#0a0906] font-bold py-2 px-4 rounded-xl flex items-center gap-2 transition-colors"
        >
          <Plus className="w-4 h-4" /> New Role
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {roles.map(role => (
          <div key={role.id} className="bg-[#111009] border border-white/10 rounded-2xl shadow-lg overflow-hidden relative ">
            <div className="absolute top-4 right-4 flex gap-2 z-10">
              <button
                onClick={() => handleOpenModal(role)}
                className="p-2 bg-[#111009] hover:bg-[#111009] text-[#e8a24b] rounded-lg transition-colors"
                title="Edit role"
              >
                <Edit2 className="w-4 h-4" />
              </button>
              <button
                onClick={() => handleDelete(role)}
                className="p-2 bg-[#1a1510] hover:bg-red-500/20 text-red-500 rounded-lg transition-colors"
                title="Delete role"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => toggleRoleDrawer(role.id)}
              className="w-full p-6 pr-24 text-left transition-colors hover:bg-[#080707]"
              aria-expanded={openRoleId === role.id}
              aria-controls={`role-permissions-${role.id}`}
            >
              <div className="flex items-start gap-4">
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className="w-10 h-10 rounded-full bg-[#e8a24b]/10 flex items-center justify-center text-[#e8a24b] shrink-0">
                    <Shield className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-bold text-[#f5ede0] truncate">{role.name}</h3>
                    <div className="mt-1 flex flex-wrap items-center gap-2">
                      <span className="text-xs text-[#f5ede0]/50 bg-[#f5ede0]/5 px-2 py-0.5 rounded-full">
                        {role._count.users} Users
                      </span>
                      <span className="text-xs text-[#e8a24b] bg-[#e8a24b]/10 px-2 py-0.5 rounded-full border border-[#e8a24b]/20">
                        {role.permissions.length} Permission{role.permissions.length === 1 ? "" : "s"}
                      </span>
                    </div>
                  </div>
                </div>

                <span className="mt-1 text-xs font-semibold uppercase tracking-[0.22em] text-[#f5ede0]/35 shrink-0">
                  {openRoleId === role.id ? "Collapse" : "Expand"}
                </span>
              </div>
            </button>

            <div
              id={`role-permissions-${role.id}`}
              className={`grid transition-all duration-200 ease-out ${openRoleId === role.id ? "grid-rows-[1fr] border-t border-[#e8a24b]/15" : "grid-rows-[0fr]"}`}
            >
              <div className="overflow-hidden">
                <div className="px-6 pb-6 pt-4">
                  <div className="flex items-center justify-between gap-3 mb-3">
                    <p className="text-xs font-bold text-[#f5ede0]/40 uppercase tracking-wider">Permissions</p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {role.permissions.map((p) => (
                      <span key={p} className="text-xs font-medium text-[#e8a24b] bg-[#e8a24b]/10 px-2.5 py-1 rounded-full border border-[#e8a24b]/20">
                        {p}
                      </span>
                    ))}
                    {role.permissions.length === 0 && (
                      <span className="text-xs text-[#f5ede0]/40 italic">No permissions assigned</span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="bg-[#111009] border border-[#e8a24b]/20 rounded-2xl p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-serif font-bold text-[#f5ede0] mb-6">
              {editingRole ? "Edit Role" : "Create New Role"}
            </h2>
            <form onSubmit={handleSave}>
              <div className="grid gap-5 lg:grid-cols-[320px_1fr]">
                <div>
                  <label className="block text-xs font-bold text-[#f5ede0]/60 uppercase tracking-wider mb-2">Role Name</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full bg-[#1a1510] border border-[#e8a24b]/20 rounded-xl px-4 py-3 text-[#f5ede0] focus:outline-none focus:border-[#e8a24b] transition-colors"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#f5ede0]/60 uppercase tracking-wider mb-2">Permissions</label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[60vh] overflow-y-auto pr-2">
                    {AVAILABLE_PERMISSIONS.map(({ permission, description }) => (
                      <label key={permission} className="flex items-center gap-3 p-3 rounded-xl border border-[#f5ede0]/10 bg-[#1a1510] hover:bg-[#1a1510]/80 cursor-pointer transition-colors">
                        <input
                          type="checkbox"
                          checked={formData.permissions.includes(permission)}
                          onChange={() => togglePermission(permission)}
                          className="w-4 h-4 rounded border-[#f5ede0]/20 text-[#e8a24b] focus:ring-[#e8a24b] focus:ring-offset-[#111009] bg-transparent"
                        />
                        <span className="text-sm text-[#f5ede0]">
                          <span className="block">{permission}</span>
                          <span className="block text-xs text-[#f5ede0]/45">{description}</span>
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-8">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl font-medium text-[#f5ede0]/60 hover:text-[#f5ede0] hover:bg-[#f5ede0]/5 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="bg-[#e8a24b] hover:bg-[#d69545] text-[#0a0906] font-bold px-5 py-2.5 rounded-xl transition-colors flex items-center gap-2"
                >
                  {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                  {saving ? "Saving..." : "Save Role"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
