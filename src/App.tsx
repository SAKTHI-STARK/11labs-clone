import { useState } from 'react';
import { ThemeProvider } from 'next-themes';
import { Toaster } from 'sonner';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { Auth } from '@/components/Auth';
import { Sidebar } from '@/components/Sidebar';
import { AgentsPage } from '@/pages/AgentsPage';
import { PlaceholderPage } from '@/pages/PlaceholderPage';
import { AgentEditor } from '@/components/AgentEditor';
import { TestAgentModal } from '@/components/TestAgentModal';
import { Agent } from '@/lib/types';
import { createAgent, updateAgent } from '@/lib/api';
import { Mic, Key, Settings } from 'lucide-react';
import { toast } from 'sonner';
import './App.css';

function AppContent() {
  const { user, loading } = useAuth();
  const [activeTab, setActiveTab] = useState('agents');
  const [view, setView] = useState<'list' | 'edit'>('list');
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null);
  const [testModalOpen, setTestModalOpen] = useState(false);
  const [agentToTest, setAgentToTest] = useState<Partial<Agent> | null>(null);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Auth />;
  }

  const handleCreateAgent = () => {
    setSelectedAgent(null);
    setView('edit');
  };

  const handleEditAgent = (agent: Agent) => {
    setSelectedAgent(agent);
    setView('edit');
  };

  const handleSaveAgent = async (agentData: Partial<Agent>) => {
    try {
      if (selectedAgent?.id) {
        await updateAgent(selectedAgent.id, agentData);
        toast.success('Agent updated successfully');
      } else {
        await createAgent(agentData as any);
        toast.success('Agent created successfully');
      }
      setView('list');
      setSelectedAgent(null);
    } catch (error) {
      toast.error('Failed to save agent');
    }
  };

  const handleTestAgent = (agentData: Partial<Agent>) => {
    setAgentToTest(agentData);
    setTestModalOpen(true);
  };

  const handleCancel = () => {
    setView('list');
    setSelectedAgent(null);
  };

  const renderContent = () => {
    if (activeTab === 'agents') {
      if (view === 'edit') {
        return (
          <AgentEditor
            agent={selectedAgent}
            onSave={handleSaveAgent}
            onTest={handleTestAgent}
            onCancel={handleCancel}
          />
        );
      }
      return (
        <AgentsPage
          onCreateAgent={handleCreateAgent}
          onEditAgent={handleEditAgent}
        />
      );
    }

    if (activeTab === 'voice-library') {
      return (
        <PlaceholderPage
          title="Voice Library"
          description="Browse and manage your collection of AI voices. Coming soon!"
          icon={<Mic className="w-10 h-10 text-white" />}
        />
      );
    }

    if (activeTab === 'Knowledge Bases') {
      return (
        <PlaceholderPage
          title="Knowledge Bases"
          description="Manage your knowledge bases for enhanced agent capabilities. Coming soon!"
          icon={<Key className="w-10 h-10 text-white" />}
        />
      );
    }

    if (activeTab === 'settings') {
      return (
        <PlaceholderPage
          title="Settings"
          description="Configure your account preferences and application settings. Coming soon!"
          icon={<Settings className="w-10 h-10 text-white" />}
        />
      );
    }

    return null;
  };

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />
      <main className="flex-1 overflow-auto bg-background">
        <div className="container mx-auto p-8">
          {renderContent()}
        </div>
      </main>
      {agentToTest && (
        <TestAgentModal
          open={testModalOpen}
          onClose={() => {
            setTestModalOpen(false);
            setAgentToTest(null);
          }}
          agent={agentToTest}
        />
      )}
    </div>
  );
}

function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <AuthProvider>
        <AppContent />
        <Toaster position="top-right" />
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
