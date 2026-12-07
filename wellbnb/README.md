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
backend accepts only Stripe test-mode secret or restricted keys; it cannot check live
subscriptions or charge live customers. Test-mode subscriptions are separate
from live subscriptions. Each member must sign in with a verified email that
matches their Stripe customer email. Only active subscriptions containing a
configured plan's price ID grant access. Run `node --test wellbnb/tests/membership.test.js`
from the repository root for the membership checks.
Members can sign in with an email link or an existing password and can set or
reset their password. Email delivery requires a configured Supabase email provider.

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