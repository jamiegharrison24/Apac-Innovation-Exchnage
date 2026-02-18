'use client';

import { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { authApi, devApi } from '@/lib/api';
import { Copy, Check, ExternalLink, AlertTriangle } from 'lucide-react';

interface VerificationToken {
  email: string;
  token: string;
  createdAt: string;
  verificationUrl: string;
}

export default function DevVerificationPage() {
  const [mounted, setMounted] = useState(false);
  const [isDevMode, setIsDevMode] = useState(false);
  const [verificationTokens, setVerificationTokens] = useState<
    VerificationToken[]
  >([]);
  const [searchEmail, setSearchEmail] = useState('');
  const [searchResult, setSearchResult] = useState<VerificationToken | null>(
    null,
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedToken, setCopiedToken] = useState<string | null>(null);
  const [verificationResult, setVerificationResult] = useState<string | null>(
    null,
  );

  useEffect(() => {
    setMounted(true);
    // Check if we're in development mode - only on client side
    const isDev = process.env.NODE_ENV === 'development';
    setIsDevMode(isDev);

    if (isDev) {
      void fetchAllVerifications();
    }
  }, []);

  const fetchAllVerifications = async () => {
    try {
      setLoading(true);
      setError(null);

      // Check if devApi exists
      if (!devApi || !devApi.getAllVerificationTokens) {
        throw new Error(
          'devApi is not available. Make sure you are in development mode.',
        );
      }

      const response = await devApi.getAllVerificationTokens();
      setVerificationTokens(
        (response as { verifications: VerificationToken[] }).verifications ||
          [],
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to fetch verification tokens',
      );
    } finally {
      setLoading(false);
    }
  };

  const searchByEmail = async () => {
    if (!searchEmail.trim()) {
      setError('Please enter an email address');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      setSearchResult(null);

      // Check if devApi exists
      if (!devApi || !devApi.getVerificationToken) {
        throw new Error(
          'devApi is not available. Make sure you are in development mode.',
        );
      }

      const response = await devApi.getVerificationToken(searchEmail.trim());
      setSearchResult(response as VerificationToken);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to fetch verification token',
      );
      setSearchResult(null);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = async (text: string, type: 'token' | 'url') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedToken(`${type}-${text}`);
      setTimeout(() => setCopiedToken(null), 2000);
    } catch {
      setError('Failed to copy to clipboard');
    }
  };

  const verifyToken = async (token: string) => {
    try {
      setLoading(true);
      setError(null);
      setVerificationResult(null);
      // Pass dev=true to get JSON response instead of redirect
      const response = await authApi.verifyEmail(token, true);
      setVerificationResult(response.message);
      // Refresh the token list to show it's been removed
      await fetchAllVerifications();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to verify email');
    } finally {
      setLoading(false);
    }
  };

  // Show loading state during hydration
  if (!mounted) {
    return (
      <div className='container mx-auto p-6'>
        <Alert className='mx-auto max-w-2xl'>
          <AlertTriangle className='size-4' />
          <AlertDescription>Loading...</AlertDescription>
        </Alert>
      </div>
    );
  }

  // Show error if not in development mode
  if (!isDevMode) {
    return (
      <div className='container mx-auto p-6'>
        <Alert className='mx-auto max-w-2xl'>
          <AlertTriangle className='size-4' />
          <AlertDescription>
            This page is only available in development mode. Set
            NODE_ENV=development to access it.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className='container mx-auto space-y-6 p-6'>
      <div className='mx-auto max-w-4xl'>
        <div className='mb-6'>
          <h1 className='text-3xl font-bold'>
            Email Verification Development Tools
          </h1>
          <p className='mt-2 text-muted-foreground'>
            Development-only tools for testing email verification without
            sending actual emails.
          </p>
          <Badge variant='outline' className='mt-2'>
            Development Mode Only
          </Badge>
        </div>

        {error && (
          <Alert className='mb-6' variant='destructive'>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {verificationResult && (
          <Alert className='mb-6'>
            <AlertDescription>
              <strong>Verification Result:</strong> {verificationResult}
            </AlertDescription>
          </Alert>
        )}

        <div className='grid gap-6 md:grid-cols-2'>
          {/* Search by Email */}
          <Card>
            <CardHeader>
              <CardTitle>Search Verification Token</CardTitle>
              <CardDescription>
                Find verification token for a specific email address
              </CardDescription>
            </CardHeader>
            <CardContent className='space-y-4'>
              <div className='space-y-2'>
                <Label htmlFor='search-email'>Email Address</Label>
                <Input
                  id='search-email'
                  type='email'
                  placeholder='user@example.com'
                  value={searchEmail}
                  onChange={(e) => setSearchEmail(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && void searchByEmail()}
                />
              </div>
              <Button
                onClick={() => void searchByEmail()}
                disabled={loading}
                className='w-full'
              >
                {loading ? 'Searching...' : 'Search Token'}
              </Button>

              {searchResult && (
                <div className='mt-4 space-y-3 rounded-lg border p-4'>
                  <div>
                    <Label className='text-sm font-medium'>Email</Label>
                    <p className='text-sm text-muted-foreground'>
                      {searchResult.email}
                    </p>
                  </div>
                  <div>
                    <Label className='text-sm font-medium'>Token</Label>
                    <div className='flex items-center gap-2'>
                      <Textarea
                        readOnly
                        value={searchResult.token}
                        className='resize-none font-mono text-xs'
                        rows={3}
                      />
                      <Button
                        variant='outline'
                        size='sm'
                        onClick={() =>
                          void copyToClipboard(searchResult.token, 'token')
                        }
                      >
                        {copiedToken === `token-${searchResult.token}` ? (
                          <Check className='size-4' />
                        ) : (
                          <Copy className='size-4' />
                        )}
                      </Button>
                    </div>
                  </div>
                  <div>
                    <Label className='text-sm font-medium'>
                      Verification URL
                    </Label>
                    <div className='flex items-center gap-2'>
                      <Input
                        readOnly
                        value={searchResult.verificationUrl}
                        className='text-xs'
                      />
                      <Button
                        variant='outline'
                        size='sm'
                        onClick={() =>
                          void copyToClipboard(
                            searchResult.verificationUrl,
                            'url',
                          )
                        }
                      >
                        {copiedToken ===
                        `url-${searchResult.verificationUrl}` ? (
                          <Check className='size-4' />
                        ) : (
                          <Copy className='size-4' />
                        )}
                      </Button>
                      <Button
                        variant='outline'
                        size='sm'
                        onClick={() =>
                          window.open(searchResult.verificationUrl, '_blank')
                        }
                      >
                        <ExternalLink className='size-4' />
                      </Button>
                    </div>
                  </div>
                  <div className='flex gap-2'>
                    <Button
                      variant='default'
                      size='sm'
                      onClick={() => void verifyToken(searchResult.token)}
                      disabled={loading}
                    >
                      Verify This Token
                    </Button>
                  </div>
                  <div>
                    <Label className='text-sm font-medium'>Created At</Label>
                    <p className='text-sm text-muted-foreground'>
                      {new Date(searchResult.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* All Verification Tokens */}
          <Card>
            <CardHeader>
              <CardTitle>All Verification Tokens</CardTitle>
              <CardDescription>
                View all pending verification tokens in the system
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button
                onClick={() => void fetchAllVerifications()}
                disabled={loading}
                className='mb-4 w-full'
              >
                {loading ? 'Refreshing...' : 'Refresh All Tokens'}
              </Button>

              <div className='mb-4 text-sm text-muted-foreground'>
                Found {verificationTokens.length} verification token(s)
              </div>

              <div className='max-h-96 space-y-4 overflow-y-auto'>
                {verificationTokens.length === 0 ? (
                  <p className='py-4 text-center text-sm text-muted-foreground'>
                    No verification tokens found
                  </p>
                ) : (
                  verificationTokens.map((token, index) => (
                    <div
                      key={index}
                      className='space-y-2 rounded-lg border p-3'
                    >
                      <div className='flex items-start justify-between'>
                        <div className='min-w-0 flex-1'>
                          <p className='truncate text-sm font-medium'>
                            {token.email}
                          </p>
                          <p className='text-xs text-muted-foreground'>
                            {new Date(token.createdAt).toLocaleString()}
                          </p>
                        </div>
                        <div className='ml-2 flex gap-1'>
                          <Button
                            variant='outline'
                            size='sm'
                            onClick={() =>
                              void copyToClipboard(token.token, 'token')
                            }
                          >
                            {copiedToken === `token-${token.token}` ? (
                              <Check className='size-3' />
                            ) : (
                              <Copy className='size-3' />
                            )}
                          </Button>
                          <Button
                            variant='outline'
                            size='sm'
                            onClick={() => void verifyToken(token.token)}
                            disabled={loading}
                          >
                            Verify
                          </Button>
                        </div>
                      </div>
                      <Separator />
                      <div className='break-all rounded bg-muted p-2 font-mono text-xs'>
                        {token.token}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className='mt-6'>
          <CardHeader>
            <CardTitle>Usage Instructions</CardTitle>
          </CardHeader>
          <CardContent className='space-y-3 text-sm'>
            <div>
              <strong>1. Register a new user:</strong> Use the registration form
              to create a new account.
            </div>
            <div>
              <strong>2. Find the verification token:</strong> Use the search
              above or view all tokens to find the one for your email.
            </div>
            <div>
              <strong>3. Verify the email:</strong> Click &quot;Verify This
              Token&quot; or copy the token and use it manually.
            </div>
            <div>
              <strong>4. Test the flow:</strong> The verification should
              complete and you can then log in.
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
