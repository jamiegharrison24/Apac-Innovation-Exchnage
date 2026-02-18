// app/content-hub/ui/ContentHubTabs.tsx
'use client';

import { useSelectedLayoutSegments, usePathname } from 'next/navigation';
import {
  NavbarContainer,
  NavItem,
  type NavItemType,
} from '@/components/content-hub/page/ContentHubNavbar';
import {
  Home as IconHome,
  Newspaper as IconNewspaper,
  BarChart3 as IconFileChartColumn,
  CalendarDays as IconCalendar,
  PlaySquare as IconVideo,
} from 'lucide-react';

export default function ContentHubTabs() {
  const segments = useSelectedLayoutSegments(); // inside /content-hub layout, this is e.g. ["news"] or ["news","123"]
  const pathname = usePathname();

  const current: NavItemType = (segments[0] as NavItemType) || 'home';

  const items = [
    { label: 'Home', type: 'home', href: '/content-hub', icon: IconHome },
    {
      label: 'News',
      type: 'news',
      href: '/content-hub/news',
      icon: IconNewspaper,
    },
    {
      label: 'Reports',
      type: 'reports',
      href: '/content-hub/reports',
      icon: IconFileChartColumn,
    },
    {
      label: 'Events',
      type: 'events',
      href: '/content-hub/events',
      icon: IconCalendar,
    },
    {
      label: 'Medias',
      type: 'medias',
      href: '/content-hub/medias',
      icon: IconVideo,
    },
  ] as const;

  return (
    <NavbarContainer>
      {items.map(({ label, type, href, icon }) => (
        <NavItem
          key={type}
          icon={icon}
          label={label}
          navType={type}
          href={href}
          // Home matches exact path; others match first segment under /content-hub
          isActive={
            type === 'home' ? pathname === '/content-hub' : current === type
          }
        />
      ))}
    </NavbarContainer>
  );
}
