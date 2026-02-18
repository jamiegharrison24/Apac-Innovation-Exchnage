import React, { forwardRef } from 'react';
import { ConnectionQuality } from '@heygen/streaming-avatar';

import { useConnectionQuality } from '../logic/useConnectionQuality';
import { useStreamingAvatarSession } from '../logic/useStreamingAvatarSession';
import { StreamingAvatarSessionState } from '../logic';
import { CloseIcon } from '../Icons';
import { Button } from '../Button';

export const AvatarVideo = forwardRef<HTMLVideoElement>(({}, ref) => {
  const { sessionState, stopAvatar } = useStreamingAvatarSession();
  const { connectionQuality } = useConnectionQuality();

  const isLoaded = sessionState === StreamingAvatarSessionState.CONNECTED;

  return (
    <>
      {connectionQuality !== ConnectionQuality.UNKNOWN && (
        <div className='absolute left-3 top-3 rounded-lg bg-black px-3 py-2 text-white'>
          Connection Quality: {connectionQuality}
        </div>
      )}
      {isLoaded && (
        <Button
          className='absolute right-3 top-3 z-10 bg-zinc-700/50 !p-2'
          onClick={() => void stopAvatar()}
        >
          <CloseIcon />
        </Button>
      )}
      <video
        ref={ref}
        autoPlay
        playsInline
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'contain',
        }}
      >
        <track kind='captions' />
      </video>
      {!isLoaded && (
        <div className='absolute left-0 top-0 flex size-full items-center justify-center'>
          Loading...
        </div>
      )}
    </>
  );
});
AvatarVideo.displayName = 'AvatarVideo';
