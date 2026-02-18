// components/events/AddToCalendarModal.tsx

/*
 * This component provides a modal interface for users to add the event to their preferred
 * calendar application. It supports various calendar services and offers a downloadable
 * ICS file option. The modal features smooth animations to enhance the user experience.
 */

'use client';

// Import
import { useState } from 'react';
import {
  motion,
  AnimatePresence,
  type Variants,
  type Transition,
} from 'framer-motion';
import Image from 'next/image';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Calendar, CheckCircle2, FileDown } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';

// Calendar service icons components
const GoogleCalendarIcon = () => (
  <Image
    src='/google-calendar.svg'
    alt='Google Calendar'
    width={24}
    height={24}
    className='size-6'
  />
);

const OutlookIcon = () => (
  <Image
    src='/ms-outlook.svg'
    alt='Microsoft Outlook'
    width={24}
    height={24}
    className='size-6'
  />
);

const AppleCalendarIcon = () => (
  <Image
    src='/apple-calendar.svg'
    alt='Apple Calendar'
    width={24}
    height={24}
    className='size-6'
  />
);

// Props interface for the component
interface AddToCalendarModalProps {
  isOpen: boolean;
  onClose: () => void;
  eventDetails: {
    title: string;
    description: string;
    startDate: string; // ISO format
    endDate: string; // ISO format
    location: string;
    timezone: string;
  };
}

export default function AddToCalendarModal({
  isOpen,
  onClose,
  eventDetails,
}: AddToCalendarModalProps) {
  // State for active tab and reminder time
  const [activeTab, setActiveTab] = useState('calendar-service');
  const [reminderTime, setReminderTime] = useState('30');
  const [isSuccessShown, setIsSuccessShown] = useState(false);

  // Animation settings
  const spring: Transition = { type: 'spring', stiffness: 300, damping: 20 };

  const modalContentVariants: Variants = {
    hidden: { opacity: 0, scale: 0.95 },
    visible: { opacity: 1, scale: 1, transition: { duration: 0.2 } },
    exit: { opacity: 0, scale: 0.95, transition: { duration: 0.15 } },
  };

  const successVariants: Variants = {
    hidden: { scale: 0 },
    visible: { scale: 1, transition: spring },
  };

  const buttonVariants: Variants = {
    rest: { scale: 1 },
    hover: { scale: 1.05, transition: spring },
  };

  // Function to format date for display
  const formatEventDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  // Generate ICS file content
  const generateICSFile = () => {
    const startDate = new Date(eventDetails.startDate);
    const endDate = new Date(eventDetails.endDate);

    // Format dates for iCalendar format
    const formatDateForICS = (date: Date) => {
      return date.toISOString().replace(/-|:|\.\d+/g, '');
    };

    const icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'BEGIN:VEVENT',
      `SUMMARY:${eventDetails.title}`,
      `DTSTART:${formatDateForICS(startDate)}`,
      `DTEND:${formatDateForICS(endDate)}`,
      `LOCATION:${eventDetails.location}`,
      `DESCRIPTION:${eventDetails.description.replace(/\n/g, '\\n')}`,
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');

    return icsContent;
  };

  // Download ICS file
  const downloadICSFile = () => {
    const icsContent = generateICSFile();
    const blob = new Blob([icsContent], {
      type: 'text/calendar;charset=utf-8',
    });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${eventDetails.title.replace(/\s+/g, '_')}.ics`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // Show success state
    setIsSuccessShown(true);

    // Close modal after delay
    setTimeout(() => {
      setIsSuccessShown(false);
      onClose();
    }, 1500);
  };

  // Generate calendar URLs
  const generateGoogleCalendarURL = () => {
    const startDate = new Date(eventDetails.startDate);
    const endDate = new Date(eventDetails.endDate);

    const formatDate = (date: Date) => {
      return date.toISOString().replace(/-|:|\.\d+/g, '');
    };

    const baseUrl = 'https://calendar.google.com/calendar/render';
    const params = new URLSearchParams({
      action: 'TEMPLATE',
      text: eventDetails.title,
      dates: `${formatDate(startDate)}/${formatDate(endDate)}`,
      details: eventDetails.description,
      location: eventDetails.location,
    });

    return `${baseUrl}?${params.toString()}`;
  };

  // Open calendar in new tab
  const openCalendarLink = (calendarType: string) => {
    let url = '';

    switch (calendarType) {
      case 'google':
        url = generateGoogleCalendarURL();
        break;
      case 'outlook-web':
        // Outlook Web URL generation would go here
        // This is simplified - actual implementation would need more detail
        url = 'https://outlook.office.com/calendar/action/compose...';
        break;
      default:
        console.error('Unknown calendar type');
        return;
    }

    window.open(url, '_blank');

    // Show success state
    setIsSuccessShown(true);

    // Close modal after delay
    setTimeout(() => {
      setIsSuccessShown(false);
      onClose();
    }, 1500);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <Dialog open={isOpen} onOpenChange={onClose}>
          <DialogContent className='sm:max-w-md'>
            <motion.div
              variants={modalContentVariants}
              initial='hidden'
              animate='visible'
              exit='exit'
            >
              {isSuccessShown ? (
                <div className='flex flex-col items-center justify-center py-8'>
                  <motion.div
                    variants={successVariants}
                    initial='hidden'
                    animate='visible'
                    className='mb-4 rounded-full bg-green-100 p-2 text-green-800'
                  >
                    <CheckCircle2 className='size-12 text-green-600' />
                  </motion.div>
                  <h2 className='mb-2 text-xl font-semibold'>
                    Added to Calendar
                  </h2>
                  <p className='text-center text-gray-500'>
                    Event has been successfully added to your calendar
                  </p>
                </div>
              ) : (
                <>
                  <DialogHeader>
                    <div className='flex items-center justify-between'>
                      <DialogTitle className='flex items-center gap-2 text-xl font-bold'>
                        <motion.div
                          initial={{ rotate: 0 }}
                          animate={{ rotate: [0, 15, 0, -15, 0] }}
                          transition={{ duration: 0.5, delay: 0.2 }}
                        >
                          <Calendar className='size-5 text-[#BA7AFF]' />
                        </motion.div>
                        Add to Calendar
                      </DialogTitle>
                    </div>
                    <DialogDescription className='pt-2'>
                      Add &quot;{eventDetails.title}&quot; to your preferred
                      calendar application.
                    </DialogDescription>
                  </DialogHeader>

                  {/* Event Details Summary */}
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1, duration: 0.3 }}
                    className='my-4 rounded-lg border border-[#9A5AFF] bg-purple-50 p-4 transition-all duration-300 hover:border-[#BA7AFF] hover:shadow-md hover:shadow-purple-100'
                  >
                    <h3 className='mb-2 font-medium text-[#BA7AFF]'>
                      {eventDetails.title}
                    </h3>
                    <div className='space-y-2 text-sm text-gray-600'>
                      <div className='flex items-start gap-2'>
                        <Calendar className='mt-0.5 size-4 text-[#BA7AFF]' />
                        <div>
                          <div>{formatEventDate(eventDetails.startDate)}</div>
                          <div>to {formatEventDate(eventDetails.endDate)}</div>
                        </div>
                      </div>
                      <div className='flex items-start gap-2'>
                        <svg
                          xmlns='http://www.w3.org/2000/svg'
                          width='16'
                          height='16'
                          viewBox='0 0 24 24'
                          fill='none'
                          stroke='currentColor'
                          strokeWidth='2'
                          strokeLinecap='round'
                          strokeLinejoin='round'
                          className='mt-0.5 text-[#BA7AFF]'
                        >
                          <path d='M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z' />
                          <circle cx='12' cy='10' r='3' />
                        </svg>
                        <div>{eventDetails.location}</div>
                      </div>
                    </div>
                  </motion.div>

                  <Tabs
                    defaultValue='calendar-service'
                    className='w-full'
                    value={activeTab}
                    onValueChange={setActiveTab}
                  >
                    <TabsList className='grid w-full grid-cols-2'>
                      <TabsTrigger
                        value='calendar-service'
                        className='data-[state=active]:bg-[#BA7AFF] data-[state=active]:text-white'
                      >
                        Calendar Service
                      </TabsTrigger>
                      <TabsTrigger
                        value='download-file'
                        className='data-[state=active]:bg-[#BA7AFF] data-[state=active]:text-white'
                      >
                        Download File
                      </TabsTrigger>
                    </TabsList>

                    <TabsContent
                      value='calendar-service'
                      className='space-y-4 py-4'
                    >
                      {/* Calendar Services */}
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.2 }}
                        className='grid grid-cols-2 gap-2'
                      >
                        <motion.div
                          variants={buttonVariants}
                          whileHover='hover'
                        >
                          <Button
                            variant='outline'
                            className='group h-20 w-full justify-start gap-3 px-4 py-3 hover:border-[#BA7AFF] hover:text-[#BA7AFF]'
                            onClick={() => openCalendarLink('google')}
                          >
                            <GoogleCalendarIcon />
                            <div className='text-left'>
                              <div className='font-medium group-hover:text-[#BA7AFF]'>
                                Google
                              </div>
                              <div className='text-xs text-gray-500'>
                                Calendar
                              </div>
                            </div>
                          </Button>
                        </motion.div>

                        <motion.div
                          variants={buttonVariants}
                          whileHover='hover'
                        >
                          <Button
                            variant='outline'
                            className='group h-20 w-full justify-start gap-3 px-4 py-3 hover:border-[#BA7AFF] hover:text-[#BA7AFF]'
                            onClick={() => openCalendarLink('outlook-web')}
                          >
                            <OutlookIcon />
                            <div className='text-left'>
                              <div className='font-medium group-hover:text-[#BA7AFF]'>
                                Outlook
                              </div>
                              <div className='text-xs text-gray-500'>
                                Web Calendar
                              </div>
                            </div>
                          </Button>
                        </motion.div>

                        <motion.div
                          variants={buttonVariants}
                          whileHover='hover'
                        >
                          <Button
                            variant='outline'
                            className='group h-20 w-full justify-start gap-3 px-4 py-3 hover:border-[#BA7AFF] hover:text-[#BA7AFF]'
                            onClick={downloadICSFile}
                          >
                            <AppleCalendarIcon />
                            <div className='text-left'>
                              <div className='font-medium group-hover:text-[#BA7AFF]'>
                                Apple
                              </div>
                              <div className='text-xs text-gray-500'>
                                Calendar
                              </div>
                            </div>
                          </Button>
                        </motion.div>

                        <motion.div
                          variants={buttonVariants}
                          whileHover='hover'
                        >
                          <Button
                            variant='outline'
                            className='group h-20 w-full justify-start gap-3 px-4 py-3 hover:border-[#BA7AFF] hover:text-[#BA7AFF]'
                            onClick={downloadICSFile}
                          >
                            <FileDown className='size-6 text-[#BA7AFF]' />
                            <div className='text-left'>
                              <div className='font-medium group-hover:text-[#BA7AFF]'>
                                Other
                              </div>
                              <div className='text-xs text-gray-500'>
                                Calendar Apps
                              </div>
                            </div>
                          </Button>
                        </motion.div>
                      </motion.div>

                      {/* Reminder Settings */}
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                        className='mt-6'
                      >
                        <Label
                          htmlFor='reminder'
                          className='text-sm font-medium'
                        >
                          Set Reminder (optional)
                        </Label>
                        <Select
                          value={reminderTime}
                          onValueChange={setReminderTime}
                        >
                          <SelectTrigger className='mt-2'>
                            <SelectValue placeholder='Set a reminder' />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value='0'>No reminder</SelectItem>
                            <SelectItem value='10'>
                              10 minutes before
                            </SelectItem>
                            <SelectItem value='30'>
                              30 minutes before
                            </SelectItem>
                            <SelectItem value='60'>1 hour before</SelectItem>
                            <SelectItem value='1440'>1 day before</SelectItem>
                          </SelectContent>
                        </Select>
                      </motion.div>
                    </TabsContent>

                    <TabsContent
                      value='download-file'
                      className='space-y-4 py-4'
                    >
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3 }}
                        className='rounded-lg border border-dashed border-gray-200 bg-gray-50 p-6 text-center'
                      >
                        <motion.div
                          initial={{ scale: 0.9, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{ delay: 0.2 }}
                          className='flex justify-center'
                        >
                          <FileDown className='size-10 text-[#BA7AFF]' />
                        </motion.div>
                        <h3 className='mb-1 mt-2 font-medium'>
                          Download Calendar File
                        </h3>
                        <p className='mb-4 text-sm text-gray-500'>
                          Download an .ics file to import into any calendar
                          application
                        </p>
                        <motion.div
                          variants={buttonVariants}
                          whileHover='hover'
                        >
                          <Button
                            onClick={downloadICSFile}
                            className='bg-[#BA7AFF] text-white hover:bg-[#8897FF]'
                          >
                            Download .ICS File
                          </Button>
                        </motion.div>
                      </motion.div>

                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.4 }}
                        className='mt-4 text-sm text-gray-500'
                      >
                        <h4 className='mb-2 font-medium text-gray-700'>
                          Compatible with:
                        </h4>
                        <div className='mt-2 flex flex-wrap gap-4'>
                          <div className='flex items-center gap-2'>
                            <GoogleCalendarIcon />
                            <span>Google Calendar</span>
                          </div>
                          <div className='flex items-center gap-2'>
                            <OutlookIcon />
                            <span>Outlook</span>
                          </div>
                          <div className='flex items-center gap-2'>
                            <AppleCalendarIcon />
                            <span>Apple Calendar</span>
                          </div>
                        </div>
                      </motion.div>
                    </TabsContent>
                  </Tabs>

                  <DialogFooter className='mt-4 flex gap-2'>
                    <Button
                      variant='outline'
                      onClick={onClose}
                      className='flex-1'
                    >
                      Cancel
                    </Button>
                    {activeTab === 'calendar-service' ? (
                      <motion.div
                        variants={buttonVariants}
                        whileHover='hover'
                        className='flex-1'
                      >
                        <Button
                          className='w-full bg-[#BA7AFF] text-white hover:bg-[#8897FF]'
                          onClick={() => openCalendarLink('google')}
                        >
                          Add Event
                        </Button>
                      </motion.div>
                    ) : (
                      <motion.div
                        variants={buttonVariants}
                        whileHover='hover'
                        className='flex-1'
                      >
                        <Button
                          className='w-full bg-[#BA7AFF] text-white hover:bg-[#8897FF]'
                          onClick={downloadICSFile}
                        >
                          Download
                        </Button>
                      </motion.div>
                    )}
                  </DialogFooter>
                </>
              )}
            </motion.div>
          </DialogContent>
        </Dialog>
      )}
    </AnimatePresence>
  );
}
