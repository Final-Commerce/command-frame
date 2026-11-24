import { useState } from 'react';
import './App.css';
import { Sidebar, SectionId } from './components/Sidebar';
import { EnvironmentSection } from './components/sections/EnvironmentSection';
import { CategoriesSection } from './components/sections/CategoriesSection';
import { ProductsSection } from './components/sections/ProductsSection';
import { CustomersSection } from './components/sections/CustomersSection';
import { CartSection } from './components/sections/CartSection';
import { OrdersSection } from './components/sections/OrdersSection';
import { OrderManagementSection } from './components/sections/OrderManagementSection';
import { BookingsSection } from './components/sections/BookingsSection';
import { ModifiersSection } from './components/sections/ModifiersSection';
import { OutletSection } from './components/sections/OutletSection';
import { StationSection } from './components/sections/StationSection';
import { SessionSection } from './components/sections/SessionSection';
import { CashDrawerSection } from './components/sections/CashDrawerSection';
import { ExpensesSection } from './components/sections/ExpensesSection';
import { ReturnRequestsSection } from './components/sections/ReturnRequestsSection';
import { MediaSection } from './components/sections/MediaSection';
import { TimeClockSection } from './components/sections/TimeClockSection';
import { RefundsSection } from './components/sections/RefundsSection';
import { PaymentsSection } from './components/sections/PaymentsSection';
import { SplitPaymentsSection } from './components/sections/SplitPaymentsSection';
import { SystemSection } from './components/sections/SystemSection';
import { EventsSection } from './components/sections/EventsSection';
import { ExamplesSection } from './components/sections/ExamplesSection';
import { CustomExtensions } from './components/sections/CustomExtensions';
import { CustomTables } from './components/sections/CustomTables';
import { SecretsSection } from './components/sections/SecretsSection';
import { GiftCardsSection } from './components/sections/GiftCardsSection';
import { PrintSection } from './components/sections/PrintSection';
import { ReceiptsSection } from './components/sections/ReceiptsSection';
import { UsersSection } from './components/sections/UsersSection';
import { RolesSection } from './components/sections/RolesSection';
import { TipsTimeClockSection } from './components/sections/TipsTimeClockSection';
import { StateMachineSection } from './components/sections/StateMachineSection';
import { VariantsSection } from './components/sections/VariantsSection';
import { TransactionsSection } from './components/sections/TransactionsSection';
import { AttributesSection } from './components/sections/AttributesSection';
import { SaveProductSection } from './components/sections/SaveProductSection';
import { VariantSetupSection } from './components/sections/VariantSetupSection';
import { StockSection } from './components/sections/StockSection';
import { SetupSection } from './components/sections/SetupSection';

function App() {
  const [activeSection, setActiveSection] = useState<SectionId>('environment');
  // The example is hosted inside station-home's flow iframe; the baked-in kaching
  // runtime (see main.tsx → kaching-boot) wires the flow's `renderClient` to the
  // real in-process handlers over the ServiceChannel. So "in iframe" == commands live.
  const isInIframe = window.self !== window.top;

  const renderSection = () => {
    switch (activeSection) {
      case 'environment':
        return <EnvironmentSection isInIframe={isInIframe} />;
      case 'categories':
        return <CategoriesSection isInIframe={isInIframe} />;
      case 'products':
        return <ProductsSection isInIframe={isInIframe} />;
      case 'customers':
        return <CustomersSection isInIframe={isInIframe} />;
      case 'cart':
        return <CartSection isInIframe={isInIframe} />;
      case 'orders':
        return <OrdersSection isInIframe={isInIframe} />;
      case 'order-management':
        return <OrderManagementSection isInIframe={isInIframe} />;
      case 'bookings':
        return <BookingsSection isInIframe={isInIframe} />;
      case 'modifiers':
        return <ModifiersSection isInIframe={isInIframe} />;
      case 'state-machine':
        return <StateMachineSection isInIframe={isInIframe} />;
      case 'outlet':
        return <OutletSection isInIframe={isInIframe} />;
      case 'station':
        return <StationSection isInIframe={isInIframe} />;
      case 'session':
        return <SessionSection isInIframe={isInIframe} />;
      case 'cash-drawer':
        return <CashDrawerSection isInIframe={isInIframe} />;
      case 'expenses':
        return <ExpensesSection isInIframe={isInIframe} />;
      case 'media':
        return <MediaSection isInIframe={isInIframe} />;
      case 'time-clock':
        return <TimeClockSection isInIframe={isInIframe} />;
      case 'refunds':
        return <RefundsSection isInIframe={isInIframe} />;
      case 'return-requests':
        return <ReturnRequestsSection isInIframe={isInIframe} />;
      case 'payments':
        return <PaymentsSection isInIframe={isInIframe} />;
      case 'split-payments':
        return <SplitPaymentsSection isInIframe={isInIframe} />;
      case 'system':
        return <SystemSection isInIframe={isInIframe} />;
      case 'events':
        return <EventsSection isInIframe={isInIframe} />;
      case 'examples':
        return <ExamplesSection isInIframe={isInIframe} />;
      case 'custom-extensions':
        return <CustomExtensions isInIframe={isInIframe} />;
      case 'custom-tables':
        return <CustomTables isInIframe={isInIframe} />;
      case 'secrets':
        return <SecretsSection isInIframe={isInIframe} />;
      case 'gift-cards':
        return <GiftCardsSection isInIframe={isInIframe} />;
      case 'print':
        return <PrintSection isInIframe={isInIframe} />;
      case 'receipts':
        return <ReceiptsSection isInIframe={isInIframe} />;
      case 'users':
        return <UsersSection isInIframe={isInIframe} />;
      case 'roles':
        return <RolesSection isInIframe={isInIframe} />;
      case 'tips-time-clock':
        return <TipsTimeClockSection isInIframe={isInIframe} />;
      case 'variants':
        return <VariantsSection isInIframe={isInIframe} />;
      case 'transactions':
        return <TransactionsSection isInIframe={isInIframe} />;
      case 'attributes':
        return <AttributesSection isInIframe={isInIframe} />;
      case 'save-product':
        return <SaveProductSection isInIframe={isInIframe} />;
      case 'variant-setup':
        return <VariantSetupSection isInIframe={isInIframe} />;
      case 'stock':
        return <StockSection isInIframe={isInIframe} />;
      case 'setup':
        return <SetupSection isInIframe={isInIframe} />;
      default:
        return <EnvironmentSection isInIframe={isInIframe} />;
    }
  };

  return (
    <div className="app">
      <Sidebar activeSection={activeSection} onSectionChange={setActiveSection} />
      <div className="app__main">
        <div className="app__header">
          <h1 className="app__title">Commands Frame Example</h1>
          <div className="app__status">
            <span className={`app__status-indicator ${isInIframe ? 'app__status-indicator--active' : ''}`}></span>
            <span className="app__status-text">{isInIframe ? 'Running in iframe' : 'Not in iframe'}</span>
          </div>
        </div>
        <div className="app__content">{renderSection()}</div>
      </div>
    </div>
  );
}

export default App;
