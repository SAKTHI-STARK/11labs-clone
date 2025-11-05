import { Bot, Settings, FileText, Mic, User, LogOut } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

interface SidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export function Sidebar({ activeTab, onTabChange }: SidebarProps) {
  const { user, signOut } = useAuth();

  const navItems = [
    { id: 'agents', label: 'Agents', icon: Bot },
    { id: 'voice-library', label: 'Voice Library', icon: Mic },
    { id: 'knowledge-bases', label: 'Knowledge Base', icon: FileText },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="w-72 h-screen bg-card border-r border-border flex flex-col shadow-sm">
      <div className="px-6 py-8 border-b border-border">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 bg-gradient-to-br from-blue-500 via-cyan-500 to-teal-500 rounded-xl flex items-center justify-center shadow-lg">
            <Bot className="w-7 h-7 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-lg leading-tight">Voice Studio</h1>
            <p className="text-xs text-muted-foreground">AI Agent Platform</p>
          </div>
        </div>
      </div>

      <div className="px-6 py-5 border-b border-border hover:bg-accent/50 transition-colors">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="w-full justify-start px-3 h-14 hover:bg-transparent">
              <Avatar className="w-10 h-10 mr-3 border border-border">
                <AvatarFallback className="bg-gradient-to-br from-blue-500 to-cyan-500 text-white">
                  <User className="w-5 h-5" />
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 text-left min-w-0">
                <p className="text-sm font-semibold truncate">
                  {user?.email?.split('@')[0] || 'User'}
                </p>
                <p className="text-xs text-muted-foreground truncate">
                  {user?.email}
                </p>
              </div>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-64">
            <DropdownMenuLabel>My Account</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => onTabChange('settings')}>
              <Settings className="w-4 h-4 mr-3" />
              Settings
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={signOut} className="text-destructive">
              <LogOut className="w-4 h-4 mr-3" />
              Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <nav className="flex-1 px-4 py-6">
        <div className="space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <Button
                key={item.id}
                variant={isActive ? 'secondary' : 'ghost'}
                className={`w-full justify-start h-11 px-4 font-medium transition-all ${
                  isActive
                    ? 'bg-secondary text-secondary-foreground shadow-sm'
                    : 'hover:bg-accent/60'
                }`}
                onClick={() => onTabChange(item.id)}
              >
                <Icon className="w-5 h-5 mr-3 flex-shrink-0" />
                <span>{item.label}</span>
              </Button>
            );
          })}
        </div>
      </nav>

      <div className="px-6 py-6 border-t border-border bg-gradient-to-b from-transparent to-accent/30">
        <p className="text-xs text-muted-foreground text-center font-medium">
          Voice Studio v1.0
        </p>
        <p className="text-xs text-muted-foreground text-center mt-1">
          Desktop Edition
        </p>
      </div>
    </div>
  );
}
