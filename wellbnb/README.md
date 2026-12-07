# React TypeScript Starter Project

A modern React and TypeScript starter template, ready for rapid development and deployment.

## Features

- ⚛️ Built with [React 19](https://react.dev/) and [TypeScript](https://www.typescriptlang.org/)
- 🎧 Includes [react-icons](https://react-icons.github.io/react-icons/) for popular SVG icons
- 📦 Uses [react-scripts](https://www.npmjs.com/package/react-scripts) for easy development and building
- 🚀 Deployable to Netlify
- 💡 Example integrations: [Stripe](https://stripe.com/), [PapaParse](https://www.papaparse.com/), [react-router-dom](https://reactrouter.com/)

## Getting Started

1. **Clone or download this repository.**
2. **Install dependencies**  
   *(If using an online IDE or Codespace, dependencies may install automatically.)*
3. **Run the development server**  
   Use your IDE's "Start" or "Run" button, or use the built-in npm scripts panel.
4. **Build for production**  
   Use the `build` script from your IDE's npm scripts panel.

## Scripts

- `start` — Start the development server
- `build` — Build the app for production
- `test` — Run tests
- `eject` — Eject configs (not recommended)
- `predeploy` — Build before deploying
- `deploy` — Deploy to GitHub Pages

## Deployment

The repository's `netlify.toml` builds this directory and publishes `build/`.
Connect the repository to Netlify and deploy the `main` branch. The
`public/_redirects` file lets React Router serve routes such as `/travel`.
Configure the custom domain and HTTPS in Netlify's domain settings.

### Membership test (not enabled on the live site)

The optional paywall is a navigation gate, not secure content protection:
the source repository and browser assets are public. Do not rely on it to
protect confidential or paid content.

To test locally with the Netlify CLI, configure the following in
`wellbnb/.env`, then run `netlify dev` from the repository root.
The development command starts the nested app on port 3001. Add
`http://localhost:8889/membership` to the Supabase authentication redirect
allowlist, along with `/membership?recovery=1` for password resets. In a
Codespace, allow both paths on the forwarded HTTPS address instead.

```
REACT_APP_PAYWALL_MODE=test
PAYWALL_MODE=test
REACT_APP_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
REACT_APP_SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLISHABLE_KEY
SUPABASE_URL=https://YOUR_PROJECT.supabase.co
SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLISHABLE_KEY
STRIPE_TEST_SECRET_KEY=YOUR_STRIPE_TEST_SECRET_KEY
STRIPE_TEST_PRICE_MINDFUL=YOUR_MINDFUL_TEST_PRICE_ID
STRIPE_TEST_PRICE_HOLISTIC=YOUR_HOLISTIC_TEST_PRICE_ID
STRIPE_TEST_PRICE_LONGEVITY=YOUR_LONGEVITY_TEST_PRICE_ID
PAYWALL_TEST_SITE_URL=http://localhost:8889
```

Never commit `.env` or put a Stripe secret in a `REACT_APP_` variable. The
test environment uses separate Stripe subscriptions from live. Each member
must sign in with a verified email that
matches their Stripe customer email. Only active subscriptions containing a
configured plan's price ID grant access. Run `node --test wellbnb/tests/membership.test.js`
from the repository root for the membership checks.
Members can sign in with an email link or an existing password and can set or
reset their password. Email delivery requires a configured Supabase email provider.

The private content table can be created with the SQL in
`supabase/migrations/20261207170000_create_member_content.sql`. Creating the
empty table does not move content or secure the public application.

Before any live launch, `node scripts/check-live-prices.js` (from this directory)
can verify the three live USD monthly prices without creating payments. It
requires server-side `STRIPE_LIVE_SECRET_KEY` and
`STRIPE_LIVE_PRICE_MINDFUL`, `STRIPE_LIVE_PRICE_HOLISTIC`, and
`STRIPE_LIVE_PRICE_LONGEVITY`. Never commit or share the secret key. Passing
this check does not enable the paywall or make the application production-ready.

The production Netlify site must be connected to this repository and use the
included `netlify.toml` build settings. To enable the production gate, configure
these Netlify environment variables only after validating checkout and account
management in Stripe test mode:

- Build variables: `REACT_APP_PAYWALL_MODE=live`,
  `REACT_APP_SUPABASE_URL`, `REACT_APP_SUPABASE_PUBLISHABLE_KEY`.
- Function variables: `PAYWALL_MODE=live`, `PAYWALL_LIVE_SITE_URL`,
  `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `STRIPE_LIVE_SECRET_KEY`, and
  `STRIPE_LIVE_PRICE_MINDFUL`, `STRIPE_LIVE_PRICE_HOLISTIC`,
  `STRIPE_LIVE_PRICE_LONGEVITY`.

Keep all Stripe keys server-side; never use a `REACT_APP_` prefix for secrets.
Prefer a restricted live key with read access to customers, subscriptions, and
prices, plus write access to Checkout Sessions and Billing Portal sessions.
Enable Stripe's customer portal so members can manage and cancel subscriptions.
Switching `mywellbnb.com` from GitHub Pages to Netlify requires a separate DNS
change; preserve the Resend email DNS records when changing website records.
The YouTube videos remain public and can be watched outside the membership
pages; the membership gate cannot make public YouTube content private.

## Project Structure

```
src/
  pages/
  components/
  App.tsx
  index.tsx
  ...
public/
package.json
README.md
tsconfig.json
```

## License

This project is licensed under the terms of the MIT license. See [LICENSE](./LICENSE) for details.

---

**Happy Coding!**