# Webfarm's Wear mobile app (Android and iOS)

This folder is the phone app version of the storefront in `client/`. It is
one codebase that runs on both Android and iPhone, built with
[Expo](https://expo.dev) (React Native). It talks to the same API as the web
store, so products, carts, orders and accounts are shared between the web
store and the app.

## What's in the app

| Screen | What it does |
|--------|--------------|
| Home | Hero banner from the admin panel, categories, latest collection, best sellers |
| Shop | Search, category and type filters, sort by price |
| Product | Photo gallery, sizes, add to cart, details, reviews, questions and answers, frequently bought together, related products |
| Wishlist | Saved products |
| Cart | Change quantities, coupon codes, price breakdown with tax and shipping |
| Checkout | Five steps: details, address, delivery speed, payment, review. Cash on delivery, Stripe, and Razorpay if its key is set. Loyalty points can be used |
| Orders | Order list with a progress tracker, order details, PDF invoice, return requests |
| Account | Profile, points, referral code, change password, contact form, policy pages |

## How the code is organised

```
mobile/
├── app.json              App name, icon, Android package and iOS bundle id
├── eas.json              Settings for Expo's cloud builds (optional, for iOS later)
├── assets/               App icon and splash image
└── src/
    ├── app/              One file per screen (Expo Router: the file path is the screen's address)
    │   ├── _layout.js    The root: wraps every screen in ShopProvider and sets up the screen stack
    │   ├── (tabs)/       The five bottom tabs: index (Home), shop, wishlist, cart, account
    │   ├── product/[id].js   Product page ([id] means "any product id")
    │   ├── checkout.js, pay.js, order-success/[id].js
    │   ├── orders/       Order list and order details
    │   └── login.js, register.js, forgot-password.js, profile.js, contact.js
    ├── context/ShopContext.js   Shared app state: user, products, cart, wishlist (same idea as the web store)
    ├── components/       Reusable pieces: buttons, inputs, product cards, order tracker
    └── lib/
        ├── config.js     API address, web store address, Razorpay key
        ├── api.js        The axios client and the login token handling
        ├── services.js   Every API call the app makes
        ├── checkout.js   Delivery options, totals preview, money formatting
        └── theme.js      Colours (same as the web store)
```

## Settings

The app reads these at build time. If they are not set, it uses your live
Vercel deployments.

| Variable | Default | What it is |
|----------|---------|------------|
| `EXPO_PUBLIC_API_URL` | `https://mern-ecommerce-backend-mocha.vercel.app` | The API |
| `EXPO_PUBLIC_WEB_STORE_URL` | `https://mern-ecommerce-frontend-blush.vercel.app` | The web store, used as Stripe's return address |
| `EXPO_PUBLIC_RAZORPAY_KEY` | empty | Razorpay's public key id (`rzp_...`). Empty hides the Razorpay option |

For the GitHub build, add them under the repository's **Settings → Secrets
and variables → Actions → Variables**.

## Getting the APK (no computer needed)

The workflow `.github/workflows/mobile-app.yml` builds the APK on GitHub
every time something in `mobile/` changes.

1. Open the repository's **Actions** tab and pick the latest **Mobile app** run.
2. Under **Artifacts**, download `webfarms-wear-android-apk`. It is a zip with the APK inside.
3. Open the APK on your Android phone. Android asks once to allow installing apps from your browser or file manager.

You can also start a build by hand: **Actions → Mobile app → Run workflow**.
Tick **Publish the APK as a GitHub release** to also put it on the repo's
Releases page. The newest released APK is always at
`https://github.com/sulthanularief148/mern-ecommerce/releases/latest/download/webfarms-wear.apk`,
which downloads straight to a phone with no sign-in. The repo is public, so
anyone with that link can download it.

The APK is signed with React Native's standard development key, so each new
build installs over the last one. Before publishing on the Play Store, make
your own signing key and add it as the secrets listed in the workflow.

## iPhone

The same code runs on iPhone. The workflow checks that the iOS app builds,
but installing it on an iPhone needs an Apple Developer account (99 USD a
year). With one, run `npx eas-cli build --platform ios` from this folder to
get a TestFlight build.

## Running it on a computer

You need Node 22 and, for Android, Android Studio.

```bash
cd mobile
npm install
npx expo run:android     # builds and opens it on a connected phone or emulator
npx expo run:ios         # macOS only
```

## How payments work in the app

- **Cash on delivery:** placed straight from checkout.
- **Stripe:** the app opens Stripe's checkout page inside the app. The API
  builds Stripe's return address from the request's `Origin` header, so the
  app sends the web store's address there. When Stripe tries to return to
  `<web store>/verify`, the app catches it and asks the API to confirm the payment.
- **Razorpay:** the app shows Razorpay Checkout in a small built-in web page,
  then sends the result to `/api/orders/verify/razorpay`.
