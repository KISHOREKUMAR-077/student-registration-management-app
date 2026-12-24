import { FileText, FolderCheck, LayoutDashboard, User, UserPlus, Users } from 'lucide-react';

export const ADMIN_NAV_ITEMS = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: LayoutDashboard,
  },
  {
    id: 'students',
    label: 'Students',
    icon: Users,
  },
  {
    id: 'documents',
    label: 'Documents',
    icon: FileText,
  },
  {
    id: 'add-student',
    label: 'Add Student',
    icon: UserPlus,
  },
];

export const STUDENT_NAV_ITEMS = [
  {
    id: 'student-dashboard',
    label: 'Student Dashboard',
    icon: User,
  },
  {
    id: 'my-documents',
    label: 'My Documents',
    icon: FolderCheck,
  },
];

export const NAV_ITEMS = ADMIN_NAV_ITEMS;

export const STUDENT_VIEWS = ['student-dashboard', 'my-documents'];
export const ADMIN_VIEWS = ['dashboard', 'students', 'documents', 'add-student'];
export const PUBLIC_VIEWS = [...ADMIN_VIEWS, 'login'];

export function getNavItemsForRole(role) {
  return role === 'student' ? STUDENT_NAV_ITEMS : ADMIN_NAV_ITEMS;
}

export function resolveAllowedView(requestedView, role) {
  if (role === 'student') {
    return STUDENT_VIEWS.includes(requestedView) ? requestedView : 'student-dashboard';
  }
  if (role === 'admin') {
    return ADMIN_VIEWS.includes(requestedView) ? requestedView : 'dashboard';
  }
  return PUBLIC_VIEWS.includes(requestedView) ? requestedView : 'dashboard';
}
