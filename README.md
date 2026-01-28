# 🚗 NeighborDrive - Peer-to-Peer Car Rental Platform

A full-stack web application enabling car owners to list and rent their vehicles to nearby renters with secure payments, AI-powered damage detection, and optimized image storage.

![Next.js](https://img.shields.io/badge/Next.js-13+-black?style=flat-square&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-blue?style=flat-square&logo=typescript)
![Prisma](https://img.shields.io/badge/Prisma-ORM-2D3748?style=flat-square&logo=prisma)
![AWS](https://img.shields.io/badge/AWS-S3%2FCloudFront-FF9900?style=flat-square&logo=amazon-aws)
![Stripe](https://img.shields.io/badge/Stripe-Payments-626CD9?style=flat-square&logo=stripe)

---

## 🎯 Project Overview

NeighborDrive is a modern car-sharing platform that connects car owners with renters in their community. The platform handles the complete rental lifecycle: listing management, availability checking, secure payments, and automated damage dispute resolution using AI.

**Live Features:**
- 🔐 Multi-provider authentication (GitHub, Google, Email/Password)
- 📅 Real-time availability checking and booking
- 💳 Stripe payment processing with webhook integration
- 📸 S3 image uploads with CloudFront CDN caching
- 🤖 AI-powered damage detection using Google Gemini
- 👥 Role-based access control (Owner/Renter)
- 📊 Damage report management with approval workflows

---

## 🏗️ Tech Stack

### Frontend
- **Next.js 13+** - React framework with app router
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first styling
- **Radix UI** - Accessible component library
- **Lucide React** - Icon system

### Backend & Database
- **Next.js API Routes** - Serverless functions
- **Prisma ORM** - Database abstraction layer
- **PostgreSQL** - Relational database (Neon)
- **NextAuth.js** - Authentication & authorization

### Third-party Integrations
- **Stripe** - Payment processing
- **AWS S3** - Image storage
- **AWS CloudFront** - CDN for image caching
- **Google Gemini AI** - Damage photo analysis
- **Resend** - Email notifications

---

## ✨ Key Features

### 1. **User Authentication**
- Multi-provider sign-in (GitHub, Google, Credentials)
- JWT-based sessions with secure tokens
- Protected routes and role-based access
- User profile completion workflow

### 2. **Car Listings Management**
- Owners can create car listings with multiple photos
- Real-time availability calendar
- Detailed car specifications (make, model, year, features, etc.)
- Price per day configuration

### 3. **Booking System**
- Real-time availability checking
- Date range selection with automatic price calculation
- Prevent double-booking with database constraints
- Booking confirmation and status tracking

### 4. **Payment Processing**
- Stripe checkout integration
- Secure payment intent handling
- Webhook-based payment confirmation
- Automatic rental status updates on payment success
- Payment history tracking

### 5. **Image Management (S3 + CloudFront)**
- Direct file uploads to AWS S3
- CloudFront CDN caching for fast delivery
- Automatic image expiration (90 days)
- Folder-based organization (car-listings, damage-reports, user-profiles)
- Fallback to direct S3 URLs if CloudFront unavailable

### 6. **Damage Reports & AI Analysis**
- Renters can submit damage reports during rental
- Multiple photo uploads (before/after comparison)
- Google Gemini AI analyzes photos for damage detection
- Confidence scoring for identified damage
- Owner approval/rejection with notes and charges
- Renter visibility into owner's decision

### 7. **Rental Management**
- Active rental tracking
- Damage report submission during active rentals
- Rental history and completion tracking
- Payment records linked to rentals

---

## 🗂️ Project Structure

```
neighbordrive/
├── app/
│   ├── api/
│   │   ├── add-car/                    # Create car listings
│   │   ├── auth/                       # NextAuth endpoints
│   │   ├── cars/                       # List all cars
│   │   ├── damage-reports/             # Damage report CRUD
│   │   ├── payments/                   # Stripe checkout
│   │   ├── rentals/                    # Rental management
│   │   ├── upload/                     # S3 image uploads
│   │   ├── user-cars/                  # Owner's car listings
│   │   ├── verify/                     # Email verification
│   │   └── webhooks/stripe/            # Payment confirmations
│   ├── (routes)/
│   │   ├── login/                      # Authentication
│   │   ├── signup/                     # User registration
│   │   ├── profile/                    # User profile pages
│   │   ├── cars/                       # Car browsing
│   │   ├── my-cars/                    # Owner's listings
│   │   ├── my-rentals/                 # Renter's bookings
│   │   ├── owner/damage-reports/       # Owner reports list
│   │   ├── renter/damage-reports/      # Renter reports list
│   │   ├── damage-reports/[id]/        # Report detail views
│   │   └── rentals/[id]/               # Rental detail pages
│   ├── globals.css                     # Global styles
│   ├── layout.tsx                      # Root layout
│   └── page.tsx                        # Homepage
├── components/
│   ├── booking-form.tsx                # Rental booking UI
│   ├── photo-uploader.tsx              # Image upload component
│   ├── login-form.tsx                  # Auth form
│   ├── signup-form.tsx                 # Registration form
│   ├── user-nav.tsx                    # Navigation menu
│   └── ui/                             # Reusable components
├── lib/
│   ├── auth.ts                         # NextAuth configuration
│   ├── s3.ts                           # AWS S3 client setup
│   ├── s3-upload.ts                    # S3 upload helper
│   ├── gemini-damage-analyzer.ts       # AI damage detection
│   ├── mail.ts                         # Email service
│   ├── prisma.ts                       # Prisma client
│   └── utils.ts                        # Utility functions
├── prisma/
│   ├── schema.prisma                   # Database schema
│   └── migrations/                     # Database migrations
├── scripts/
│   └── migrate-images-to-s3.ts         # Base64→S3 migration script
├── public/                             # Static assets
└── .env                                # Environment variables
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ and npm
- PostgreSQL database (or Neon for cloud)
- AWS account with S3 bucket
- Stripe account (test or production keys)
- GitHub & Google OAuth credentials
- Google Gemini API key

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/yourusername/neighbordrive.git
cd neighbordrive
```

2. **Install dependencies**
```bash
npm install
```

3. **Set up environment variables**
```bash
cp .env.example .env.local
```

Edit `.env.local` with:
```env
# Database
DATABASE_URL="postgresql://user:password@host/dbname"

# NextAuth
NEXTAUTH_SECRET="your-secret-key"
NEXTAUTH_URL="http://localhost:3000"

# OAuth Providers
GITHUB_ID="your-github-id"
GITHUB_SECRET="your-github-secret"
GOOGLE_ID="your-google-id"
GOOGLE_SECRET="your-google-secret"

# AWS S3
AWS_REGION="us-east-2"
AWS_ACCESS_KEY_ID="your-access-key"
AWS_SECRET_ACCESS_KEY="your-secret-key"
AWS_S3_BUCKET_NAME="neighbordrive-images"
CLOUDFRONT_DOMAIN="your-cloudfront-domain"

# Stripe
STRIPE_SECRET_KEY="sk_test_..."
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="pk_test_..."
STRIPE_WEBHOOK_SECRET="whsec_..."

# APIs
GEMINI_API_KEY="your-gemini-api-key"
RESEND_API_KEY="your-resend-api-key"
```

4. **Run database migrations**
```bash
npx prisma migrate deploy
npx prisma db seed  # Optional: seed with sample data
```

5. **Start development server**
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📊 Database Schema

### Core Tables
- **User** - User accounts with authentication
- **Account** - OAuth provider accounts
- **Session** - User sessions
- **CarListing** - Cars available for rent
- **CarListingImage** - Car photos (S3 URLs)
- **Rental** - Active/completed rentals
- **Payment** - Payment records from Stripe
- **DamageReport** - Damage claims
- **DamageReportImage** - Damage photos (S3 URLs)

### Key Relationships
```
User ─── CarListing ─── Rental ─── Payment
User ─── Rental ─── DamageReport
DamageReport ─── DamageReportImage
CarListing ─── CarListingImage
```

---

## 🔄 Key Workflows

### 1. Car Listing Workflow
```
Owner uploads photos → PhotoUploader component
→ Images sent to /api/upload
→ Uploaded to S3 with CloudFront CDN
→ S3 URLs stored in database
→ Images displayed via CloudFront CDN
```

### 2. Rental Workflow
```
Renter selects dates → /api/rentals/check-avail
→ Availability verified
→ /api/rentals creates rental record
→ Status: PENDING
→ Redirect to Stripe checkout
```

### 3. Payment Workflow
```
Stripe checkout → Customer pays
→ Stripe fires payment_intent.succeeded webhook
→ /api/webhooks/stripe receives event
→ Database updated: Payment status = COMPLETED
→ Rental status = ACTIVE
→ Confirmation email sent
```

### 4. Damage Report Workflow
```
Renter uploads before/after photos
→ Photos sent to /api/upload
→ Stored in S3/CloudFront
→ /api/damage-reports POST creates report
→ Calls Google Gemini AI for analysis
→ Stores damage findings + confidence scores
→ Owner reviews and approves/rejects with amount
→ Renter sees owner's decision
```

### 5. Image Migration Workflow
```
npm run scripts/migrate-images-to-s3.ts
→ Finds all base64 images in database
→ Converts base64 → buffer
→ Uploads to S3
→ Updates database URLs to S3/CloudFront
→ Skips already-migrated images
```

---

## 🔐 Security Considerations

✅ **Authentication**
- NextAuth.js handles session management
- JWT tokens with secure secrets
- Protected API routes check authentication

✅ **Authorization**
- Role-based access control (Owner/Renter)
- Users can only access their own data
- API endpoints verify user ownership

✅ **Payment Security**
- Stripe handles card data (PCI compliant)
- Server-side payment validation
- Webhook signature verification

✅ **Image Storage**
- S3 bucket is private
- CloudFront OAC restricts access
- Images expire after 90 days
- No direct S3 public access

✅ **Data Protection**
- PostgreSQL encryption at rest
- HTTPS in production
- Environment variables for secrets
- No sensitive data in logs

---

## 📈 Performance Optimizations

1. **Image Delivery**
   - S3 uploads instead of base64 → smaller database
   - CloudFront CDN → global caching
   - Automatic image expiration → storage cleanup

2. **Database**
   - Indexed queries for availability checking
   - Connection pooling with Prisma
   - Optimized relationships to avoid N+1 queries

3. **API Performance**
   - Serverless functions auto-scale
   - Webhook processing is asynchronous
   - No blocking operations in request handlers

4. **Frontend**
   - Next.js SSR for SEO
   - Code splitting and lazy loading
   - Image optimization with Next.js Image component

---

## 🧪 Testing

### Test Payments with Stripe
Use test card numbers in development/production:
```
4242 4242 4242 4242  → Successful charge
4000 0000 0000 0002  → Declined
4000 0025 0000 3155  → Requires authentication
```
- Expiry: Any future date (e.g., 12/25)
- CVC: Any 3 digits (e.g., 123)

### Test Image Upload
1. Login as user
2. Add car listing
3. Upload photos via PhotoUploader
4. Check S3 bucket for files
5. Verify images load via CloudFront URL

### Test AI Damage Analysis
1. Create active rental
2. Submit damage report with before/after photos
3. Wait for Gemini AI to analyze
4. View damage findings with confidence scores

---

## 🚀 Deployment

### Deploy to Vercel

1. **Push to GitHub**
```bash
git add .
git commit -m "Ready for production"
git push origin main
```

2. **Connect to Vercel**
   - Go to [vercel.com](https://vercel.com)
   - Import repository
   - Add all environment variables (see `.env.example`)

3. **Update OAuth Callbacks**
   - GitHub: Add `https://your-domain.vercel.app/api/auth/callback/github`
   - Google: Add `https://your-domain.vercel.app/api/auth/callback/google`

4. **Configure Stripe**
   - Use production API keys
   - Add webhook endpoint: `https://your-domain.vercel.app/api/webhooks/stripe`
   - Copy production signing secret

5. **Run Migrations**
```bash
vercel env pull .env.production.local
npx prisma migrate deploy
```

---

## 📋 Database Migration (Base64 → S3)

To migrate existing base64 images to S3:

```bash
# Make sure CloudFront is set up first
# Update .env with CLOUDFRONT_DOMAIN

# Run migration script
npx tsx scripts/migrate-images-to-s3.ts
```

This will:
- Convert all base64 images to S3 URLs
- Update database records
- Skip already-migrated images
- Log progress

---

## 🔮 Future Enhancements

- [ ] Real-time notifications with WebSockets
- [ ] Map integration (Google Maps) for location-based search
- [ ] Review system for owners and renters
- [ ] Insurance integration
- [ ] Mobile app (React Native)
- [ ] Advanced analytics dashboard
- [ ] Multi-language support
- [ ] Rental request system (instead of instant booking)
- [ ] Subscription plans (premium features)
- [ ] Integration with vehicle telematics (odometer, GPS)

---

## 🛠️ Development Commands

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Lint code
npm run lint

# Run Prisma Studio (database GUI)
npx prisma studio

# Create database migration
npx prisma migrate dev --name migration_name

# Run image migration script
npx tsx scripts/migrate-images-to-s3.ts
```

---

## 📞 Support & Contributions

For issues, feature requests, or contributions:
- Open an issue on GitHub
- Submit a pull request
- Contact the development team

---

## 📄 License

This project is licensed under the MIT License - see LICENSE file for details.

---

## 👨‍💻 Author

Built with ❤️ by Mrinal   
[GitHub](https://github.com/slayer1371) | [LinkedIn](https://linkedin.com/in/mrinal-sharma-nd)

---

**Status:** Production Ready ✅
