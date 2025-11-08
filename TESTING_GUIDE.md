# 🧪 Frontend Testing Guide - DZ Food Delivery

This guide will help you test the frontend application locally.

## 📋 Prerequisites

- **Node.js** (v18 or higher recommended)
- **npm** or **yarn** package manager
- **Backend API** running (see backend setup instructions)

## 🚀 Quick Start

### Step 1: Install Dependencies

Navigate to the frontend directory and install all required packages:

```bash
cd frontend
npm install
```

This will install:
- React 18.2.0
- React Router DOM 6.23.0
- Framer Motion 11.2.6
- Axios 1.7.2
- Tailwind CSS 3.4.4
- Vite 5.3.1

### Step 2: Configure Environment Variables

Create a `.env` file in the `frontend` directory:

```bash
# Windows (PowerShell)
copy .env.example .env

# Linux/Mac
cp .env.example .env
```

Edit `.env` and set your backend API URL:
```env
VITE_API_URL=http://localhost:8000
```

**Note:** Make sure your backend is running on port 8000 (or update the URL accordingly).

### Step 3: Start the Development Server

```bash
npm run dev
```

The frontend will start on **http://localhost:5173** (or the next available port).

You should see:
```
  VITE v5.3.1  ready in XXX ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```

### Step 4: Open in Browser

Open your browser and navigate to:
```
http://localhost:5173
```

## 🧪 Testing Checklist

### ✅ Basic Functionality

#### 1. **Home Page** (`/`)
- [ ] Page loads without errors
- [ ] Hero section with animated slides displays
- [ ] Featured restaurants section appears
- [ ] Statistics cards animate on scroll
- [ ] Features section displays correctly
- [ ] Testimonials section shows reviews
- [ ] CTA buttons work (Explore Restaurants, Join Now)

#### 2. **Navigation**
- [ ] Navigation bar appears at top
- [ ] Logo links to home page
- [ ] Search bar expands on focus (Ctrl+K shortcut works)
- [ ] Cart icon shows item count
- [ ] Notification bell works
- [ ] Mobile menu toggles correctly
- [ ] User avatar/profile appears when logged in

#### 3. **Restaurants Page** (`/restaurants`)
- [ ] Restaurant cards display
- [ ] Search functionality works
- [ ] Filters (cuisine, rating, price) work
- [ ] Sorting options work
- [ ] Favorite toggle works (requires login)
- [ ] Clicking restaurant card navigates to detail page
- [ ] Loading states show during API calls
- [ ] Empty states display when no results

#### 4. **Restaurant Detail Page** (`/restaurant/:id`)
- [ ] Restaurant information displays
- [ ] Menu items show with images
- [ ] Category filters work
- [ ] Add to cart functionality works
- [ ] Quantity selector works
- [ ] Reviews section displays
- [ ] Write review button appears (when logged in)
- [ ] Review form modal opens and submits
- [ ] Images lazy load correctly

#### 5. **Cart Page** (`/cart`)
- [ ] Cart items display grouped by restaurant
- [ ] Quantity controls work (+/-)
- [ ] Remove item button works
- [ ] Subtotal, tax, and total calculate correctly
- [ ] Free delivery message shows for orders > 1000 DZD
- [ ] Recommendations section appears
- [ ] Continue Shopping button works
- [ ] Proceed to Checkout button works (requires login)
- [ ] Empty cart state displays correctly

#### 6. **Checkout Page** (`/checkout`)
- [ ] Multi-step form displays
- [ ] Step 1: Order review shows all items
- [ ] Step 2: Delivery info form validates
- [ ] Step 3: Payment method selection works
- [ ] Progress indicator updates
- [ ] Order summary sidebar shows correct totals
- [ ] Form validation works (required fields)
- [ ] Place order button submits successfully
- [ ] Success modal appears after order
- [ ] Redirects to dashboard after order

#### 7. **Dashboard** (`/dashboard`)
- [ ] Requires authentication (redirects if not logged in)
- [ ] Statistics cards display with animations
- [ ] Order list loads
- [ ] Filter tabs work (All, Pending, Preparing, etc.)
- [ ] Order cards are clickable
- [ ] Order details sidebar shows information
- [ ] Status update buttons work (for restaurant/admin)
- [ ] Auto-refresh toggle works
- [ ] Empty states display correctly

#### 8. **Authentication**

##### Login (`/login`)
- [ ] Form displays correctly
- [ ] Email validation works
- [ ] Password visibility toggle works
- [ ] Password strength indicator shows
- [ ] Remember me checkbox works
- [ ] Social login buttons display (mock)
- [ ] Error messages show on failed login
- [ ] Success redirects to appropriate page
- [ ] Confetti animation on success

##### Register (`/register`)
- [ ] Form displays correctly
- [ ] Name validation works
- [ ] Email validation works
- [ ] Password strength indicator works
- [ ] Confirm password validation works
- [ ] Role selection (Customer/Restaurant) works
- [ ] Real-time validation messages show
- [ ] Terms checkbox required
- [ ] Submit button disabled until form valid
- [ ] Success redirects correctly
- [ ] Confetti animation on success

### ✅ Advanced Features

#### 9. **Animations & Interactions**
- [ ] Page transitions work smoothly
- [ ] Hover effects on cards/buttons
- [ ] Loading spinners appear during API calls
- [ ] Skeleton loaders show while loading
- [ ] Toast notifications appear and dismiss
- [ ] Modal animations work
- [ ] Scroll animations trigger on scroll
- [ ] Confetti appears on success actions

#### 10. **Performance**
- [ ] Pages lazy load correctly
- [ ] Images load progressively
- [ ] No console errors
- [ ] Fast page transitions
- [ ] Smooth scrolling
- [ ] No memory leaks (check with DevTools)

#### 11. **Responsive Design**
- [ ] Mobile view (< 640px) works
- [ ] Tablet view (640px - 1024px) works
- [ ] Desktop view (> 1024px) works
- [ ] Navigation adapts to screen size
- [ ] Cards stack correctly on mobile
- [ ] Forms are usable on mobile
- [ ] Touch interactions work

#### 12. **Error Handling**
- [ ] Network errors show user-friendly messages
- [ ] 404 errors handled gracefully
- [ ] API errors display toast notifications
- [ ] Form validation errors show inline
- [ ] Empty states display helpful messages

#### 13. **Accessibility**
- [ ] Keyboard navigation works
- [ ] Focus indicators visible
- [ ] Screen reader friendly (test with NVDA/JAWS)
- [ ] ARIA labels present
- [ ] Color contrast sufficient
- [ ] Alt text on images

## 🔧 Testing Tools

### Browser DevTools

1. **Open DevTools**: Press `F12` or `Ctrl+Shift+I` (Windows/Linux) / `Cmd+Option+I` (Mac)

2. **Console Tab**: Check for errors
   - Red errors = problems to fix
   - Yellow warnings = non-critical issues

3. **Network Tab**: Monitor API calls
   - Check if requests succeed
   - Verify request/response data
   - Check loading times

4. **Application Tab**: Check localStorage
   - `token` should be stored after login
   - `cart` should store cart items
   - `user` should store user data

5. **Performance Tab**: Check for performance issues
   - Record performance profile
   - Check for slow renders
   - Identify memory leaks

### React DevTools

Install React DevTools browser extension:
- [Chrome](https://chrome.google.com/webstore/detail/react-developer-tools/fmkadmapgofadopljbjfkapdkoienihi)
- [Firefox](https://addons.mozilla.org/en-US/firefox/addon/react-devtools/)

Use it to:
- Inspect component hierarchy
- Check component props and state
- Debug React issues

## 🐛 Common Issues & Solutions

### Issue: "Cannot connect to backend API"

**Solution:**
1. Make sure backend is running on port 8000
2. Check `.env` file has correct `VITE_API_URL`
3. Check CORS settings in backend
4. Verify backend is accessible: `curl http://localhost:8000/health`

### Issue: "Blank page or white screen"

**Solution:**
1. Check browser console for errors
2. Verify all dependencies installed: `npm install`
3. Clear browser cache
4. Check if port 5173 is available
5. Try different port: `npm run dev -- --port 3000`

### Issue: "Styles not loading"

**Solution:**
1. Verify Tailwind CSS is configured
2. Check `tailwind.config.js` content paths
3. Restart dev server
4. Clear browser cache

### Issue: "Animations not working"

**Solution:**
1. Check Framer Motion is installed
2. Verify browser supports animations
3. Check console for errors
4. Try disabling browser extensions

### Issue: "Login/Register not working"

**Solution:**
1. Check backend is running
2. Verify API endpoint is correct
3. Check network tab for failed requests
4. Verify JWT token is being stored
5. Check backend authentication routes

## 📊 Performance Testing

### Lighthouse Audit

1. Open Chrome DevTools
2. Go to "Lighthouse" tab
3. Select categories: Performance, Accessibility, Best Practices, SEO
4. Click "Generate report"
5. Aim for scores > 90

### Load Testing

Test with multiple tabs/windows:
- Open 5-10 tabs of the app
- Navigate between pages
- Check for memory leaks
- Monitor performance

## 🎯 Test Scenarios

### Scenario 1: Complete Order Flow

1. Browse restaurants
2. Add items to cart
3. View cart
4. Proceed to checkout
5. Fill delivery information
6. Select payment method
7. Place order
8. View order in dashboard

### Scenario 2: User Registration & First Order

1. Register new account
2. Browse restaurants
3. Add favorite restaurant
4. Add items to cart
5. Complete checkout
6. View order status
7. Leave review

### Scenario 3: Restaurant Owner Flow

1. Register as restaurant owner
2. Login
3. View dashboard
4. See orders
5. Update order status
6. View order details

## 📝 Testing Checklist Summary

- [ ] All pages load without errors
- [ ] Navigation works correctly
- [ ] Authentication works (login/register)
- [ ] Cart functionality works
- [ ] Checkout process completes
- [ ] Dashboard displays orders
- [ ] Search and filters work
- [ ] Animations are smooth
- [ ] Responsive design works
- [ ] Error handling is graceful
- [ ] Performance is acceptable
- [ ] No console errors
- [ ] Accessibility features work

## 🚀 Production Build Test

Before deploying, test the production build:

```bash
# Build for production
npm run build

# Preview production build
npm run preview
```

This will:
- Optimize all assets
- Minify code
- Test production bundle
- Verify all routes work

## 📞 Need Help?

If you encounter issues:
1. Check browser console for errors
2. Check network tab for failed requests
3. Verify backend is running
4. Check environment variables
5. Review this guide's troubleshooting section

## 🎉 Success Criteria

Your frontend is ready when:
- ✅ All pages load correctly
- ✅ No console errors
- ✅ All features work as expected
- ✅ Responsive design works
- ✅ Performance is good (Lighthouse > 90)
- ✅ Production build succeeds

Happy Testing! 🚀

