'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Calendar,
  Clock,
  MapPin,
  Edit2,
  Plus,
  Loader2,
  AlertCircle,
  Users,
} from 'lucide-react';
import {
  PillTagList,
  stringArrayToItems,
} from '@/components/ui/custom/PillTags';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { useProfileStore } from '@/components/profile-management/hooks/useProfileStore';
import { useModal } from '@/components/profile-management/hooks/useModal';
import type { AvailabilityFormData } from '@/components/profile-management/config/sections.config';
import { meetingTimesOptions } from '@/lib/data/constants';

const statusIcons = {
  Available: '🟢',
  Busy: '🟡',
  Away: '🔴',
};

const collaborationTypeOptions = [
  'Mentoring',
  'Collaboration',
  'Consultation',
  'Investment Discussions',
  'Joint Ventures',
  'Knowledge Exchange',
];

const timeCommitmentOptions = [
  '1-2 hours per week',
  '2-5 hours per week',
  '5-10 hours per week',
  '10+ hours per week',
  'Project-based',
  'Flexible',
];

const responseTimeOptions = [
  'Within 24 hours',
  'Within 2-3 days',
  'Within a week',
  'Within 2 weeks',
  'Flexible',
];

const locationOptions = [
  { value: 'Remote', label: 'Remote only' },
  { value: 'InPerson', label: 'In-person only' },
  { value: 'Both', label: 'Both remote and in-person' },
];

export function AvailabilitySection() {
  const { data, updateAvailability } = useProfileStore();
  const { isOpen, open, close } = useModal();
  const [apiLoading, setApiLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  // Form state
  const [formData, setFormData] = useState<AvailabilityFormData>({
    status: 'Available',
    availableForTypes: [],
    timeCommitment: '',
    preferredMeetingTimes: [],
    location: 'Both',
    responseTime: '',
    nextAvailable: '',
  });

  const availability = data.availability;

  // Reactively update form data when modal opens or availability data changes
  useEffect(() => {
    if (isOpen && availability) {
      setFormData({
        status: availability.status || 'Available',
        availableForTypes: availability.availableForTypes || [],
        timeCommitment: availability.timeCommitment || '',
        preferredMeetingTimes: availability.preferredMeetingTimes || [],
        location: availability.location || 'Both',
        responseTime: availability.responseTime || '',
        nextAvailable: availability.nextAvailable || '',
      });
    }
  }, [isOpen, availability]);

  const handleOpenModal = () => {
    // Initialize form with current data
    setFormData({
      status: availability?.status || 'Available',
      availableForTypes: availability?.availableForTypes || [],
      timeCommitment: availability?.timeCommitment || '',
      preferredMeetingTimes: availability?.preferredMeetingTimes || [],
      location: availability?.location || 'Both',
      responseTime: availability?.responseTime || '',
      nextAvailable: availability?.nextAvailable || '',
    });
    setApiError(null);
    open();
  };

  const handleSave = async () => {
    setApiLoading(true);
    setApiError(null);

    const result = await updateAvailability(formData);

    if (result.success) {
      close();
    } else {
      setApiError(result.error || 'Failed to update availability');
    }

    setApiLoading(false);
  };

  const handleCollaborationTypeToggle = (type: string) => {
    setFormData((prev) => ({
      ...prev,
      availableForTypes: prev.availableForTypes?.includes(type)
        ? prev.availableForTypes.filter((t) => t !== type)
        : [...(prev.availableForTypes || []), type],
    }));
  };

  const handleMeetingTimeToggle = (time: string) => {
    setFormData((prev) => ({
      ...prev,
      preferredMeetingTimes: prev.preferredMeetingTimes?.includes(time)
        ? prev.preferredMeetingTimes.filter((t) => t !== time)
        : [...(prev.preferredMeetingTimes || []), time],
    }));
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.6 }}
        className='rounded-lg bg-white p-6 shadow-sm'
      >
        <div className='mb-4 flex items-center justify-between'>
          <div className='flex items-center gap-2'>
            <div className='flex size-8 items-center justify-center rounded-lg bg-purple-100'>
              <Calendar className='size-4 text-purple-600' />
            </div>
            <h2 className='text-lg font-semibold text-gray-900'>
              Availability Settings
            </h2>
          </div>
          <Button
            variant='ghost'
            onClick={handleOpenModal}
            disabled={apiLoading}
            className='flex items-center gap-1 text-sm font-medium text-purple-600 transition-colors hover:text-purple-700'
          >
            {apiLoading ? (
              <Loader2 className='size-4 animate-spin' />
            ) : availability ? (
              <Edit2 className='size-4' />
            ) : (
              <Plus className='size-4' />
            )}
            {availability ? 'Update Settings' : 'Set Availability'}
          </Button>
        </div>

        {/* Error Alert */}
        {apiError && (
          <Alert variant='destructive' className='mb-4'>
            <AlertCircle className='size-4' />
            <AlertDescription>{apiError}</AlertDescription>
          </Alert>
        )}

        <div className='space-y-4'>
          {!availability ? (
            <div className='rounded-lg border-2 border-dashed border-gray-200 p-8 text-center'>
              <Calendar className='mx-auto size-12 text-gray-400' />
              <h3 className='mt-4 text-lg font-medium text-gray-900'>
                No availability settings configured
              </h3>
              <p className='mt-2 text-gray-600'>
                Set your availability preferences to help others know when
                you&apos;re open for collaboration
              </p>
              <Button onClick={handleOpenModal} className='mt-4'>
                <Plus className='mr-2 size-4' />
                Configure Availability
              </Button>
            </div>
          ) : (
            <div className='space-y-4'>
              {/* Main Status Card */}
              <div className='rounded-lg border border-purple-200 bg-gradient-to-r from-purple-50 to-pink-50 p-4'>
                <div className='flex items-center justify-between'>
                  <div className='flex items-center gap-3'>
                    <div className='flex size-10 items-center justify-center rounded-full bg-white shadow-sm'>
                      <span className='text-lg'>
                        {statusIcons[availability.status]}
                      </span>
                    </div>
                    <div>
                      <h3 className='font-semibold text-purple-900'>
                        {availability.status} for Collaboration
                      </h3>
                      <p className='text-sm text-purple-700'>
                        {availability.status === 'Available' &&
                          'Ready to connect with new partners'}
                        {availability.status === 'Busy' &&
                          'Limited availability for new projects'}
                        {availability.status === 'Away' &&
                          'Taking a break from new collaborations'}
                      </p>
                    </div>
                  </div>
                  {availability.responseTime && (
                    <div className='text-right'>
                      <div className='text-xs font-medium text-purple-800'>
                        Response time
                      </div>
                      <div className='text-sm text-purple-600'>
                        {availability.responseTime}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Collaboration Details Grid */}
              <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
                {/* Available For Types */}
                {availability.availableForTypes &&
                  availability.availableForTypes.length > 0 && (
                    <div className='rounded-lg border border-gray-200 bg-white p-4'>
                      <div className='mb-3 flex items-center gap-2'>
                        <div className='flex size-7 items-center justify-center rounded-md bg-purple-100'>
                          <Users className='size-4 text-purple-600' />
                        </div>
                        <h4 className='font-medium text-gray-900'>
                          Available for
                        </h4>
                      </div>
                      <PillTagList
                        items={stringArrayToItems(
                          availability.availableForTypes,
                        )}
                        size='medium'
                        variant='secondary'
                        color='purple'
                      />
                    </div>
                  )}

                {/* Time & Schedule */}
                <div className='rounded-lg border border-gray-200 bg-white p-4'>
                  <div className='mb-3 flex items-center gap-2'>
                    <div className='flex size-7 items-center justify-center rounded-md bg-purple-100'>
                      <Clock className='size-4 text-purple-600' />
                    </div>
                    <h4 className='font-medium text-gray-900'>Schedule</h4>
                  </div>
                  <div className='space-y-2'>
                    {availability.timeCommitment && (
                      <div className='flex items-center gap-2'>
                        <span className='text-xs font-medium text-gray-600'>
                          Commitment:
                        </span>
                        <span className='text-sm text-gray-900'>
                          {availability.timeCommitment}
                        </span>
                      </div>
                    )}
                    {availability.location && (
                      <div className='flex items-center gap-2'>
                        <MapPin className='size-3 text-gray-400' />
                        <span className='text-xs font-medium text-gray-600'>
                          Location:
                        </span>
                        <span className='text-sm text-gray-900'>
                          {locationOptions.find(
                            (opt) => opt.value === availability.location,
                          )?.label || availability.location}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Preferred Times */}
              {availability.preferredMeetingTimes &&
                availability.preferredMeetingTimes.length > 0 && (
                  <div className='rounded-lg border border-gray-200 bg-white p-4'>
                    <div className='mb-3 flex items-center gap-2'>
                      <div className='flex size-7 items-center justify-center rounded-md bg-purple-100'>
                        <Calendar className='size-4 text-purple-600' />
                      </div>
                      <h4 className='font-medium text-gray-900'>
                        Preferred meeting times
                      </h4>
                    </div>
                    <PillTagList
                      items={stringArrayToItems(
                        availability.preferredMeetingTimes,
                      )}
                      size='small'
                      variant='outline'
                      color='gray'
                    />
                  </div>
                )}

              {/* Collaboration Info */}
              <div className='rounded-lg bg-gradient-to-r from-purple-50 to-pink-50 p-4'>
                <p className='text-sm text-gray-700'>
                  <strong>Collaboration Profile:</strong> Your availability
                  settings help potential partners understand when and how you
                  prefer to work together. This creates better matching and more
                  successful collaborations across the APAC region.
                </p>
              </div>
            </div>
          )}
        </div>
      </motion.div>

      {/* Availability Settings Modal */}
      <Dialog open={isOpen} onOpenChange={close}>
        <DialogContent className='max-h-[80vh] max-w-2xl overflow-y-auto'>
          <DialogHeader>
            <DialogTitle>Availability Settings</DialogTitle>
          </DialogHeader>

          <div className='space-y-6'>
            {/* Status */}
            <div>
              <Label className='mb-2 text-sm font-medium'>Current Status</Label>
              <Select
                value={formData.status}
                onValueChange={(value: 'Available' | 'Busy' | 'Away') =>
                  setFormData((prev) => ({ ...prev, status: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='Available'>🟢 Available</SelectItem>
                  <SelectItem value='Busy'>🟡 Busy</SelectItem>
                  <SelectItem value='Away'>🔴 Away</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Available For Types */}
            <div>
              <Label className='mb-2 text-sm font-medium'>
                Available for (select all that apply)
              </Label>
              <div className='grid grid-cols-2 gap-3'>
                {collaborationTypeOptions.map((type) => (
                  <div key={type} className='flex items-center space-x-2'>
                    <Checkbox
                      id={type}
                      checked={
                        formData.availableForTypes?.includes(type) || false
                      }
                      onCheckedChange={() =>
                        handleCollaborationTypeToggle(type)
                      }
                    />
                    <Label
                      htmlFor={type}
                      className='cursor-pointer text-sm font-normal'
                    >
                      {type}
                    </Label>
                  </div>
                ))}
              </div>
            </div>

            {/* Time Commitment */}
            <div>
              <Label className='mb-2 text-sm font-medium'>
                Time Commitment
              </Label>
              <Select
                value={formData.timeCommitment}
                onValueChange={(value) =>
                  setFormData((prev) => ({ ...prev, timeCommitment: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder='Select time commitment...' />
                </SelectTrigger>
                <SelectContent>
                  {timeCommitmentOptions.map((option) => (
                    <SelectItem key={option} value={option}>
                      {option}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Preferred Meeting Times */}
            <div>
              <Label className='mb-2 text-sm font-medium'>
                Preferred Meeting Times
              </Label>
              <div className='grid grid-cols-2 gap-3'>
                {meetingTimesOptions.map((time) => (
                  <div key={time} className='flex items-center space-x-2'>
                    <Checkbox
                      id={time}
                      checked={
                        formData.preferredMeetingTimes?.includes(time) || false
                      }
                      onCheckedChange={() => handleMeetingTimeToggle(time)}
                    />
                    <Label
                      htmlFor={time}
                      className='cursor-pointer text-sm font-normal'
                    >
                      {time}
                    </Label>
                  </div>
                ))}
              </div>
            </div>

            {/* Location Preference */}
            <div>
              <Label className='mb-2 text-sm font-medium'>
                Meeting Location Preference
              </Label>
              <Select
                value={formData.location}
                onValueChange={(value: 'Remote' | 'InPerson' | 'Both') =>
                  setFormData((prev) => ({ ...prev, location: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {locationOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Response Time */}
            <div>
              <Label className='mb-2 text-sm font-medium'>
                Typical Response Time
              </Label>
              <Select
                value={formData.responseTime}
                onValueChange={(value) =>
                  setFormData((prev) => ({ ...prev, responseTime: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder='Select response time...' />
                </SelectTrigger>
                <SelectContent>
                  {responseTimeOptions.map((option) => (
                    <SelectItem key={option} value={option}>
                      {option}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Error Display */}
            {apiError && (
              <Alert variant='destructive'>
                <AlertCircle className='size-4' />
                <AlertDescription>{apiError}</AlertDescription>
              </Alert>
            )}

            {/* Action Buttons */}
            <div className='flex justify-end gap-2 pt-4'>
              <Button variant='outline' onClick={close}>
                Cancel
              </Button>
              <Button
                onClick={() => void handleSave()}
                disabled={apiLoading}
                className='min-w-[100px]'
              >
                {apiLoading ? (
                  <>
                    <Loader2 className='mr-2 size-4 animate-spin' />
                    Saving...
                  </>
                ) : (
                  'Save Settings'
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
