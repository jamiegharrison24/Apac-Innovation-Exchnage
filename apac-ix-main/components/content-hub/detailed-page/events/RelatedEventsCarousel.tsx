// components/events/RelatedEventsCarousel.tsx
'use client';

import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CalendarDays } from 'lucide-react';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';
import { motion } from 'framer-motion';
import Image from 'next/image';

interface RelatedEvent {
  id: string;
  title: string;
  date: string;
  imageUrl: string;
  isNew?: boolean;
  isFeatured?: boolean;
  url?: string;
}

interface RelatedEventsCarouselProps {
  title?: string;
  events: RelatedEvent[];
  className?: string;
}

export default function RelatedEventsCarousel({
  title = 'Similar Events',
  events = [],
  className,
}: RelatedEventsCarouselProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className={className}
    >
      {/* Section Title */}
      <motion.h2
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5 }}
        className='mb-6 flex items-center text-2xl font-bold text-gray-800'
      >
        <motion.span
          initial={{ height: 0 }}
          animate={{ height: '2rem' }}
          transition={{ duration: 0.3 }}
          className='mr-3 h-8 w-1 rounded-full bg-green-600'
        />
        {title}
      </motion.h2>

      {/* Empty state */}
      {events.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className='rounded-lg border border-dashed border-gray-200 bg-white/60 p-8 text-center text-sm text-muted-foreground'
        >
          No Related Events
        </motion.div>
      ) : (
        /* Carousel */
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className='relative px-6'
        >
          <Carousel
            className='w-full'
            opts={{
              loop: true,
              align: 'start',
              startIndex: 0,
            }}
          >
            <CarouselContent className='-ml-1'>
              {events.map((event, index) => (
                <CarouselItem
                  key={`${event.id}-${index}`}
                  className='pb-4 pl-1 sm:basis-1/2 md:basis-1/3'
                >
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      type: 'spring',
                      stiffness: 100,
                      delay: index * 0.1,
                    }}
                    whileHover={{
                      y: -8,
                      boxShadow: '0px 10px 25px -5px rgba(186, 122, 255, 0.3)',
                      transition: {
                        type: 'spring',
                        stiffness: 200,
                      },
                    }}
                  >
                    <Card className='my-3 h-full overflow-hidden rounded-lg bg-white transition-all duration-300'>
                      <CardContent className='p-0'>
                        {/* Event Image */}
                        <div className='relative'>
                          <Image
                            src={event.imageUrl}
                            alt={event.title}
                            className='h-40 w-full object-cover transition-transform duration-500 group-hover:scale-105'
                            width={600}
                            height={40}
                          />

                          {/* Badge (New or Featured) */}
                          {(event.isNew || event.isFeatured) && (
                            <motion.div
                              className='absolute right-2 top-2'
                              initial={{ scale: 0.8, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              transition={{
                                type: 'spring',
                                stiffness: 300,
                                delay: index * 0.1 + 0.2,
                              }}
                            >
                              {event.isNew ? (
                                <Badge className='bg-[#16A34A] text-white'>
                                  New
                                </Badge>
                              ) : (
                                <Badge className='bg-green-600 text-white'>
                                  Featured
                                </Badge>
                              )}
                            </motion.div>
                          )}
                        </div>

                        {/* Event Details */}
                        <div className='p-4'>
                          <h3 className='mb-2 line-clamp-2 font-medium transition-colors hover:text-green-600'>
                            {event.title}
                          </h3>
                          <div className='mb-3 flex items-center text-sm text-gray-500'>
                            <CalendarDays className='mr-1 size-4' />
                            <span>{event.date}</span>
                          </div>

                          {/* Link to Event */}
                          <Link
                            href={event.url || `/events/${event.id}`}
                            className='block'
                          >
                            <Button
                              variant='outline'
                              size='sm'
                              className='mt-2 w-full border-green-600 text-green-600 transition-colors hover:bg-green-600 hover:text-white'
                            >
                              Learn More
                            </Button>
                          </Link>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                </CarouselItem>
              ))}
            </CarouselContent>

            {/* Navigation Buttons */}
            <motion.div
              className='absolute -left-4 top-1/2 z-10 -translate-y-1/2'
              whileHover={{
                scale: 1.1,
                transition: { type: 'spring', stiffness: 300 },
              }}
            >
              <CarouselPrevious className='border border-gray-200 bg-white shadow-md transition-colors duration-300 hover:bg-green-600 hover:text-white' />
            </motion.div>

            <motion.div
              className='absolute -right-4 top-1/2 z-10 -translate-y-1/2'
              whileHover={{
                scale: 1.1,
                transition: { type: 'spring', stiffness: 300 },
              }}
            >
              <CarouselNext className='border border-gray-200 bg-white shadow-md transition-colors duration-300 hover:bg-green-600 hover:text-white' />
            </motion.div>
          </Carousel>
        </motion.div>
      )}
    </motion.div>
  );
}
