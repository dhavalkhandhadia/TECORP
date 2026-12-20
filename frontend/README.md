# Thakkar Engineering Corporation

TEC’s React and Vite site for product enquiries and sourcing examples. Run commands in `frontend` with Node 22.12 or newer.

## Local development

```sh
npm ci
npm run dev -- --port 5173 --strictPort
```

Open [the home page](http://localhost:5173/), [sourcing examples](http://localhost:5173/#sourcing) or [the catalogue](http://localhost:5173/products). A local build writes to `dist`. Publishing to GitHub main triggers a production deployment and requires explicit approval.

## Verification

```sh
npm run lint
npm test
npm run build
npx playwright install webkit
npm run test:browser
```

The unit tests cover enquiry fields, flight geometry and media files. The browser tests use headless WebKit in desktop and small phone viewports. They use the latest build on port 4173 and start the local preview if needed. Rebuild after changing the application.

The browser tests simulate a broken image response, lost connectivity and a missing route bundle. They also check product motion, keyboard focus, cable entry and the contents of an enquiry. They never send email. On a physical device, check Safari on a cold connection, switching tabs mid-animation, touch scrolling around the cards and feedback on a phone that supports vibration.

## Content and interaction

- `src/config/contact.js` contains the business details. The no-script and startup fallback in `index.html` also include the email address.
- `src/config/products.js` supplies the catalogue and enquiry prompts. Confirm models, availability and prices directly with TEC.
- `src/config/enquiry.js` prepares a copyable request and an editable email draft. Only explicit selections go into an enquiry. The sample transmitter reading, order and paperwork stay separate.
- `src/config/sampleRecords.js` supplies the example tag, certificate, delivery note and sample order. Routes and delivery targets are illustrative.
- `src/components/ProductDetails.jsx` measures the opening card and the final dialog. It moves the image, surface and text independently and uses the current spring position if the buyer closes early.
- `src/components/MediaImage.jsx` retries an image once, then listens for reconnection. Keep the responsive sources and sizes for the home and industries artwork in sync with the preloads in `index.html`. The route loader in `src/lazySection.js` handles transient script and stylesheet errors.

## Sourcing globe imagery

The WebGL2 renderer in `src/components/routeGlobe.js` uses a small coverage map derived from [Natural Earth](https://www.naturalearthdata.com/about/terms-of-use/). The aircraft, camera and route geometry live in `src/components/flightGeometry.js`. The matching `flight-*.webp` views stay usable during startup, with Data Saver and if WebGL is unavailable. Keep those seven views aligned when changing geometry or materials.

The archived satellite artwork uses NASA’s [Blue Marble topography](https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/base-topography/), [Blue Marble clouds](https://science.nasa.gov/blogs/earth-matters/2011/10/06/crafting-the-blue-marble/) and [Black Marble night lights](https://science.nasa.gov/earth/earth-observatory/earth-at-night/maps/).
