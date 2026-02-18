'use client';
import { ChatBot } from '@/components/chat/ChatBot';
import { MessageCircle } from 'lucide-react';

export default function ChatPage() {
  return (
    <div className='container mx-auto max-w-4xl px-4 py-8'>
      <div className='overflow-hidden rounded-xl border border-purple-100 shadow-xl'>
        {/* Chat Header */}
        <div className='flex items-center bg-gradient-to-r from-purple-600 to-indigo-600 px-6 py-4'>
          <div className='mr-3 rounded-full bg-white/20 p-2'>
            <MessageCircle className='size-6 text-white' />
          </div>
          <div>
            <h1 className='text-xl font-bold text-white'> AI Assistant</h1>
            <p className='text-sm text-purple-100'>
              Get help with technical skills and business topics
            </p>
          </div>
        </div>

        {/* Chat Container */}
        <div className='bg-white'>
          <ChatBot welcomeMessage="👋 Hello! I'm your AI assistant. How can I help you today? I can provide resources on technical skills like Frontend Development, or business topics like Marketing Strategy." />
        </div>
      </div>

      {/* Optional Features Section */}
      <div className='mt-8 grid grid-cols-1 gap-4 md:grid-cols-3'>
        <FeatureCard
          title='Technical Skills'
          description='Find resources for frontend, backend, design, and more'
          icon='💻'
        />
        <FeatureCard
          title='Business Strategy'
          description='Learn about marketing, leadership, and management'
          icon='📊'
        />
        <FeatureCard
          title='Career Guidance'
          description='Discover skills that can advance your career'
          icon='🚀'
        />
      </div>
    </div>
  );
}

// Helper component for the feature cards
function FeatureCard({
  title,
  description,
  icon,
}: {
  title: string;
  description: string;
  icon: string;
}) {
  return (
    <div className='rounded-lg border border-gray-100 bg-white p-5 shadow-md transition-shadow hover:shadow-lg'>
      <div className='mb-2 text-3xl'>{icon}</div>
      <h3 className='mb-1 text-lg font-semibold text-gray-800'>{title}</h3>
      <p className='text-sm text-gray-600'>{description}</p>
    </div>
  );
}
