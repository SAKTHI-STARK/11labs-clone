import { Bot, MoreVertical, Pencil, Trash2 } from 'lucide-react';
import { Agent } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { motion } from 'framer-motion';

interface AgentCardProps {
  agent: Agent;
  onEdit: (agent: Agent) => void;
  onDelete: (agent: Agent) => void;
}

export function AgentCard({ agent, onEdit, onDelete }: AgentCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.2 }}
      className="h-full"
    >
      <Card className="group hover:shadow-xl transition-all duration-300 cursor-pointer h-full flex flex-col border-border hover:border-primary/50 bg-card/50 hover:bg-card">
        <CardHeader className="pb-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-4 flex-1 min-w-0">
              <Avatar className="w-16 h-16 flex-shrink-0 border-2 border-border">
                <AvatarImage src={agent.avatar_url || undefined} />
                <AvatarFallback className="bg-gradient-to-br from-blue-500 to-cyan-500">
                  <Bot className="w-8 h-8 text-white" />
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <CardTitle className="text-xl truncate font-bold">{agent.name}</CardTitle>
                <CardDescription className="text-sm mt-1.5">
                  <span className="inline-block bg-accent px-2.5 py-1 rounded-md font-medium text-xs">
                    {agent.llm_model}
                  </span>
                  <span className="mx-2 text-muted-foreground">•</span>
                  <span className="inline-block bg-accent px-2.5 py-1 rounded-md font-medium text-xs">
                    {agent.voice_model}
                  </span>
                </CardDescription>
              </div>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0 h-10 w-10"
                >
                  <MoreVertical className="w-5 h-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem onClick={() => onEdit(agent)}>
                  <Pencil className="w-4 h-4 mr-3" />
                  Edit Agent
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => onDelete(agent)}
                  className="text-destructive focus:text-destructive"
                >
                  <Trash2 className="w-4 h-4 mr-3" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </CardHeader>
        <CardContent className="flex-1 pb-5">
          <p className="text-sm text-muted-foreground line-clamp-3 leading-relaxed">
            {agent.description || 'No description provided'}
          </p>
        </CardContent>
        <div className="px-6 py-5 border-t border-border bg-muted/40 mt-auto space-y-3">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span className="font-medium">Created {new Date(agent.created_at).toLocaleDateString()}</span>
          </div>
          <Button
            variant="secondary"
            className="w-full font-semibold h-10"
            onClick={() => onEdit(agent)}
          >
            <Pencil className="w-4 h-4 mr-2" />
            Edit Agent
          </Button>
        </div>
      </Card>
    </motion.div>
  );
}
