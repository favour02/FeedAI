import { useState } from 'react';
import Sidebar from '../components/Sidebar.jsx';
import Navbar from '../components/Navbar.jsx';
import QuestionBankTab from './admin/QuestionBankTab.jsx';
import ManageStudentsTab from './admin/ManageStudentsTab.jsx';

/**
 * `focus` controls what is rendered:
 *   - undefined  → both tabs with a tab switcher (default Admin Panel)
 *   - 'questions' → only Question Bank, no tab switcher
 *   - 'students' → only Manage Students, no tab switcher
 */
export default function Admin({ focus }) {
  const [tab, setTab] = useState(focus || 'questions');
  const showSwitcher = !focus;

  return (
    <div className="flex min-h-screen bg-background text-on-surface">
      <Sidebar />
      <main className="flex-1 md:ml-sidebar-width flex flex-col min-h-screen">
        <Navbar title={focus === 'questions' ? 'Question Bank' : focus === 'students' ? 'Manage Students' : 'Admin Panel'} />

        {showSwitcher && (
          <div className="bg-white border-b border-outline-variant px-margin-mobile md:px-margin-desktop">
            <div className="max-w-container-max mx-auto flex gap-2">
              <TabButton active={tab === 'questions'} onClick={() => setTab('questions')} icon="quiz">
                Question Bank
              </TabButton>
              <TabButton active={tab === 'students'} onClick={() => setTab('students')} icon="group">
                Manage Students
              </TabButton>
            </div>
          </div>
        )}

        <div className="flex-1">
          {tab === 'questions' ? <QuestionBankTab /> : <ManageStudentsTab />}
        </div>
      </main>
    </div>
  );
}

function TabButton({ active, onClick, icon, children }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 px-5 py-4 border-b-2 transition-colors ${
        active
          ? 'border-primary text-primary font-bold'
          : 'border-transparent text-on-surface-variant hover:text-on-surface'
      }`}
    >
      <span className="material-symbols-outlined text-[20px]">{icon}</span>
      <span className="text-label-md">{children}</span>
    </button>
  );
}
