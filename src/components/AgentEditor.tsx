import { useState, useEffect } from 'react';
import { Agent } from '@/lib/types';
import { Bot, Save, TestTube, Play, ChevronDown, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { previewVoice } from '@/lib/api';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

interface AgentEditorProps {
  agent: Partial<Agent> | null;
  onSave: (agentData: Partial<Agent>) => void;
  onTest: (agentData: Partial<Agent>) => void;
  onCancel: () => void;
}

export function AgentEditor({ agent, onSave, onTest, onCancel }: AgentEditorProps) {
  const [formData, setFormData] = useState<Partial<Agent>>({
    name: '',
    description: '',
    avatar_url: '',
    system_prompt: 'You are a helpful AI voice assistant.',
    first_message: 'Hello! How can I help you today?',
    voice_model: 'default',
    voice_pitch: 50,
    voice_speed: 50,
    voice_tone: 50,
    voice_accent: 'neutral',
    llm_model: 'gpt-4',
    llm_temperature: 0.7,
    llm_max_tokens: 1000,
  });

  const [openSections, setOpenSections] = useState({
    basic: true,
    voice: true,
    llm: false,
  });

  useEffect(() => {
    if (agent) {
      setFormData(agent);
    }
  }, [agent]);

  const handleChange = (field: keyof Agent, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handlePreviewVoice = async () => {
    try {
      await previewVoice({
        voice_model: formData.voice_model || 'default',
        voice_pitch: formData.voice_pitch || 50,
        voice_speed: formData.voice_speed || 50,
        voice_tone: formData.voice_tone || 50,
        voice_accent: formData.voice_accent || 'neutral',
      });
      toast.success('Voice preview generated');
    } catch (error) {
      toast.error('Failed to preview voice');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full max-w-7xl mx-auto space-y-8"
    >
      <div className="flex items-end justify-between">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-gradient-to-br from-blue-500 via-cyan-500 to-teal-500 rounded-xl flex items-center justify-center shadow-md">
            <Bot className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold">
              {agent?.id ? 'Edit Agent' : 'Create New Agent'}
            </h1>
            <p className="text-lg text-muted-foreground mt-1">
              Configure your AI voice agent's behavior and voice settings
            </p>
          </div>
        </div>
        <Button variant="outline" onClick={onCancel} size="lg" className="h-12">
          Cancel
        </Button>
      </div>

      <Tabs defaultValue="config" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2 h-12">
          <TabsTrigger value="config" className="text-base font-semibold">Configuration</TabsTrigger>
          <TabsTrigger value="advanced" className="text-base font-semibold">Advanced Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="config" className="space-y-6">
          <Collapsible
            open={openSections.basic}
            onOpenChange={(open) => setOpenSections((prev) => ({ ...prev, basic: open }))}
          >
            <Card>
              <CollapsibleTrigger className="w-full">
                <CardHeader className="cursor-pointer hover:bg-accent/50 transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {openSections.basic ? (
                        <ChevronDown className="w-5 h-5" />
                      ) : (
                        <ChevronRight className="w-5 h-5" />
                      )}
                      <CardTitle>Basic Information</CardTitle>
                    </div>
                  </div>
                  <CardDescription>Agent name, description, and avatar</CardDescription>
                </CardHeader>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <CardContent className="space-y-5 pt-6">
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-3">
                      <Label htmlFor="name" className="text-base font-semibold">Agent Name *</Label>
                      <Input
                        id="name"
                        placeholder="My Voice Agent"
                        value={formData.name}
                        onChange={(e) => handleChange('name', e.target.value)}
                        className="h-11 text-base"
                      />
                    </div>
                    <div className="space-y-3">
                      <Label htmlFor="avatar" className="text-base font-semibold">Avatar URL</Label>
                      <Input
                        id="avatar"
                        placeholder="https://example.com/avatar.png"
                        value={formData.avatar_url || ''}
                        onChange={(e) => handleChange('avatar_url', e.target.value)}
                        className="h-11 text-base"
                      />
                    </div>
                  </div>
                  <div className="space-y-3">
                    <Label htmlFor="description" className="text-base font-semibold">Description</Label>
                    <Textarea
                      id="description"
                      placeholder="A brief description of what this agent does..."
                      value={formData.description}
                      onChange={(e) => handleChange('description', e.target.value)}
                      rows={3}
                      className="text-base resize-none"
                    />
                  </div>
                  <div className="space-y-3">
                    <Label htmlFor="first-message" className="text-base font-semibold">First Message *</Label>
                    <Textarea
                      id="first-message"
                      placeholder="Hello! How can I help you today?"
                      value={formData.first_message}
                      onChange={(e) => handleChange('first_message', e.target.value)}
                      rows={2}
                      className="text-base resize-none"
                    />
                  </div>
                  <div className="space-y-3">
                    <Label htmlFor="system-prompt" className="text-base font-semibold">System Prompt *</Label>
                    <Textarea
                      id="system-prompt"
                      placeholder="You are a helpful AI voice assistant..."
                      value={formData.system_prompt}
                      onChange={(e) => handleChange('system_prompt', e.target.value)}
                      rows={8}
                      className="font-mono text-sm resize-none"
                    />
                    <p className="text-sm text-muted-foreground">
                      Define how your agent should behave and respond to users
                    </p>
                  </div>
                </CardContent>
              </CollapsibleContent>
            </Card>
          </Collapsible>

          <Collapsible
            open={openSections.voice}
            onOpenChange={(open) => setOpenSections((prev) => ({ ...prev, voice: open }))}
          >
            <Card>
              <CollapsibleTrigger className="w-full">
                <CardHeader className="cursor-pointer hover:bg-accent/50 transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {openSections.voice ? (
                        <ChevronDown className="w-5 h-5" />
                      ) : (
                        <ChevronRight className="w-5 h-5" />
                      )}
                      <CardTitle>Voice Settings</CardTitle>
                    </div>
                  </div>
                  <CardDescription>Customize the voice characteristics</CardDescription>
                </CardHeader>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <CardContent className="space-y-8 pt-6">
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-3">
                      <Label htmlFor="voice-model" className="text-base font-semibold">Voice Model</Label>
                      <Select
                        value={formData.voice_model}
                        onValueChange={(value) => handleChange('voice_model', value)}
                      >
                        <SelectTrigger id="voice-model" className="h-11 text-base">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="default">Default</SelectItem>
                          <SelectItem value="nova">Nova</SelectItem>
                          <SelectItem value="alloy">Alloy</SelectItem>
                          <SelectItem value="echo">Echo</SelectItem>
                          <SelectItem value="fable">Fable</SelectItem>
                          <SelectItem value="onyx">Onyx</SelectItem>
                          <SelectItem value="shimmer">Shimmer</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-3">
                      <Label htmlFor="voice-accent" className="text-base font-semibold">Accent</Label>
                      <Select
                        value={formData.voice_accent}
                        onValueChange={(value) => handleChange('voice_accent', value)}
                      >
                        <SelectTrigger id="voice-accent" className="h-11 text-base">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="neutral">Neutral</SelectItem>
                          <SelectItem value="american">American</SelectItem>
                          <SelectItem value="british">British</SelectItem>
                          <SelectItem value="australian">Australian</SelectItem>
                          <SelectItem value="indian">Indian</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label className="text-base font-semibold">Pitch</Label>
                      <span className="text-base font-semibold text-primary">{formData.voice_pitch}</span>
                    </div>
                    <Slider
                      value={[formData.voice_pitch || 50]}
                      onValueChange={(value) => handleChange('voice_pitch', value[0])}
                      min={0}
                      max={100}
                      step={1}
                    />
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label className="text-base font-semibold">Speed</Label>
                      <span className="text-base font-semibold text-primary">{formData.voice_speed}</span>
                    </div>
                    <Slider
                      value={[formData.voice_speed || 50]}
                      onValueChange={(value) => handleChange('voice_speed', value[0])}
                      min={0}
                      max={100}
                      step={1}
                    />
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label className="text-base font-semibold">Tone</Label>
                      <span className="text-base font-semibold text-primary">{formData.voice_tone}</span>
                    </div>
                    <Slider
                      value={[formData.voice_tone || 50]}
                      onValueChange={(value) => handleChange('voice_tone', value[0])}
                      min={0}
                      max={100}
                      step={1}
                    />
                  </div>

                  <Button
                    variant="secondary"
                    onClick={handlePreviewVoice}
                    className="w-full h-11 text-base font-semibold"
                  >
                    <Play className="w-5 h-5 mr-2" />
                    Preview Voice
                  </Button>
                </CardContent>
              </CollapsibleContent>
            </Card>
          </Collapsible>
        </TabsContent>

        <TabsContent value="advanced" className="space-y-6">
          <Collapsible
            open={openSections.llm}
            onOpenChange={(open) => setOpenSections((prev) => ({ ...prev, llm: open }))}
          >
            <Card>
              <CollapsibleTrigger className="w-full">
                <CardHeader className="cursor-pointer hover:bg-accent/50 transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {openSections.llm ? (
                        <ChevronDown className="w-5 h-5" />
                      ) : (
                        <ChevronRight className="w-5 h-5" />
                      )}
                      <CardTitle>LLM Configuration</CardTitle>
                    </div>
                  </div>
                  <CardDescription>Large Language Model settings</CardDescription>
                </CardHeader>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <CardContent className="space-y-8 pt-6">
                  <div className="space-y-3">
                    <Label htmlFor="llm-model" className="text-base font-semibold">Model</Label>
                    <Select
                      value={formData.llm_model}
                      onValueChange={(value) => handleChange('llm_model', value)}
                    >
                      <SelectTrigger id="llm-model" className="h-11 text-base">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="gpt-4">GPT-4</SelectItem>
                        <SelectItem value="gpt-4-turbo">GPT-4 Turbo</SelectItem>
                        <SelectItem value="gpt-3.5-turbo">GPT-3.5 Turbo</SelectItem>
                        <SelectItem value="claude-3-opus">Claude 3 Opus</SelectItem>
                        <SelectItem value="claude-3-sonnet">Claude 3 Sonnet</SelectItem>
                        <SelectItem value="claude-3-haiku">Claude 3 Haiku</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label className="text-base font-semibold">Temperature</Label>
                      <span className="text-base font-semibold text-primary">
                        {formData.llm_temperature?.toFixed(2)}
                      </span>
                    </div>
                    <Slider
                      value={[formData.llm_temperature || 0.7]}
                      onValueChange={(value) => handleChange('llm_temperature', value[0])}
                      min={0}
                      max={2}
                      step={0.01}
                    />
                    <p className="text-sm text-muted-foreground">
                      Controls randomness. Lower is more focused, higher is more creative.
                    </p>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label className="text-base font-semibold">Max Tokens</Label>
                      <span className="text-base font-semibold text-primary">
                        {formData.llm_max_tokens}
                      </span>
                    </div>
                    <Slider
                      value={[formData.llm_max_tokens || 1000]}
                      onValueChange={(value) => handleChange('llm_max_tokens', value[0])}
                      min={100}
                      max={4000}
                      step={100}
                    />
                    <p className="text-sm text-muted-foreground">
                      Maximum length of the response in tokens.
                    </p>
                  </div>
                </CardContent>
              </CollapsibleContent>
            </Card>
          </Collapsible>
        </TabsContent>
      </Tabs>

      <div className="flex justify-end gap-4 mt-8 pt-8 border-t">
        <Button variant="outline" onClick={onCancel} size="lg" className="h-12 px-6 text-base font-semibold">
          Cancel
        </Button>
        <Button variant="secondary" onClick={() => onTest(formData)} size="lg" className="h-12 px-6 text-base font-semibold">
          <TestTube className="w-5 h-5 mr-2" />
          Test Agent
        </Button>
        <Button onClick={() => onSave(formData)} size="lg" className="h-12 px-6 text-base font-semibold">
          <Save className="w-5 h-5 mr-2" />
          Save Agent
        </Button>
      </div>
    </motion.div>
  );
}
