# Password recovery on the production domain

The account page supports recovery through a configurable-length email code verified by
Supabase Auth. Previously sent recovery links still use the existing callback
flow. The recovery form is only shown after authentication succeeds.

## Enable reset codes in Supabase

After deploying the account page and passing CI, open the production project's
Authentication > Emails > Reset password template. Preserve its current
subject and HTML privately for rollback. Change only the reset password
template. Keep confirmation emails, SMTP settings, redirect URLs, expiration
and server-side rate limits unchanged.

Subject: Reset your Scanborn password

Paste this HTML into the reset password template:

```html
<h2>Reset your Scanborn password</h2>
<p>Enter this reset code on the Scanborn password reset screen:</p>
<p style="font-size:28px;font-weight:bold;letter-spacing:4px">{{ .Token }}</p>
<p>Return to the tab where you requested the reset email. Enter the code, select Verify code, then choose a new password with at least 12 characters.</p>
<p>Use the code from your latest reset email. Keep it private. If you did not request a reset, you can ignore this email.</p>
```

Do not include the one-time recovery link in new reset emails. Email security
scanners or link tracking can follow that URL before the player does. See
https://supabase.com/docs/guides/auth/auth-email-templates#email-prefetching.

## Verify on a test account

- Request a password reset on scanbornmonsters.com from a signed-out session.
- Confirm the email contains the code and that the page remains open.
- Enter the newest code; verify that the password form appears.
- Set a new password. Sign out and sign back in with the new password.
- Confirm the starter, inventory and progress remain unchanged.
- Verify registration confirmation and existing account login still work.

If necessary, restore the previous reset password template. The account page
still supports existing password reset links. Do not share real codes or
passwords in test reports.
