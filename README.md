# Styla – Fashion E-Commerce Frontend

Styla is a fashion e-commerce frontend built with Next.js and React. The project includes a storefront, product discovery pages, shopping features, customer account pages, and supporting information pages.

> **Project status:** This README is based on the project structure visible in the shared screenshots and the stated authentication requirements. It does not assume that every listed workflow or backend integration is already implemented.

## Features and Pages

### Storefront and shopping
- Home page and product discovery
- Product listing and product details
- Cart and wishlist
- Recently viewed products
- Product comparison
- Offers, deals, and gift cards
- Order confirmation, order history, and order tracking
- Payment result page

### Customer account and authentication
Existing routes visible in the project:
- Sign up – `/signup`
- Login – `/login`
- Forgot password – `/forgot-password`
- Reset password – `/reset-password`
- Customer profile – `/profile`

Additional authentication requirements for integration:
- Email OTP verification
- Google authentication
- Passwordless email OTP login
- Change password
- Address management
- JWT access and refresh token handling
- Logout and session management

Treat these as integration requirements until their implementation and backend APIs are confirmed.

### Information and support pages
- About, Careers, Contact, FAQ, and Help Center
- Privacy Policy and Terms
- Shipping, Returns, and Cancellation Policy
- Size Guide

## Tech Stack

Based on the project setup and structure:
- **Framework:** Next.js (App Router)
- **UI library:** React
- **Styling:** Tailwind CSS
- **Language:** JavaScript / JSX
- **Package manager:** npm

Check `package.json` for exact dependency versions and scripts.

## Project Structure

High-level structure visible in the shared screenshots:

```text
styla-next/
├── app/
│   ├── about/
│   ├── cancellation-policy/
│   ├── careers/
│   ├── cart/
│   ├── compare/
│   ├── contact/
│   ├── faq/
│   ├── forgot-password/
│   ├── gift-cards/
│   ├── help-center/
│   ├── login/
│   ├── offers/
│   ├── order-confirmation/
│   ├── orders/
│   ├── payment-result/
│   ├── privacy/
│   ├── product/
│   ├── products/
│   ├── profile/
│   ├── recently-viewed/
│   ├── reset-password/
│   ├── returns/
│   ├── shipping/
│   ├── signup/
│   ├── size-guide/
│   ├── terms/
│   ├── track-order/
│   ├── wishlist/
│   ├── error.js
│   ├── globals.css
│   ├── layout.js
│   ├── loading.js
│   ├── not-found.js
│   └── page.js
├── components/
│   ├── AboutPage.js
│   ├── AuthLayout.js
│   ├── BestOfFashion.js
│   ├── CancellationPolicyPage.js
│   ├── CareersPage.js
│   ├── CartPage.js
│   ├── CategoryShowcase.js
│   ├── ContactPage.js
│   ├── DealsOfTheDay.js
│   ├── ExtraToolsPages.js
│   ├── FAQPage.js
│   ├── Footer.js
│   ├── GiftCardsPage.js
│   ├── HelpCenterPage.js
│   ├── HeroSection.js
│   ├── Navbar.js
│   ├── NewArrivals.js
│   ├── OffersPage.js
│   ├── OrdersPage.js
│   ├── PrivacyPolicyPage.js
│   ├── ProductDetails.js
│   ├── ProductListing.js
│   ├── ProductReviews.js
│   ├── ProfilePage.js
│   ├── RecentlyViewedPage.js
│   ├── ReturnRefundPage.js
│   ├── ShippingPolicyPage.js
│   ├── SizeGuidePage.js
│   ├── StaticPageNavbar.js
│   ├── Store.js
│   ├── TermsPage.js
│   ├── TopBrands.js
│   ├── TrackOrderPage.js
│   ├── TrendingNow.js
│   └── WishlistPage.js
├── lib/
│   ├── data.js
│   └── siteConfig.js
└── package.json
```

Some filenames were shortened in the screenshots. This is a high-level view, not a guaranteed complete inventory of every file.

## Getting Started

### 1. Clone the repository

```bash
git clone <your-repository-url>
cd styla-next
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env.local` file in the project root if required by your application or backend integration. Environment files are ignored by Git; only a placeholder-only `.env.example` is allowed to be tracked.

Example placeholders only (use the exact variable names expected by your code):

```env
NEXT_PUBLIC_API_BASE_URL=
NEXT_PUBLIC_GOOGLE_CLIENT_ID=
```

Do not commit real secrets, passwords, private keys, or tokens. Never expose secret values through `NEXT_PUBLIC_` variables.

### 4. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 5. Create a production build

```bash
npm run build
npm run start
```

Use the scripts defined in `package.json` if they differ from these defaults.

## Authentication Workflow – Integration Scope

The intended customer journey is:

```text
Sign Up
  → Email OTP Verification
  → Login / Google Authentication / Email OTP Login
  → Authenticated Customer Session
  → Profile and Address Management
  → Product Browsing
  → Cart and Wishlist
  → Checkout
  → Order Placement
```

Planned capabilities:
- Customer registration with first name, optional last name and phone, email, password, and confirm password.
- Email OTP verification after registration.
- Email/password login.
- Google sign-in with backend credential verification.
- Passwordless email OTP login.
- Forgot-password OTP and password reset.
- Authenticated change-password flow.
- Customer profile and address management.
- JWT access and refresh token lifecycle.
- Logout and refresh-token invalidation where supported by the backend.
- Backend-enforced account status and authorization checks.

### Backend coordination checklist

Confirm these details with the backend team before integration:
- API base URL and endpoint list.
- HTTP methods, request payloads, and response examples.
- Authentication mechanism and token response format.
- Access-token expiry and refresh-token behavior.
- Google sign-in method and expected credential payload.
- OTP send, verify, expiry, and resend rules.
- Error response format and validation messages.
- Profile and address API contracts.
- Logout and token invalidation behavior.

Use the actual endpoint names from backend documentation; proposed names should not be treated as live routes.

## Deployment

The project has previously been hosted on Vercel. To update the existing deployment:

1. Push the latest changes to the Git branch connected to the existing Vercel project.
2. Open the existing project in the Vercel dashboard.
3. Check the latest deployment and build logs.
4. If automatic deployment did not start, use **Redeploy** from the relevant deployment.

Check the existing project's framework preset, root directory, build command, and environment variables rather than creating a duplicate project.

## Development Notes

- Keep reusable UI and shared page components in `components/`.
- Keep route entry points in `app/`, following Next.js App Router conventions.
- Keep shared data and site configuration in `lib/`.
- Preserve the existing design system and responsive behavior when extending pages.
- Validate authentication on the backend. A frontend-only flag or local storage value is not secure proof of identity.
- Never expose secret environment variables through `NEXT_PUBLIC_` variables.

## Contributing

1. Create a feature branch.
2. Make focused changes and preserve existing page behavior.
3. Run the available lint, test, and build scripts from `package.json`.
4. Open a pull request with a clear summary and screenshots for UI changes.

## License

Add the project's license and ownership details here before public distribution.
