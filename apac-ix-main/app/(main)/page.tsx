import Link from 'next/link';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  ArrowRight,
  Users,
  Globe,
  Lightbulb,
  Newspaper,
  ChartColumn,
  CalendarDays,
  PlaySquare,
} from 'lucide-react';
import { cookies } from 'next/headers';

export default async function Home() {
  const cookieStore = await cookies();
  const authToken = cookieStore.get('auth_token')?.value ?? null;
  const isAuthenticated = Boolean(authToken);

  return (
    <div className='space-y-12'>
      {/* Hero Section (fluid-responsive) */}
      <section className='relative mx-auto w-full px-4 py-14 text-center sm:px-6 sm:py-20 md:py-28 lg:px-8 lg:py-32 xl:py-40'>
        {/* Headline: fluid size with clamp, tight leading, balanced text */}
        <h1 className='text-balance text-[clamp(2rem,4.5vw+0.5rem,4rem)] font-bold leading-[1.05] tracking-tight sm:text-[clamp(2.5rem,4vw+0.75rem,4.5rem)]'>
          Welcome to{' '}
          <span className='bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent'>
            APAC Innovation Exchange
          </span>
        </h1>

        {/* Subhead: fluid size, comfortable line-length */}
        <p className='mx-auto mt-4 max-w-3xl text-pretty text-[clamp(1rem,0.6vw+0.95rem,1.25rem)] leading-relaxed text-muted-foreground sm:mt-6'>
          Connecting Australian and Chinese innovation ecosystems to build
          partnerships that matter. Discover opportunities, share knowledge, and
          collaborate on groundbreaking projects.
        </p>

        {/* CTA group: stacked on mobile, inline from sm+, with fluid gaps */}
        <div className='mt-8 flex flex-col items-center justify-center gap-3 sm:mt-10 sm:flex-row sm:gap-4 md:mt-12 md:gap-5'>
          {!isAuthenticated ? (
            <>
              <Button size='lg' asChild>
                <Link href='/login'>
                  Get Started
                  <ArrowRight className='ml-2 size-4' />
                </Link>
              </Button>
              <Button variant='outline' size='lg' asChild>
                <Link href='/content-hub/'>Explore Contents</Link>
              </Button>
            </>
          ) : (
            <>
              <Button size='lg' asChild>
                <Link href='/content-hub/'>Explore Contents</Link>
              </Button>
              <Button variant='outline' size='lg' asChild>
                <Link href='/chatbot'>Chat with AI Assistant</Link>
              </Button>
            </>
          )}
        </div>
      </section>

      {/* Features Section */}
      <section className='grid gap-6 md:grid-cols-3'>
        <Card>
          <CardHeader>
            <Users className='size-8 text-primary' />
            <CardTitle>Connect & Collaborate</CardTitle>
            <CardDescription>
              Build meaningful partnerships with innovators across the APAC
              region
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className='text-sm text-muted-foreground'>
              Join a thriving community of entrepreneurs, researchers, and
              industry leaders working together to drive innovation.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <Globe className='size-8 text-primary' />
            <CardTitle>Global Reach</CardTitle>
            <CardDescription>
              Access opportunities across Australia and China
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className='text-sm text-muted-foreground'>
              Leverage our extensive network to expand your reach and discover
              new markets and partnerships.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <Lightbulb className='size-8 text-primary' />
            <CardTitle>Innovation Hub</CardTitle>
            <CardDescription>
              Stay updated with the latest trends and breakthroughs
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className='text-sm text-muted-foreground'>
              Access cutting-edge research, industry insights, and emerging
              technologies shaping the future.
            </p>
          </CardContent>
        </Card>
      </section>

      {/* Quick Links Section */}
      <section className='space-y-6'>
        <h2 className='text-center text-2xl font-bold'>Explore Our Platform</h2>
        <div className='grid gap-4 md:grid-cols-2'>
          <Card className='transition-shadow hover:shadow-lg'>
            <CardHeader>
              <CardTitle className='flex items-center gap-3'>
                <Newspaper className='text-red-600' />
                Latest News & Updates
              </CardTitle>
              <CardDescription>
                Stay informed with the latest developments in the APAC
                innovation ecosystem
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant='outline' asChild>
                <Link href='/content-hub/news'>
                  View News
                  <ArrowRight className='ml-2 size-4' />
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card className='transition-shadow hover:shadow-lg'>
            <CardHeader>
              <CardTitle className='flex items-center gap-3'>
                <ChartColumn className='text-blue-600' />
                Current Research & Reports
              </CardTitle>
              <CardDescription>
                Explore data-driven insights, whitepapers, and analysis from
                across the region.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant='outline' asChild>
                <Link href='/content-hub/reports'>
                  View Reports
                  <ArrowRight className='ml-2 size-4' />
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card className='transition-shadow hover:shadow-lg'>
            <CardHeader>
              <CardTitle className='flex items-center gap-3'>
                <CalendarDays className='text-green-600' />
                Upcoming Events
              </CardTitle>
              <CardDescription>
                Discover networking events, conferences, and workshops in your
                area
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant='outline' asChild>
                <Link href='/content-hub/events'>
                  View Events
                  <ArrowRight className='ml-2 size-4' />
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card className='transition-shadow hover:shadow-lg'>
            <CardHeader>
              <CardTitle className='flex items-center gap-3'>
                <PlaySquare className='text-orange-600' />
                Recent Videos & Podcasts
              </CardTitle>
              <CardDescription>
                Watch talks, interviews, and highlight reels from the APAC IX
                community.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant='outline' asChild>
                <Link href='/content-hub/medias'>
                  View Medias
                  <ArrowRight className='ml-2 size-4' />
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}
