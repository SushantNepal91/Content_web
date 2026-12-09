'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/components/shared/AuthProvider';
import {
  LayoutDashboard,
  FileText,
  Image,
  Tag,
  FolderOpen,
  Users,
  Settings,
  BarChart3,
  LogOut,
  PlusCircle,
  CheckSquare,
  Globe,
} from 'lucide-react';
import toast from 'react-hot-toast';

const navItems = [
  { label: 'Dashboard', href: '/admin', icon: LayoutDashboard },
  { label: 'New Article', href: '/admin/articles/new', icon: PlusCircle, superAdminOnly: true },
  { label: 'All Articles', href: '/admin/articles', icon: FileText },
  { label: 'Workflow', href: '/admin/workflow', icon: CheckSquare },
  { label: 'Media Library', href: '/admin/media', icon: Image },
  { label: 'Categories', href: '/admin/categories', icon: FolderOpen },
  { label: 'Tags', href: '/admin/tags', icon: Tag },
  { label: 'Analytics', href: '/admin/analytics', icon: BarChart3 },
];

const adminOnlyItems = [
  { label: 'Users', href: '/admin/users', icon: Users, superAdminOnly: true },
  { label: 'Settings', href: '/admin/settings', icon: Settings, superAdminOnly: true },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();

  const isSuperAdmin = user?.role === 'super_admin';

  const handleLogout = async () => {
    await logout();
    toast.success('Logged out');
    router.push('/admin/login');
  };

  const isActive = (href: string) => {
    if (href === '/admin') return pathname === '/admin';
    return pathname.startsWith(href);
  };

  return (
    <aside className="admin-sidebar overflow-y-auto">
      {/* Logo */}
      <div className="px-6 py-6 border-b border-ivory/10">
        <Link href="/admin" className="flex flex-col leading-none">
          <span className="font-display text-lg font-light tracking-widest uppercase text-ivory">
            Nepalese Food
          </span>
          <span className="font-display text-2xs font-light tracking-[0.4em] uppercase text-gold">
            Critic
          </span>
        </Link>
        <div className="mt-3">
          <span className="inline-flex items-center px-2 py-0.5 bg-gold/20 text-gold text-2xs font-sans font-semibold uppercase tracking-wider">
            {isSuperAdmin ? 'Super Admin' : 'Admin'}
          </span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-6">
        <div className="space-y-1">
          {navItems
            .filter((item) => !item.superAdminOnly || isSuperAdmin)
            .map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-3 py-2.5 text-sm font-sans transition-all duration-150 ${
                    active
                      ? 'bg-ivory/10 text-ivory'
                      : 'text-ivory/50 hover:text-ivory hover:bg-ivory/5'
                  }`}
                >
                  <Icon size={16} />
                  {item.label}
                </Link>
              );
            })}
        </div>

        <div className="mt-6 pt-6 border-t border-ivory/10 space-y-1">
          {adminOnlyItems
            .filter((item) => !item.superAdminOnly || isSuperAdmin)
            .map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-3 py-2.5 text-sm font-sans transition-all duration-150 ${
                    active
                      ? 'bg-ivory/10 text-ivory'
                      : 'text-ivory/50 hover:text-ivory hover:bg-ivory/5'
                  }`}
                >
                  <Icon size={16} />
                  {item.label}
                </Link>
              );
            })}

          <a
            href="/"
            target="_blank"
            className="flex items-center gap-3 px-3 py-2.5 text-sm font-sans text-ivory/50 hover:text-ivory hover:bg-ivory/5 transition-all"
          >
            <Globe size={16} />
            View Site
          </a>
        </div>
      </nav>

      {/* User */}
      <div className="px-4 py-4 border-t border-ivory/10">
        <div className="flex items-center gap-3 px-3 mb-3">
          <div className="w-7 h-7 rounded-full bg-gold/30 flex items-center justify-center flex-shrink-0">
            <span className="text-xs font-sans font-semibold text-gold">
              {user?.name?.charAt(0).toUpperCase()}
            </span>
          </div>
          <div className="min-w-0">
            <p className="text-sm font-sans text-ivory truncate">{user?.name}</p>
            <p className="text-2xs font-sans text-ivory/30 truncate">{user?.email}</p>
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2 w-full text-sm font-sans text-ivory/40 hover:text-ivory transition-colors"
        >
          <LogOut size={14} />
          Sign out
        </button>
      </div>
    </aside>
  );
}
