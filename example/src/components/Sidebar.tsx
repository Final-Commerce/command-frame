import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import './Sidebar.css';

export type SectionId =
  | 'environment'
  | 'categories'
  | 'products'
  | 'customers'
  | 'cart'
  | 'orders'
  | 'order-management'
  | 'bookings'
  | 'modifiers'
  | 'state-machine'
  | 'outlet'
  | 'station'
  | 'session'
  | 'cash-drawer'
  | 'expenses'
  | 'media'
  | 'time-clock'
  | 'refunds'
  | 'return-requests'
  | 'payments'
  | 'split-payments'
  | 'system'
  | 'events'
  | 'examples'
  | 'custom-extensions'
  | 'custom-tables'
  | 'secrets'
  | 'gift-cards'
  | 'print'
  | 'receipts'
  | 'users'
  | 'roles'
  | 'tips-time-clock'
  | 'variants'
  | 'transactions'
  | 'attributes'
  | 'save-product'
  | 'variant-setup'
  | 'stock'
  | 'setup';

interface SidebarProps {
  activeSection: SectionId;
  onSectionChange: (section: SectionId) => void;
}

interface Section {
  id: SectionId;
  label: string;
  icon?: string;
}

const sections: Section[] = [
  { id: 'environment', label: 'Environment' },
  { id: 'categories', label: 'Categories' },
  { id: 'products', label: 'Products' },
  { id: 'customers', label: 'Customers' },
  { id: 'cart', label: 'Cart' },
  { id: 'orders', label: 'Orders' },
  { id: 'order-management', label: 'Order Management' },
  { id: 'bookings', label: 'Bookings' },
  { id: 'modifiers', label: 'Modifiers' },
  { id: 'state-machine', label: 'State Machine' },
  { id: 'outlet', label: 'Outlet' },
  { id: 'station', label: 'Station' },
  { id: 'session', label: 'Session' },
  { id: 'cash-drawer', label: 'Cash Drawer' },
  { id: 'expenses', label: 'Expenses' },
  { id: 'media', label: 'Media' },
  { id: 'time-clock', label: 'Time Clock' },
  { id: 'refunds', label: 'Refunds' },
  { id: 'return-requests', label: 'Return Requests' },
  { id: 'payments', label: 'Payments' },
  { id: 'split-payments', label: 'Split Payments' },
  { id: 'system', label: 'System' },
  { id: 'events', label: 'Events' },
  { id: 'examples', label: 'Examples' },
  { id: 'custom-extensions', label: 'Custom Extensions' },
  { id: 'custom-tables', label: 'Custom Tables' },
  { id: 'secrets', label: 'Secrets' },
  { id: 'gift-cards', label: 'Gift Cards' },
  { id: 'print', label: 'Print' },
  { id: 'receipts', label: 'Receipts' },
  { id: 'users', label: 'Users' },
  { id: 'roles', label: 'Roles' },
  { id: 'tips-time-clock', label: 'Tips & Time Clock' },
  { id: 'variants', label: 'Variants' },
  { id: 'transactions', label: 'Transactions' },
  { id: 'attributes', label: 'Attributes' },
  { id: 'save-product', label: 'Save Product' },
  { id: 'variant-setup', label: 'Variant Setup' },
  { id: 'stock', label: 'Stock' },
  { id: 'setup', label: 'Product Setup: units, modifiers, booking, categories' },
];

export function Sidebar({ activeSection, onSectionChange }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  // Update document body attribute for CSS targeting
  useEffect(() => {
    if (collapsed) {
      document.body.setAttribute('data-sidebar-collapsed', 'true');
    } else {
      document.body.removeAttribute('data-sidebar-collapsed');
    }
  }, [collapsed]);

  return (
    <div className={`sidebar ${collapsed ? 'sidebar--collapsed' : ''}`}>
      <div className="sidebar__header">
        <h2 className="sidebar__title">Commands</h2>
        <button
          className="sidebar__toggle"
          onClick={() => setCollapsed(!collapsed)}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? '→' : '←'}
        </button>
      </div>
      <nav className="sidebar__nav">
        {/* A small register built on the gift-card commands, for trying them end to end. */}
        <button
          className="sidebar__item"
          onClick={() => navigate({ pathname: '/gift-card-flow', search: location.search })}
        >
          <span className="sidebar__item-label">Gift card test flow →</span>
        </button>
        {sections.map((section) => (
          <button
            key={section.id}
            className={`sidebar__item ${activeSection === section.id ? 'sidebar__item--active' : ''}`}
            onClick={() => onSectionChange(section.id)}
          >
            <span className="sidebar__item-label">{section.label}</span>
          </button>
        ))}
      </nav>
      <div className="sidebar__footer">
        <div className="sidebar__status">
          <span className="sidebar__status-indicator"></span>
          <span className="sidebar__status-text">Ready</span>
        </div>
      </div>
    </div>
  );
}
