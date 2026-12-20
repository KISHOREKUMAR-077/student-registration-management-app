import { FileText, LayoutDashboard, UserPlus, Users } from 'lucide-react';

export const NAV_ITEMS = [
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
