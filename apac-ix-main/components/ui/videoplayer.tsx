'use client';

import { useState, useRef, useEffect, useMemo } from 'react';

import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize,
  Settings,
} from 'lucide-react';
import { cn } from '@/lib/utils/ui';

/**
 * Minimal typed surface for hls.js to avoid 'any' pollution from unresolved types.
 * Adjust/extend if you use more of the API.
 */
type HlsErrorType = 'networkError' | 'mediaError' | 'other';
interface HlsErrorData {
  fatal?: boolean;
  // We’ll map the concrete constants to these union literals
  type?: HlsErrorType;
}
interface HlsEventsMap {
  ERROR: string;
}
interface HlsErrorTypesMap {
  NETWORK_ERROR: string;
  MEDIA_ERROR: string;
}
interface HlsStatic {
  isSupported(): boolean;
  Events: HlsEventsMap;
  ErrorTypes: HlsErrorTypesMap;
  new (): HlsInstance;
}
interface HlsInstance {
  loadSource(src: string): void;
  attachMedia(video: HTMLVideoElement): void;
  startLoad(): void;
  recoverMediaError(): void;
  destroy(): void;
  on(event: string, handler: (evt: string, data: HlsErrorData) => void): void;
}

interface VideoPlayerProps {
  src: string;
  poster?: string | { url: string; alt?: string };
  title: string;
  /** Accent theme for UI highlights */
  accent?: 'default' | 'orange';
  /** Optional control sizing override; responsive by default */
  uiSize?: 'sm' | 'md' | 'lg' | 'responsive';
}

export function VideoPlayer({
  src,
  poster,
  title,
  accent = 'default',
  uiSize = 'responsive',
}: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<HlsInstance | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [showSettings, setShowSettings] = useState(false);
  const controlsTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  const isHls = useMemo(() => /\.m3u8($|\?)/.test(src), [src]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const updateTime = () => setCurrentTime(video.currentTime);
    const updateDuration = () => setDuration(video.duration);
    const onEnded = () => setIsPlaying(false);
    const onVideoError = () => setError('Playback error');

    video.addEventListener('timeupdate', updateTime);
    video.addEventListener('loadedmetadata', updateDuration);
    video.addEventListener('ended', onEnded);
    video.addEventListener('error', onVideoError);

    return () => {
      video.removeEventListener('timeupdate', updateTime);
      video.removeEventListener('loadedmetadata', updateDuration);
      video.removeEventListener('ended', onEnded);
      video.removeEventListener('error', onVideoError);
    };
  }, []);

  // Handle HLS playback via hls.js when needed
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    // Clean up any previous hls instance before switching sources
    if (hlsRef.current) {
      try {
        hlsRef.current.destroy();
      } catch {
        // ignore
      }
      hlsRef.current = null;
    }

    setError(null);

    if (!isHls) {
      // Non-HLS: assign src directly
      video.src = src;
      return;
    }

    // Native HLS support (Safari/iOS)
    if (
      video.canPlayType('application/vnd.apple.mpegurl') ||
      video.canPlayType('application/x-mpegURL')
    ) {
      video.src = src;
      return;
    }

    let cancelled = false;

    // Run async import and guard promise with `void`
    void (async () => {
      try {
        // Cast the module to our typed surface (prevents `any` leaks)
        const mod = (await import('hls.js')) as unknown as {
          default: HlsStatic;
        };
        const Hls = mod.default;

        if (Hls.isSupported()) {
          const hls = new Hls();
          hlsRef.current = hls;

          if (!cancelled) {
            hls.loadSource(src);
            hls.attachMedia(video);

            hls.on(Hls.Events.ERROR, (_evt: string, data: HlsErrorData) => {
              if (!data?.fatal) return;

              // Map the constants to our union literals (by string compare)
              switch (data.type) {
                case Hls.ErrorTypes.NETWORK_ERROR:
                  hls.startLoad();
                  break;
                case Hls.ErrorTypes.MEDIA_ERROR:
                  hls.recoverMediaError();
                  break;
                default:
                  try {
                    hls.destroy();
                  } catch {
                    // ignore
                  }
                  setError('Playback error');
                  break;
              }
            });
          }
        } else {
          // Fallback: assign src directly
          video.src = src;
        }
      } catch {
        video.src = src;
      }
    })();

    return () => {
      cancelled = true;
      if (hlsRef.current) {
        try {
          hlsRef.current.destroy();
        } catch {
          // ignore
        }
        hlsRef.current = null;
      }
    };
  }, [src, isHls, reloadToken]);

  const togglePlay = async () => {
    const video = videoRef.current;
    if (!video) return;

    try {
      if (isPlaying) {
        // pause() is synchronous (void)
        video.pause();
        setIsPlaying(false);
      } else {
        await video.play();
        setIsPlaying(true);
      }
    } catch {
      // browser may block autoplay; ignore
    }
  };

  const handleSeek = (value: number[]) => {
    const video = videoRef.current;
    if (!video) return;

    const newTime = (value[0] / 100) * duration;
    video.currentTime = newTime;
    setCurrentTime(newTime);
  };

  const handleVolumeChange = (value: number[]) => {
    const video = videoRef.current;
    if (!video) return;

    const newVolume = value[0] / 100;
    video.volume = newVolume;
    setVolume(newVolume);
    setIsMuted(newVolume === 0);
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;

    if (isMuted) {
      video.volume = volume;
      setIsMuted(false);
    } else {
      video.volume = 0;
      setIsMuted(true);
    }
  };

  const toggleFullscreen = () => {
    const video = videoRef.current;
    if (!video) return;

    if (!isFullscreen) {
      void video.requestFullscreen?.();
      setIsFullscreen(true);
    } else {
      void document.exitFullscreen?.();
      setIsFullscreen(false);
    }
  };

  const skip = (seconds: number) => {
    const video = videoRef.current;
    if (!video) return;

    video.currentTime = Math.max(
      0,
      Math.min(duration, video.currentTime + seconds),
    );
  };

  const changePlaybackRate = (rate: number) => {
    const video = videoRef.current;
    if (!video) return;

    video.playbackRate = rate;
    setPlaybackRate(rate);
    setShowSettings(false);
  };

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const handleMouseMove = () => {
    setShowControls(true);
    if (controlsTimeoutRef.current) {
      clearTimeout(controlsTimeoutRef.current);
    }
    controlsTimeoutRef.current = setTimeout(() => {
      if (isPlaying) setShowControls(false);
    }, 3000);
  };

  // Clear any pending hide timer on unmount
  useEffect(() => {
    return () => {
      if (controlsTimeoutRef.current) {
        clearTimeout(controlsTimeoutRef.current);
        controlsTimeoutRef.current = null;
      }
    };
  }, []);

  const handleRetry = () => {
    const video = videoRef.current;
    setError(null);
    if (!video) return;

    if (isHls) {
      setReloadToken((t) => t + 1);
    } else {
      try {
        video.load();
        void video.play().catch(() => undefined);
      } catch {
        // ignore
      }
    }
  };

  const sliderColor = accent === 'orange' ? 'orange' : 'default';

  // Responsive control sizing
  const iconSizeResponsive = 'size-4 sm:size-5 md:size-6';
  const overlayBtnResponsive = 'size-12 sm:size-14 md:size-16 lg:size-20';
  const overlayIconResponsive = 'size-6 sm:size-7 md:size-8 lg:size-10';

  const fixedIconSize =
    uiSize === 'sm' ? 'size-4' : uiSize === 'lg' ? 'size-6' : 'size-5';
  const fixedOverlayBtn =
    uiSize === 'sm' ? 'size-12' : uiSize === 'lg' ? 'size-20' : 'size-16';
  const fixedOverlayIcon =
    uiSize === 'sm' ? 'size-6' : uiSize === 'lg' ? 'size-10' : 'size-8';
  const btnIconSize =
    uiSize === 'responsive' ? iconSizeResponsive : fixedIconSize;
  const playOverlayBtn =
    uiSize === 'responsive' ? overlayBtnResponsive : fixedOverlayBtn;
  const playOverlayIcon =
    uiSize === 'responsive' ? overlayIconResponsive : fixedOverlayIcon;
  return (
    <div
      className='group relative aspect-video w-full overflow-hidden bg-black'
      onMouseMove={handleMouseMove}
      onMouseLeave={() => isPlaying && setShowControls(false)}
    >
      <video
        ref={videoRef}
        // For HLS we attach via hls.js or native; avoid setting src directly
        src={!isHls ? src : undefined}
        poster={typeof poster === 'string' ? poster : poster?.url}
        className='size-full object-contain'
        onClick={() => void togglePlay()}
        aria-label={title}
        title={title}
      />

      {error && (
        <div className='absolute inset-x-0 top-0 z-10 m-4 rounded-md bg-red-600/90 px-3 py-2 text-sm text-white shadow'>
          <div className='flex items-center justify-between gap-3'>
            <span>{error}</span>
            <Button
              size='sm'
              variant='secondary'
              onClick={handleRetry}
              className='bg-white text-red-600 hover:bg-white/90'
            >
              Retry
            </Button>
          </div>
        </div>
      )}

      {/* Play button overlay */}
      {!isPlaying && (
        <div className='absolute inset-0 flex items-center justify-center bg-black/20'>
          <Button
            size={uiSize === 'lg' ? 'lg' : uiSize === 'sm' ? 'sm' : 'lg'}
            onClick={() => void togglePlay()}
            className={cn(
              'rounded-full bg-white/90 text-black hover:bg-white',
              playOverlayBtn,
            )}
            aria-label='Play'
          >
            <Play className={cn('ml-1', playOverlayIcon)} />
          </Button>
        </div>
      )}

      {/* Controls */}
      <div
        className={`absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-4 transition-opacity duration-300 ${
          showControls ? 'opacity-100' : 'opacity-0'
        }`}
      >
        {/* Progress bar */}
        <div className='mb-4'>
          <Slider
            value={[duration ? (currentTime / duration) * 100 : 0]}
            onValueChange={handleSeek}
            className='w-full'
            color={sliderColor}
            step={0.1}
          />
        </div>

        <div className='flex flex-wrap items-center justify-between gap-2'>
          <div className='flex items-center gap-2'>
            <Button
              variant='ghost'
              size='icon'
              onClick={() => void togglePlay()}
              className='text-white hover:bg-white/20'
              aria-label={isPlaying ? 'Pause' : 'Play'}
            >
              {isPlaying ? (
                <Pause className={btnIconSize} />
              ) : (
                <Play className={btnIconSize} />
              )}
            </Button>

            <Button
              variant='ghost'
              size='icon'
              onClick={() => skip(-10)}
              className='text-white hover:bg-white/20'
              aria-label='Back 10 seconds'
            >
              {/* Use proper rewind icon */}
              <svg
                viewBox='0 0 24 24'
                className={cn(btnIconSize)}
                fill='none'
                stroke='currentColor'
                strokeWidth='2'
                strokeLinecap='round'
                strokeLinejoin='round'
                aria-hidden='true'
              >
                <path d='M11 19l-9-7 9-7v14z'></path>
                <path d='M22 19l-9-7 9-7v14z'></path>
              </svg>
            </Button>

            <Button
              variant='ghost'
              size='icon'
              onClick={() => skip(10)}
              className='text-white hover:bg-white/20'
              aria-label='Forward 10 seconds'
            >
              {/* Use proper fast-forward icon */}
              <svg
                viewBox='0 0 24 24'
                className={cn(btnIconSize)}
                fill='none'
                stroke='currentColor'
                strokeWidth='2'
                strokeLinecap='round'
                strokeLinejoin='round'
                aria-hidden='true'
              >
                <path d='M13 19l9-7-9-7v14z'></path>
                <path d='M2 19l9-7-9-7v14z'></path>
              </svg>
            </Button>

            <div className='ml-2 flex items-center gap-2'>
              <Button
                variant='ghost'
                size='icon'
                onClick={toggleMute}
                className='text-white hover:bg-white/20'
                aria-label={isMuted ? 'Unmute' : 'Mute'}
              >
                {isMuted ? (
                  <VolumeX className={btnIconSize} />
                ) : (
                  <Volume2 className={btnIconSize} />
                )}
              </Button>

              <div className='w-20'>
                <Slider
                  value={[isMuted ? 0 : volume * 100]}
                  onValueChange={handleVolumeChange}
                  className='w-full'
                  color={sliderColor}
                  step={1}
                />
              </div>
            </div>

            <span className='ml-4 text-sm text-white'>
              {formatTime(currentTime)} / {formatTime(duration)}
            </span>
          </div>

          <div className='flex items-center gap-2'>
            <div className='relative'>
              <Button
                variant='ghost'
                size='icon'
                onClick={() => setShowSettings((s) => !s)}
                className='text-white hover:bg-white/20'
                aria-label='Settings'
              >
                <Settings className={btnIconSize} />
              </Button>

              {showSettings && (
                <div className='absolute bottom-full right-0 mb-2 min-w-32 rounded-lg bg-black/90 p-2'>
                  <div className='mb-2 text-sm text-white'>Speed</div>
                  {[0.5, 0.75, 1, 1.25, 1.5, 2].map((rate) => (
                    <button
                      key={rate}
                      onClick={() => changePlaybackRate(rate)}
                      className={`block w-full rounded px-2 py-1 text-left text-sm hover:bg-white/20 ${
                        playbackRate === rate
                          ? accent === 'orange'
                            ? 'text-orange-400'
                            : 'text-blue-400'
                          : 'text-white'
                      }`}
                    >
                      {rate}x
                    </button>
                  ))}
                </div>
              )}
            </div>

            <Button
              variant='ghost'
              size='icon'
              onClick={toggleFullscreen}
              className='text-white hover:bg-white/20'
              aria-label='Fullscreen'
            >
              <Maximize className={btnIconSize} />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
