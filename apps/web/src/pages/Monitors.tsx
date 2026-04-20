import React, { useState, useEffect } from 'react';
import { useMonitorStore } from '@/stores/monitorStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Activity, Bell, Plus, Trash2 } from 'lucide-react';
import { Platform, AlertRule } from '@/types';
import { Checkbox } from '@/components/ui/checkbox';

export default function Monitors() {
  const monitors = useMonitorStore(s => s.monitors);
  const fetchMonitors = useMonitorStore(s => s.fetchMonitors);
  const addMonitor = useMonitorStore(s => s.addMonitor);
  const updateMonitor = useMonitorStore(s => s.updateMonitor);
  const deleteMonitor = useMonitorStore(s => s.deleteMonitor);
  const addAlertRule = useMonitorStore(s => s.addAlertRule);
  const deleteAlertRule = useMonitorStore(s => s.deleteAlertRule);

  const [isMonitorDialogOpen, setIsMonitorDialogOpen] = useState(false);
  const [isAlertDialogOpen, setIsAlertDialogOpen] = useState(false);
  const [activeMonitorId, setActiveMonitorId] = useState<string | null>(null);

  // New Monitor State
  const [newMonitorName, setNewMonitorName] = useState('');
  const [newMonitorQuery, setNewMonitorQuery] = useState('');
  const [selectedPlatforms, setSelectedPlatforms] = useState<Platform[]>(['twitter', 'news']);

  // New Alert State
  const [newAlertType, setNewAlertType] = useState<AlertRule['type']>('volume_spike');
  const [newAlertThreshold, setNewAlertThreshold] = useState('1000');
  const [newAlertFrequency, setNewAlertFrequency] = useState<AlertRule['frequency']>('daily');

  const platforms: { id: Platform; label: string }[] = [
    { id: 'twitter', label: 'Twitter / X' },
    { id: 'reddit', label: 'Reddit' },
    { id: 'news', label: 'News Sites' },
    { id: 'hacker_news', label: 'Hacker News' },
    { id: 'linkedin', label: 'LinkedIn' },
  ];

  const alertTypeOptions: AlertRule['type'][] = ['volume_spike', 'new_trend', 'sustained_high'];
  const frequencyOptions: AlertRule['frequency'][] = ['realtime', 'hourly', 'daily', 'weekly'];

  useEffect(() => {
    fetchMonitors();
  }, [fetchMonitors]);

  const handleCreateMonitor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMonitorName || !newMonitorQuery || selectedPlatforms.length === 0) return;

    addMonitor({
      userId: 'current_user',
      name: newMonitorName,
      query: newMonitorQuery,
      platforms: selectedPlatforms,
      isActive: true,
    });

    setNewMonitorName('');
    setNewMonitorQuery('');
    setSelectedPlatforms(['twitter', 'news']);
    setIsMonitorDialogOpen(false);
  };

  const handleCreateAlert = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeMonitorId) return;

    addAlertRule(activeMonitorId, {
      type: newAlertType,
      threshold: parseInt(newAlertThreshold) || 1000,
      frequency: newAlertFrequency,
      channels: ['email'],
    });

    setIsAlertDialogOpen(false);
  };

  const togglePlatform = (id: Platform) => {
    setSelectedPlatforms((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  };

  const handleAlertTypeChange = (value: string) => {
    if (alertTypeOptions.includes(value as AlertRule['type'])) {
      setNewAlertType(value as AlertRule['type']);
    }
  };

  const handleAlertFrequencyChange = (value: string) => {
    if (frequencyOptions.includes(value as AlertRule['frequency'])) {
      setNewAlertFrequency(value as AlertRule['frequency']);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold mb-2">Monitors & Alerts</h1>
          <p className="text-muted-foreground">Configure keywords to track and set up alert rules.</p>
        </div>

        <Dialog open={isMonitorDialogOpen} onOpenChange={setIsMonitorDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-orange-500 hover:bg-orange-600 text-white gap-2">
              <Plus className="w-4 h-4" /> Create Monitor
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <form onSubmit={handleCreateMonitor}>
              <DialogHeader>
                <DialogTitle>Create New Monitor</DialogTitle>
                <DialogDescription>
                  Define the keywords and platforms you want to track.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Monitor Name</Label>
                  <Input
                    id="name"
                    placeholder="e.g., Tech Startup Funding"
                    value={newMonitorName}
                    onChange={(e) => setNewMonitorName(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="query">Search Query / Keywords</Label>
                  <Input
                    id="query"
                    placeholder='e.g., "AI startup" OR series A'
                    value={newMonitorQuery}
                    onChange={(e) => setNewMonitorQuery(e.target.value)}
                    required
                  />
                  <p className="text-xs text-muted-foreground">Supports boolean OR, AND, and exact match "quotes".</p>
                </div>
                <div className="space-y-3 pt-2">
                  <Label>Platforms to Monitor</Label>
                  <div className="grid grid-cols-2 gap-3">
                    {platforms.map((p) => (
                      <div key={p.id} className="flex items-center space-x-2">
                        <Checkbox
                          id={`platform-${p.id}`}
                          checked={selectedPlatforms.includes(p.id)}
                          onCheckedChange={() => togglePlatform(p.id)}
                        />
                        <Label htmlFor={`platform-${p.id}`} className="font-normal cursor-pointer">
                          {p.label}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsMonitorDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" className="bg-orange-500 hover:bg-orange-600 text-white">
                  Save Monitor
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="space-y-6">
        {monitors.length === 0 ? (
          <div className="text-center py-16 px-4 border rounded-lg bg-muted/20">
            <Activity className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-30" />
            <h3 className="text-xl font-semibold mb-2">No monitors set up yet</h3>
            <p className="text-muted-foreground max-w-md mx-auto mb-6">
              Monitors constantly scan the web for your topics of interest. Create your first monitor to start receiving insights.
            </p>
            <Button
              onClick={() => setIsMonitorDialogOpen(true)}
              className="bg-orange-500 hover:bg-orange-600 text-white"
            >
              Create your first monitor
            </Button>
          </div>
        ) : (
          monitors.map((monitor) => (
            <Card
              key={monitor.id}
              className={`overflow-hidden transition-all ${!monitor.isActive ? 'opacity-70 grayscale-[50%]' : ''}`}
            >
              <CardHeader className="bg-muted/30 pb-4">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-3 mb-1">
                      <CardTitle>{monitor.name}</CardTitle>
                      <Badge
                        variant={monitor.isActive ? 'default' : 'secondary'}
                        className={monitor.isActive ? 'bg-green-500 hover:bg-green-600' : ''}
                      >
                        {monitor.isActive ? 'Active' : 'Paused'}
                      </Badge>
                    </div>
                    <CardDescription className="font-mono text-xs mt-2 bg-background p-1.5 rounded border inline-block">
                      {monitor.query}
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={monitor.isActive}
                      onCheckedChange={(c) => updateMonitor(monitor.id, { isActive: c })}
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => deleteMonitor(monitor.id)}
                      className="text-destructive hover:bg-destructive/10"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
                <div className="flex gap-2 mt-4">
                  {monitor.platforms.map((p) => (
                    <Badge key={p} variant="outline" className="capitalize text-xs">
                      {p.replace('_', ' ')}
                    </Badge>
                  ))}
                </div>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="text-sm font-semibold flex items-center gap-2">
                    <Bell className="w-4 h-4" /> Alert Rules ({monitor.alertRules.length})
                  </h4>
                  <Dialog
                    open={isAlertDialogOpen && activeMonitorId === monitor.id}
                    onOpenChange={(open) => {
                      setIsAlertDialogOpen(open);
                      if (open) setActiveMonitorId(monitor.id);
                    }}
                  >
                    <DialogTrigger asChild>
                      <Button variant="outline" size="sm" className="h-8">
                        Add Rule
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <form onSubmit={handleCreateAlert}>
                        <DialogHeader>
                          <DialogTitle>Add Alert Rule</DialogTitle>
                          <DialogDescription>
                            Configure when and how you want to be notified.
                          </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4 py-4">
                          <div className="space-y-2">
                            <Label>Alert Type</Label>
                            <Select value={newAlertType} onValueChange={handleAlertTypeChange}>
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="volume_spike">Volume Spike</SelectItem>
                                <SelectItem value="new_trend">New Emerging Trend</SelectItem>
                                <SelectItem value="sustained_high">Sustained High Volume</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="space-y-2">
                            <Label>Threshold (Mentions)</Label>
                            <Input
                              type="number"
                              value={newAlertThreshold}
                              onChange={(e) => setNewAlertThreshold(e.target.value)}
                              min="10"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label>Frequency</Label>
                            <Select value={newAlertFrequency} onValueChange={handleAlertFrequencyChange}>
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="realtime">Real-time (Immediate)</SelectItem>
                                <SelectItem value="hourly">Hourly Digest</SelectItem>
                                <SelectItem value="daily">Daily Summary</SelectItem>
                                <SelectItem value="weekly">Weekly Report</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                        <DialogFooter>
                          <Button type="button" variant="outline" onClick={() => setIsAlertDialogOpen(false)}>
                            Cancel
                          </Button>
                          <Button type="submit" className="bg-orange-500 hover:bg-orange-600 text-white">
                            Save Rule
                          </Button>
                        </DialogFooter>
                      </form>
                    </DialogContent>
                  </Dialog>
                </div>

                {monitor.alertRules.length === 0 ? (
                  <p className="text-sm text-muted-foreground italic">
                    No alert rules configured. You will only see updates in your feed.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {monitor.alertRules.map((rule) => (
                      <div key={rule.id} className="flex items-center justify-between p-3 border rounded-md text-sm">
                        <div className="flex items-center gap-4">
                          <Badge variant="secondary" className="capitalize">
                            {rule.type.replace('_', ' ')}
                          </Badge>
                          <span className="text-muted-foreground">
                            When volume &gt; <strong className="text-foreground">{rule.threshold}</strong>
                          </span>
                          <span className="text-muted-foreground hidden sm:inline">
                            • Notified <strong className="text-foreground capitalize">{rule.frequency}</strong>
                          </span>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => deleteAlertRule(monitor.id, rule.id)}
                          className="h-8 w-8 text-muted-foreground hover:text-destructive"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}