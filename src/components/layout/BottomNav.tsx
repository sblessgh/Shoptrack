import React from 'react';
import { LayoutDashboard, Package, Receipt, Wallet, Users, Truck, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion } from 'motion/react';

interface BottomNavProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const tabs = [
  { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
  { id: 'sales', label: 'Sales', icon: Receipt },
  { id: 'inventory', label: 'Stock', icon: Package },
  { id: 'expenses', label: 'Cash', icon: Wallet },
  { id: 'more', label: 'More', icon: Settings },
];

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onTabChange }) => {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-2 py-1 pb-safe z-50 md:hidden">
      <div className="flex justify-around items-center h-16">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={cn(
                "flex flex-col items-center justify-center w-full py-1 relative",
                isActive ? "text-primary" : "text-gray-400"
              )}
            >
              <Icon className={cn("h-6 w-6", isActive && "scale-110")} />
              <span className="text-[10px] font-medium mt-1 uppercase tracking-wider">{tab.label}</span>
              {isActive && (
                <motion.div
                  layoutId="bottomNavTab"
                  className="absolute -top-1 w-12 h-1 bg-primary rounded-full"
                  transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};
