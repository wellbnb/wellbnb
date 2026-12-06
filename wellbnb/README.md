# React TypeScript Starter Project

A modern React and TypeScript starter template, ready for rapid development and deployment.

## Features

- ⚛️ Built with [React 19](https://react.dev/) and [TypeScript](https://www.typescriptlang.org/)
- 🎧 Includes [react-icons](https://react-icons.github.io/react-icons/) for popular SVG icons
- 📦 Uses [react-scripts](https://www.npmjs.com/package/react-scripts) for easy development and building
- 🚀 Deployable to GitHub Pages via `gh-pages`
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

From this directory, run `npm install` and then `npm run deploy`. This builds the app and publishes it to the `gh-pages` branch. GitHub Pages must be configured to serve that branch from `/ (root)`.

The site is published at `https://www.mywellbnb.com/`. The `public/CNAME` file preserves the custom domain on deployment.
Routes use URL fragments (for example, `/#/travel`) so they work on GitHub Pages.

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