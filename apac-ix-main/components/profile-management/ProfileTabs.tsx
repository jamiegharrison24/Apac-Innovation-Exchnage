'use client';

import { motion } from 'framer-motion';
import { User, Briefcase, Users, Shield } from 'lucide-react';
import { cn } from '@/lib/utils/ui';

interface Tab {
  id: string;
  label: string;
  icon: React.ReactNode;
}

interface ProfileTabsProps {
  activeTab: string;
  onTabChange: (tabId: string) => void;
}

const tabs: Tab[] = [
  {
    id: 'personal',
    label: 'Personal',
    icon: <User className='size-4' />,
  },
  {
    id: 'expertise',
    label: 'Expertise & Interests',
    icon: <Briefcase className='size-4' />,
  },
  {
    id: 'collaboration',
    label: 'Collaboration',
    icon: <Users className='size-4' />,
  },
  {
    id: 'privacy',
    label: 'Privacy & Settings',
    icon: <Shield className='size-4' />,
  },
];

export function ProfileTabs({ activeTab, onTabChange }: ProfileTabsProps) {
  return (
    <div className='flex justify-center'>
      <div className='inline-flex gap-2 rounded-lg bg-gray-100 p-1'>
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <motion.button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={cn(
                'relative flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-colors',
                isActive ? 'text-white' : 'text-gray-600 hover:text-gray-900',
              )}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              {isActive && (
                <motion.div
                  layoutId='activeTab'
                  className='absolute inset-0 rounded-md bg-purple-600'
                  initial={false}
                  transition={{
                    type: 'spring',
                    stiffness: 500,
                    damping: 30,
                  }}
                />
              )}
              <span className='relative flex items-center gap-2'>
                {tab.icon}
                {tab.label}
              </span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
