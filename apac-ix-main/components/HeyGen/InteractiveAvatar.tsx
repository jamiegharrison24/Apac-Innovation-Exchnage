import {
  AvatarQuality,
  StreamingEvents,
  VoiceChatTransport,
  VoiceEmotion,
  StartAvatarRequest,
  STTProvider,
  ElevenLabsModel,
} from '@heygen/streaming-avatar';
import { useEffect, useRef, useState } from 'react';
import { useMemoizedFn, useUnmount } from 'ahooks';

import { Button } from './Button';
import { AvatarConfig } from './AvatarConfig';
import { AvatarVideo } from './AvatarSession/AvatarVideo';
import { useStreamingAvatarSession } from './logic/useStreamingAvatarSession';
import { AvatarControls } from './AvatarSession/AvatarControls';
import { useVoiceChat } from './logic/useVoiceChat';
import { StreamingAvatarProvider, StreamingAvatarSessionState } from './logic';
import { LoadingIcon } from './Icons';

const customAvatarId = 'UNSET';
const knowledgeBaseId = 'UNSET';

const DEFAULT_CONFIG: StartAvatarRequest = {
  quality: AvatarQuality.Medium,
  avatarName: customAvatarId,
  knowledgeId: knowledgeBaseId,
  voice: {
    rate: 1.5,
    emotion: VoiceEmotion.EXCITED,
    model: ElevenLabsModel.eleven_flash_v2_5,
  },
  language: 'en',
  voiceChatTransport: VoiceChatTransport.WEBSOCKET,
  sttSettings: {
    provider: STTProvider.DEEPGRAM,
  },
};

function InteractiveAvatar() {
  const { initAvatar, startAvatar, stopAvatar, sessionState, stream } =
    useStreamingAvatarSession();
  const { startVoiceChat } = useVoiceChat();
  const [config, setConfig] = useState<StartAvatarRequest>(DEFAULT_CONFIG);
  const [errorState, setErrorState] = useState<{
    message: string;
    details?: unknown;
  } | null>(null);

  const mediaStream = useRef<HTMLVideoElement>(null);

  async function fetchAccessToken() {
    try {
      const response = await fetch('/api/get-access-token', { method: 'POST' });
      const data = (await response.json()) as {
        details: unknown;
        error: string;
        token: string;
        avatarId: string;
        knowledgeBaseId: string;
      };

      if (!response.ok) {
        console.error('Access token fetch failed:', data);
        setErrorState({
          message: data.error || 'Unknown error fetching access token',
          details: data.details,
        });
        return null;
      }

      // Build the updated config based on the current one
      const newConfig = {
        ...config,
        avatarName: data.avatarId,
        knowledgeId: data.knowledgeBaseId,
      };

      // Update React state
      setConfig(newConfig);

      // Return both token and the updated config to the caller
      return { token: data.token, updatedConfig: newConfig };
    } catch (error) {
      console.error('Error fetching access token:', error);
      throw error;
    }
  }

  const startSessionV2 = useMemoizedFn(async (isVoiceChat: boolean) => {
    try {
      const result = await fetchAccessToken();
      if (!result) {
        console.warn('Could not start session – access token unavailable.');
        return;
      }

      const { token, updatedConfig } = result;
      const avatar = initAvatar(token);

      avatar.on(StreamingEvents.AVATAR_START_TALKING, (e) => {
        console.log('Avatar started talking', e);
      });
      avatar.on(StreamingEvents.AVATAR_STOP_TALKING, (e) => {
        console.log('Avatar stopped talking', e);
      });
      avatar.on(StreamingEvents.STREAM_DISCONNECTED, () => {
        console.log('Stream disconnected');
      });
      avatar.on(StreamingEvents.STREAM_READY, (event: CustomEvent) => {
        console.log('>>>>> Stream ready:', event.detail);
      });
      avatar.on(StreamingEvents.USER_START, (event) => {
        console.log('>>>>> User started talking:', event);
      });
      avatar.on(StreamingEvents.USER_STOP, (event) => {
        console.log('>>>>> User stopped talking:', event);
      });
      avatar.on(StreamingEvents.USER_END_MESSAGE, (event) => {
        console.log('>>>>> User end message:', event);
      });
      avatar.on(StreamingEvents.USER_TALKING_MESSAGE, (event) => {
        console.log('>>>>> User talking message:', event);
      });
      avatar.on(StreamingEvents.AVATAR_TALKING_MESSAGE, (event) => {
        console.log('>>>>> Avatar talking message:', event);
      });
      avatar.on(StreamingEvents.AVATAR_END_MESSAGE, (event) => {
        console.log('>>>>> Avatar end message:', event);
      });

      await startAvatar(updatedConfig);

      if (isVoiceChat) {
        await startVoiceChat();
      }
    } catch (error) {
      console.error('Error starting avatar session:', error);
    }
  });

  useUnmount(() => {
    void stopAvatar();
  });

  useEffect(() => {
    if (stream && mediaStream.current) {
      mediaStream.current.srcObject = stream;
      mediaStream.current.onloadedmetadata = () => {
        void mediaStream.current!.play();
      };
    }
  }, [mediaStream, stream]);

  return (
    <div className='flex w-full flex-col gap-4'>
      <div className='flex flex-col overflow-hidden rounded-xl'>
        <div className='relative flex aspect-video w-full flex-col items-center justify-center overflow-hidden'>
          {sessionState !== StreamingAvatarSessionState.INACTIVE ? (
            <AvatarVideo ref={mediaStream} />
          ) : (
            <AvatarConfig config={config} onConfigChange={setConfig} />
          )}
        </div>
        <div className='flex w-full flex-col items-center justify-center gap-3 border-t border-zinc-700 p-4'>
          {errorState && (
            <div className='mt-2 text-center text-sm text-red-500'>
              <p>{errorState.message}</p>
              {errorState.details != null && (
                <pre className='mt-1 whitespace-pre-wrap text-xs text-gray-400'>
                  {typeof errorState.details === 'string'
                    ? errorState.details
                    : JSON.stringify(errorState.details, null, 2)}
                </pre>
              )}
            </div>
          )}
          {sessionState === StreamingAvatarSessionState.CONNECTED ? (
            <AvatarControls />
          ) : sessionState === StreamingAvatarSessionState.INACTIVE ? (
            <div className='flex flex-row gap-4'>
              <Button onClick={() => void startSessionV2(true)}>
                Start Voice Chat
              </Button>
              <Button
                onClick={() => {
                  void startSessionV2(false);
                }}
              >
                Start Text Chat
              </Button>
            </div>
          ) : (
            <LoadingIcon />
          )}
        </div>
      </div>
      {/* {sessionState === StreamingAvatarSessionState.CONNECTED && (
        <MessageHistory />
      )} */}
    </div>
  );
}

export default function InteractiveAvatarWrapper() {
  return (
    <StreamingAvatarProvider
      basePath={process.env.NEXT_PUBLIC_HEYGEN_BASE_API_URL}
    >
      <InteractiveAvatar />
    </StreamingAvatarProvider>
  );
}
