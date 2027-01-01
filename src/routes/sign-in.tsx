import type { Provider } from '@supabase/supabase-js';
import { useMutation } from '@tanstack/react-query';
import { createFileRoute, useSearch } from '@tanstack/react-router';
import { useId, useState } from 'react';
import type { FC } from 'react';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Field, FieldGroup, FieldLabel, FieldSeparator } from '@/components/ui/field';
import { Input } from '@/components/ui/input';

import { mutateSignInWithOAuth, mutateSignInWithPassword } from '../api/auth';
import { FullScreenCenter } from '../components/FullScreenCenter';
import { DiscordIcon, FacebookIcon, GoogleIcon } from '../components/icons/BrandIcons';
import { RouterLink } from '../components/RouterLink';
import { absoluteBasepath } from '../router';

const SignInComponent: FC = () => {
  const searchParams = useSearch({ from: '/sign-in' });
  const emailInputId = useId();
  const passwordInputId = useId();
  const redirectParam = (searchParams as { redirect?: string }).redirect ?? '/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const oauthMutation = useMutation(mutateSignInWithOAuth);

  const passwordMutation = useMutation({
    ...mutateSignInWithPassword,
    onSuccess: () => {
      window.location.assign(`${absoluteBasepath}${decodeURIComponent(redirectParam)}`);
    },
  });

  const handleOAuthSignIn = (provider: Provider) => {
    oauthMutation.mutate({
      provider,
      redirectTo: `${absoluteBasepath}${decodeURIComponent(redirectParam)}`,
    });
  };

  const isPasswordSubmitDisabled = email.trim() === '' || password === '' || passwordMutation.isPending;

  const handlePasswordSignIn = () => {
    if (isPasswordSubmitDisabled) {
      return;
    }

    passwordMutation.mutate({ email: email.trim(), password });
  };

  return (
    <FullScreenCenter>
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">DnD Encounter Runner</CardTitle>
          <CardDescription>Sign In</CardDescription>
        </CardHeader>
        <CardContent>
          <FieldGroup>
            <Field>
              <Button
                onClick={() => {
                  handleOAuthSignIn('google');
                }}
                variant="outline"
              >
                <GoogleIcon data-icon="inline-start" />
                Google
              </Button>
              <Button
                onClick={() => {
                  handleOAuthSignIn('discord');
                }}
                variant="outline"
              >
                <DiscordIcon data-icon="inline-start" />
                Discord
              </Button>
              <Button className="cursor-not-allowed" variant="outline">
                <FacebookIcon data-icon="inline-start" />
                Facebook
              </Button>
            </Field>
            <FieldSeparator>or</FieldSeparator>
            {passwordMutation.isError ? (
              <Alert variant="destructive">
                <AlertDescription>{passwordMutation.error.message}</AlertDescription>
              </Alert>
            ) : null}
            <form
              className="flex flex-col gap-4"
              onSubmit={event => {
                event.preventDefault();
                handlePasswordSignIn();
              }}
            >
              <Field>
                <FieldLabel htmlFor={emailInputId}>Email</FieldLabel>
                <Input
                  autoComplete="email"
                  id={emailInputId}
                  onChange={event => {
                    setEmail(event.target.value);
                  }}
                  type="email"
                  value={email}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor={passwordInputId}>Password</FieldLabel>
                <Input
                  autoComplete="current-password"
                  id={passwordInputId}
                  onChange={event => {
                    setPassword(event.target.value);
                  }}
                  type="password"
                  value={password}
                />
              </Field>
              <Button disabled={isPasswordSubmitDisabled} type="submit">
                Sign In
              </Button>
            </form>
          </FieldGroup>
        </CardContent>
        <CardFooter className="justify-center text-sm">
          <p>
            Don&apos;t have an account? <RouterLink to="/sign-up">Sign up</RouterLink>
          </p>
        </CardFooter>
      </Card>
    </FullScreenCenter>
  );
};

export const Route = createFileRoute('/sign-in')({
  component: SignInComponent,
});
