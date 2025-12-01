import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue 
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { 
  Sparkles, 
  Clock, 
  MapPin, 
  Calendar,
  CheckCircle2,
  XCircle,
  PlayCircle,
  User,
  AlertCircle
} from 'lucide-react';
import { CleaningSchedule, useHostAnalytics } from '@/hooks/useHostAnalytics';
import { format, isToday, isTomorrow, isPast } from 'date-fns';

interface CleaningScheduleManagerProps {
  schedules: CleaningSchedule[];
  hostId: string | null;
}

export const CleaningScheduleManager: React.FC<CleaningScheduleManagerProps> = ({
  schedules,
  hostId,
}) => {
  const [selectedSchedule, setSelectedSchedule] = useState<CleaningSchedule | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [notes, setNotes] = useState('');
  const [filter, setFilter] = useState<string>('all');

  const { updateCleaningStatus } = useHostAnalytics(hostId);

  const getStatusConfig = (status: CleaningSchedule['status']) => {
    const configs = {
      pending: { 
        color: 'bg-yellow-500/10 text-yellow-600 border-yellow-500/20', 
        icon: AlertCircle,
        label: 'Pending' 
      },
      assigned: { 
        color: 'bg-blue-500/10 text-blue-600 border-blue-500/20', 
        icon: User,
        label: 'Assigned' 
      },
      in_progress: { 
        color: 'bg-purple-500/10 text-purple-600 border-purple-500/20', 
        icon: PlayCircle,
        label: 'In Progress' 
      },
      completed: { 
        color: 'bg-green-500/10 text-green-600 border-green-500/20', 
        icon: CheckCircle2,
        label: 'Completed' 
      },
      cancelled: { 
        color: 'bg-red-500/10 text-red-600 border-red-500/20', 
        icon: XCircle,
        label: 'Cancelled' 
      },
    };
    return configs[status];
  };

  const getDateLabel = (dateStr: string) => {
    const date = new Date(dateStr);
    if (isToday(date)) return 'Today';
    if (isTomorrow(date)) return 'Tomorrow';
    if (isPast(date)) return 'Overdue';
    return format(date, 'MMM dd');
  };

  const filteredSchedules = schedules.filter(s => {
    if (filter === 'all') return true;
    if (filter === 'upcoming') return !isPast(new Date(s.scheduled_date)) && s.status !== 'completed';
    if (filter === 'today') return isToday(new Date(s.scheduled_date));
    return s.status === filter;
  });

  const handleStatusUpdate = async (newStatus: CleaningSchedule['status']) => {
    if (!selectedSchedule) return;
    
    const success = await updateCleaningStatus(selectedSchedule.id, newStatus, notes);
    if (success) {
      setIsDialogOpen(false);
      setSelectedSchedule(null);
      setNotes('');
    }
  };

  const todayCount = schedules.filter(s => isToday(new Date(s.scheduled_date))).length;
  const pendingCount = schedules.filter(s => s.status === 'pending').length;
  const overdueCount = schedules.filter(s => 
    isPast(new Date(s.scheduled_date)) && 
    s.status !== 'completed' && 
    s.status !== 'cancelled'
  ).length;

  return (
    <div className="space-y-6">
      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-blue-500/10 to-blue-500/5">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-blue-500/20 flex items-center justify-center">
                <Calendar className="h-5 w-5 text-blue-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{todayCount}</p>
                <p className="text-sm text-muted-foreground">Today</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-yellow-500/20 flex items-center justify-center">
                <AlertCircle className="h-5 w-5 text-yellow-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{pendingCount}</p>
                <p className="text-sm text-muted-foreground">Pending</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-red-500/20 flex items-center justify-center">
                <XCircle className="h-5 w-5 text-red-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{overdueCount}</p>
                <p className="text-sm text-muted-foreground">Overdue</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-green-500/20 flex items-center justify-center">
                <CheckCircle2 className="h-5 w-5 text-green-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {schedules.filter(s => s.status === 'completed').length}
                </p>
                <p className="text-sm text-muted-foreground">Completed</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filter and List */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5" />
            Cleaning Schedule
          </CardTitle>
          <Select value={filter} onValueChange={setFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Filter" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Schedules</SelectItem>
              <SelectItem value="today">Today</SelectItem>
              <SelectItem value="upcoming">Upcoming</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="in_progress">In Progress</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
            </SelectContent>
          </Select>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {filteredSchedules.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Sparkles className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No cleaning schedules found</p>
                <p className="text-sm">Cleanings are automatically scheduled after checkout</p>
              </div>
            ) : (
              filteredSchedules.map((schedule) => {
                const statusConfig = getStatusConfig(schedule.status);
                const StatusIcon = statusConfig.icon;
                const dateLabel = getDateLabel(schedule.scheduled_date);
                const isOverdue = isPast(new Date(schedule.scheduled_date)) && 
                  schedule.status !== 'completed' && 
                  schedule.status !== 'cancelled';

                return (
                  <div
                    key={schedule.id}
                    className={`p-4 rounded-lg border transition-all hover:shadow-md cursor-pointer ${
                      isOverdue ? 'border-red-500/50 bg-red-500/5' : 'bg-card'
                    }`}
                    onClick={() => {
                      setSelectedSchedule(schedule);
                      setIsDialogOpen(true);
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className={`h-10 w-10 rounded-full flex items-center justify-center ${statusConfig.color}`}>
                          <StatusIcon className="h-5 w-5" />
                        </div>
                        <div>
                          <p className="font-medium text-foreground">
                            {schedule.property?.title || 'Property'}
                          </p>
                          <div className="flex items-center gap-3 text-sm text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <MapPin className="h-3 w-3" />
                              {schedule.property?.location || 'Location'}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {schedule.estimated_duration} min
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <Badge 
                          variant="outline" 
                          className={`${statusConfig.color} ${isOverdue ? 'animate-pulse' : ''}`}
                        >
                          {isOverdue ? 'Overdue' : statusConfig.label}
                        </Badge>
                        <p className={`text-sm mt-1 ${isOverdue ? 'text-red-500 font-medium' : 'text-muted-foreground'}`}>
                          {dateLabel} • {schedule.scheduled_time?.slice(0, 5)}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </CardContent>
      </Card>

      {/* Status Update Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Update Cleaning Status</DialogTitle>
            <DialogDescription>
              {selectedSchedule?.property?.title} - {selectedSchedule?.scheduled_date}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-2">
              {['pending', 'assigned', 'in_progress', 'completed', 'cancelled'].map((status) => {
                const config = getStatusConfig(status as CleaningSchedule['status']);
                const Icon = config.icon;
                const isSelected = selectedSchedule?.status === status;
                
                return (
                  <Button
                    key={status}
                    variant={isSelected ? 'default' : 'outline'}
                    className={`justify-start ${!isSelected ? config.color : ''}`}
                    onClick={() => handleStatusUpdate(status as CleaningSchedule['status'])}
                  >
                    <Icon className="h-4 w-4 mr-2" />
                    {config.label}
                  </Button>
                );
              })}
            </div>
            
            <div>
              <label className="text-sm font-medium">Notes</label>
              <Textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Add any notes about this cleaning..."
                className="mt-1"
              />
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              Cancel
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default CleaningScheduleManager;
