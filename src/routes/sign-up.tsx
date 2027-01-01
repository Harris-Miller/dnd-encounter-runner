import { useMutation } from '@tanstack/react-query';
import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useId, useState } from 'react';
import type { FC } from 'react';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import {
  PasswordInput,
  PasswordInputGroup,
  PasswordInputInput,
  PasswordInputTrigger,
} from '@/components/ui/password-input';

import { mutateSignUpWithPassword } from '../api/auth';
import { FullScreenCenter } from '../components/FullScreenCenter';
import { RouterLink } from '../components/RouterLink';

const MINIMUM_DISPLAY_NAME_LENGTH = 3;
const MINIMUM_PASSWORD_LENGTH = 6;

const SignUpComponent: FC = () => {
  const navigate = useNavigate();
  const displayNameInputId = useId();
  const emailInputId = useId();
  const passwordInputId = useId();
  const confirmPasswordInputId = useId();

  const [email, setEmail] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);

  const signUpMutation = useMutation({
    ...mutateSignUpWithPassword,
    onSuccess: () => {
      navigate({ to: '/dashboard' });
    },
  });

  const trimmedEmail = email.trim();
  const trimmedDisplayName = displayName.trim();
  const isPasswordTooShort = password.length < MINIMUM_PASSWORD_LENGTH;
  const isDisplayNameTooShort = trimmedDisplayName.length < MINIMUM_DISPLAY_NAME_LENGTH;
  const doPasswordsMatch = password === confirmPassword;
  const isSubmitDisabled =
    trimmedEmail === '' || isPasswordTooShort || isDisplayNameTooShort || !doPasswordsMatch || signUpMutation.isPending;

  const handleSignUp = () => {
    if (isSubmitDisabled) {
      return;
    }

    signUpMutation.mutate({ displayName: trimmedDisplayName, email: trimmedEmail, password });
  };

  const confirmPasswordError = confirmPassword !== '' && !doPasswordsMatch;

  return (
    <FullScreenCenter>
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">DnD Encounter Runner</CardTitle>
          <CardDescription>Create Account</CardDescription>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={event => {
              event.preventDefault();
              handleSignUp();
            }}
          >
            <FieldGroup>
              {signUpMutation.isError ? (
                <Alert variant="destructive">
                  <AlertDescription>{signUpMutation.error.message}</AlertDescription>
                </Alert>
              ) : null}
              <Field>
                <FieldLabel htmlFor={displayNameInputId}>Display Name</FieldLabel>
                <Input
                  id={displayNameInputId}
                  onChange={event => {
                    setDisplayName(event.target.value);
                  }}
                  type="text"
                  value={displayName}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor={emailInputId}>Email</FieldLabel>
                <Input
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
                <PasswordInput onVisibleChange={setShowPasswords} visible={showPasswords}>
                  <PasswordInputGroup>
                    <PasswordInputInput
                      autoComplete="new-password"
                      id={passwordInputId}
                      onChange={event => {
                        setPassword(event.target.value);
                      }}
                      value={password}
                    />
                    <PasswordInputTrigger />
                  </PasswordInputGroup>
                </PasswordInput>
                <FieldDescription>Must be at least {MINIMUM_PASSWORD_LENGTH} characters</FieldDescription>
              </Field>
              <Field invalid={confirmPasswordError}>
                <FieldLabel htmlFor={confirmPasswordInputId}>Confirm password</FieldLabel>
                <PasswordInput
                  invalid={confirmPasswordError}
                  onVisibleChange={setShowPasswords}
                  visible={showPasswords}
                >
                  <PasswordInputGroup>
                    <PasswordInputInput
                      autoComplete="new-password"
                      id={confirmPasswordInputId}
                      onChange={event => {
                        setConfirmPassword(event.target.value);
                      }}
                      value={confirmPassword}
                    />
                    <PasswordInputTrigger />
                  </PasswordInputGroup>
                </PasswordInput>
                {confirmPasswordError ? <FieldError>Passwords do not match</FieldError> : null}
              </Field>
              <Button disabled={isSubmitDisabled} type="submit">
                Create account
              </Button>
            </FieldGroup>
          </form>
        </CardContent>
        <CardFooter className="justify-center text-sm">
          <p>
            Already have an account? <RouterLink to="/sign-in">Sign in</RouterLink>
          </p>
        </CardFooter>
      </Card>
    </FullScreenCenter>
  );
};

export const Route = createFileRoute('/sign-up')({
  component: SignUpComponent,
});
