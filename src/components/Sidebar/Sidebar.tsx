import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Building2, CreditCard, Package, Globe, Receipt, Menu } from 'lucide-react';
import { useSidebar } from '../../contexts/SidebarContext';

interface MenuItemProps {
  icon: React.ReactNode;
  label: string;
  path: string;
  isCollapsed: boolean;
}

const MenuItem: React.FC<MenuItemProps> = ({ icon, label, path, isCollapsed }) => {
  const location = useLocation();
  const active = location.pathname === path;

  return (
    <li>
      <Link
        to={path}
        className={`flex items-center ${isCollapsed ? 'justify-center' : 'space-x-3'} px-4 py-3 rounded-lg transition-all ${
          active
            ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-lg'
            : 'text-gray-600 hover:bg-gray-100'
        }`}
        title={isCollapsed ? label : ''}
      >
        <span className={active ? 'text-white' : 'text-gray-500'}>{icon}</span>
        {!isCollapsed && <span className="font-medium">{label}</span>}
      </Link>
    </li>
  );
};

const Sidebar: React.FC = () => {
  const { isCollapsed, toggleSidebar } = useSidebar();

  return (
    <aside
      className={`${
        isCollapsed ? 'w-20' : 'w-64'
      } flex-shrink-0 bg-white border-r border-gray-200 h-full overflow-y-auto transition-all duration-300 ease-in-out`}
    >
      <div className="p-4">
        {/* Logo and Toggle Button Row */}
        <div className="flex items-center justify-between mb-6">
          {/* Logo */}
          <div className={`flex items-center ${isCollapsed ? 'justify-center w-full' : 'space-x-2'}`}>
            <div className="w-10 h-10 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center flex-shrink-0">
              <span className="text-white font-bold text-xl">SA</span>
            </div>
            {!isCollapsed && <span className="text-xl font-bold text-gray-800">Sales Admin</span>}
          </div>

          {/* Hamburger Toggle Button */}
          {!isCollapsed && (
            <button
              onClick={toggleSidebar}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors flex-shrink-0"
              aria-label="Toggle sidebar"
            >
              <Menu className="w-5 h-5 text-gray-600" />
            </button>
          )}
        </div>

        {/* Hamburger button when collapsed */}
        {isCollapsed && (
          <div className="flex justify-center mb-4">
            <button
              onClick={toggleSidebar}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              aria-label="Toggle sidebar"
            >
              <Menu className="w-5 h-5 text-gray-600" />
            </button>
          </div>
        )}

        <nav className="mt-2">
          <ul className="space-y-2">
            <MenuItem icon={<LayoutDashboard className="w-5 h-5" />} label="Dashboard" path="/" isCollapsed={isCollapsed} />
            <MenuItem icon={<Building2 className="w-5 h-5" />} label="Companies" path="/companies" isCollapsed={isCollapsed} />
            <MenuItem icon={<CreditCard className="w-5 h-5" />} label="Subscriptions" path="/subscriptions" isCollapsed={isCollapsed} />
            <MenuItem icon={<Package className="w-5 h-5" />} label="Packages" path="/packages" isCollapsed={isCollapsed} />
            <MenuItem icon={<Globe className="w-5 h-5" />} label="Domain" path="/domain" isCollapsed={isCollapsed} />
            <MenuItem icon={<Receipt className="w-5 h-5" />} label="Purchase Transaction" path="/transactions" isCollapsed={isCollapsed} />
          </ul>
        </nav>
      </div>
    </aside>
  );
};

export default Sidebar;
