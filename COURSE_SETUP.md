# Course Management System - Setup Instructions

## Prerequisites
- Node.js and npm installed
- MySQL database server (XAMPP)
- Git (optional)

## Backend Setup

### 1. Install Dependencies
```bash
cd server
npm install
```

The following new packages were added for course management:
- `stripe` - Payment processing with Stripe
- `multer` - File upload handling for course media

### 2. Environment Configuration
Update your `.env` file in the `server` directory with the following:

```env
# Existing configuration
DB_NAME=muka_mcq_app
DB_USER=root
DB_PASSWORD=
DB_HOST=localhost
PORT=5000
JWT_SECRET=your_jwt_secret_key

# New Stripe Configuration
STRIPE_SECRET_KEY=sk_test_51*****  # Your Stripe secret key (test mode)
STRIPE_PUBLISHABLE_KEY=pk_test_51*****  # Your Stripe publishable key
STRIPE_WEBHOOK_SECRET=whsec_*****  # Optional: For webhook verification
```

**To get Stripe keys:**
1. Sign up for a free Stripe account at https://stripe.com
2. Go to Dashboard → Developers → API keys
3. Copy the "Test mode" keys (Publishable key and Secret key)

### 3. Database Migration
Run the SQL migration to create course tables:

```bash
# Option 1: Run the SQL file directly in MySQL
mysql -u root muka_mcq_app < migrations/create_courses_tables.sql

# Option 2: Run via phpMyAdmin
# - Open phpMyAdmin
# - Select 'muka_mcq_app' database
# - Go to 'Import' tab
# - Upload migrations/create_courses_tables.sql
```

### 4. Seed Demo Courses
Populate the database with demo courses:

```bash
node seed-courses.js
```

This will create:
- 6 demo courses (3 free, 3 paid)
- Courses across different categories: Web Development, Programming, Data Science, Mobile Development, Design, Security
- An admin user (if one doesn't exist)

### 5. Start Backend Server
```bash
npm start
# or for development with auto-reload
npm run dev
```

Server will run on `http://localhost:5000`

## Frontend Setup

### 1. Install Dependencies
```bash
cd .. # Back to root directory
npm install
```

New packages added for course management:
- `@stripe/stripe-js` - Stripe.js for payment forms
- `@stripe/react-stripe-js` - React components for Stripe

### 2. Environment Configuration
Create or update `.env` file in the root directory:

```env
# Stripe Public Key (Test Mode)
REACT_APP_STRIPE_PUBLISHABLE_KEY=pk_test_51*****

# API URL (optional, defaults to localhost:5000)
REACT_APP_API_URL=http://localhost:5000
```

### 3. Start Frontend Development Server
```bash
npm run dev
```

Application will run on `http://localhost:5173`

## Access URLs

### Admin Panel
- URL: `http://localhost:5173/admin-login`
- Default credentials:
  - Email: `admin@example.com`
  - Password: `admin123`

### Course Management (Admin)
- View Courses: `http://localhost:5173/admin/courses`
- Add Course: `http://localhost:5173/admin/courses/new`
- Edit Course: `http://localhost:5173/admin/courses/edit/:id`
- View Enrollments: `http://localhost:5173/admin/courses/:id/enrollments`

### User Interface
- Browse Courses: `http://localhost:5173/user/courses/browse`
- View Course Details: `http://localhost:5173/user/courses/:id`
- My Courses: `http://localhost:5173/user/courses/my-courses`
- Course Viewer: `http://localhost:5173/user/courses/:id/learn`

## Testing the Payment Flow

### Test Card Numbers (Stripe Test Mode)
- **Success**: `4242 4242 4242 4242`
- **Requires authentication**: `4000 0025 0000 3155`
- **Declined**: `4000 0000 0000 9995`

For all test cards:
- Use any future expiry date (e.g., 12/25)
- Use any 3-digit CVC (e.g., 123)
- Use any name and ZIP code

### Testing Flow
1. **Register/Login** as a regular user
2. **Browse courses** at `/user/courses/browse`
3. **View course details** by clicking on a course
4. **For free courses**: Click "Enroll for Free"
5. **For paid courses**: 
   - Click "Enroll Now" → redirects to checkout
   - Enter test card: `4242 4242 4242 4242`
   - Complete payment
   - Verify enrollment and access

## File Upload Configuration

Course images and videos are stored in:
```
public/uploads/courses/
```

This directory is created automatically when you upload files. Make sure the server has write permissions to the `public` directory.

### Supported File Types
- **Images**: JPEG, JPG, PNG, GIF, WebP
- **Videos**: MP4, AVI, MOV, WMV, FLV, MKV
- **Max file size**: 100MB

## API Endpoints

### Public Endpoints
- `GET /api/courses` - Get all active courses (with filters)
- `GET /api/courses/:id` - Get single course details

### Protected Endpoints (Require Authentication)
- `POST /api/courses/:id/enroll` - Enroll in free course
- `POST /api/courses/:id/purchase` - Purchase paid course
- `POST /api/courses/payment/verify` - Verify payment
- `GET /api/courses/my/courses` - Get user's enrolled courses
- `GET /api/courses/:id/content` - Access course content
- `PUT /api/courses/:id/progress` - Update course progress

### Admin Endpoints (Require Admin Role)
- `POST /api/courses` - Create new course
- `PUT /api/courses/:id` - Update course
- `DELETE /api/courses/:id` - Delete course
- `GET /api/courses/:id/enrollments` - View enrolled users

## Troubleshooting

### Database Connection Errors
- Ensure MySQL server is running (XAMPP)
- Verify database credentials in `.env`
- Check if database `muka_mcq_app` exists

### Stripe Payment Errors
- Verify Stripe keys are correct (test mode keys start with `sk_test_` and `pk_test_`)
- Ensure keys are properly set in environment files
- Check browser console for detailed error messages

### File Upload Issues
- Verify `public/uploads/courses/` directory exists
- Check write permissions on the directory
- Ensure file size is under 100MB

### Port Already in Use
- Backend: Change `PORT` in `.env`
- Frontend: Vite usually auto-selects next available port

## Features Implemented

✅ **Admin Panel**
- Complete CRUD operations for courses
- Enrollment tracking and analytics
- Filter and search functionality
- CSV export of enrollments

✅ **User Interface**
- Course browsing with filters
- Animated course cards
- Course detail pages
- Enrollment functionality

✅ **Payment System**
- Stripe integration (test mode)
- Payment processing for paid courses
- Free course enrollment
- Payment success confirmation

✅ **Access Control**
- Protected routes for enrolled users
- Admin-only course management
- Enrollment verification
- Progress tracking

✅ **Responsive Design**
- Mobile-friendly layouts
- Tablet optimization
- Desktop experience

## Next Steps

1. **Production Deployment**:
   - Switch Stripe to live mode
   - Configure production database
   - Set up file storage (AWS S3 or similar)
   - Configure environment variables

2. **Enhanced Features** (Optional):
   - Course reviews and ratings
   - Discussion forums
   - Certificates upon completion
   - Course search with Elasticsearch
   - Video streaming integration

3. **Testing**:
   - Test all CRUD operations
   - Verify payment flows
   - Check access control
   - Test on different devices

## Support

For issues or questions:
- Check console logs (browser and server)
- Review API responses in Network tab
- Verify environment configuration
- Check database for data integrity

Happy course managing! 🎓
