# 🧪 Testing Instructions

## Prerequisites

✅ Backend is running on port 8080  
✅ Frontend dev server must be running on port 3000

---

## 🚀 START FRONTEND

```bash
cd /Users/jeslinjp/Documents/my_projects/Nove.com/frontend
npm run dev
```

**Expected:** Server starts on `http://localhost:3000`

---

## ✅ TEST 1: Product Images Display

### Steps:
1. Open browser: `http://localhost:3000`
2. Navigate to "Products" or "Shop" page
3. **VERIFY:** Product images are visible
4. **VERIFY:** Product names display correctly
5. **VERIFY:** Prices display correctly
6. **VERIFY:** "Sold by: nove" displays below each product

### Expected Result:
- ✅ 6 products display with Unsplash images
- ✅ Product: "Elegant Black Summer Dress", "Classic Oxford Shirt", etc.
- ✅ Images load from `https://images.unsplash.com/...`

---

## ✅ TEST 2: Seller Dashboard Products

### Steps:
1. Login as seller (if you have seller credentials)
2. Navigate to Seller Dashboard → Products
3. **VERIFY:** Products list shows images in table
4. **VERIFY:** All product details display correctly

### Expected Result:
- ✅ Products table shows thumbnails
- ✅ Product names, SKU, prices visible
- ✅ Stock quantities correct

---

## ✅ TEST 3: Add to Cart (Authentication Required)

### Steps:
1. **First:** Register/Login as CUSTOMER
2. Navigate to Products page
3. Click "Add to Cart" on any product
4. **VERIFY:** Cart opens with product added
5. **VERIFY:** No 400/401 errors in console

### Expected Behavior:
- If NOT logged in → Should show login prompt
- If logged in as CUSTOMER → Cart should update
- If 400 error → Check backend logs for cart service issue

---

## ✅ TEST 4: Product Detail Page

### Steps:
1. Click on any product card
2. Navigate to product detail page
3. **VERIFY:** Product images gallery displays
4. **VERIFY:** Product name, price, description display
5. **VERIFY:** "Sold by: nove" seller info displays

---

## ✅ TEST 5: Complete Seller → Customer Flow

### SELLER SIDE:
1. Login as seller
2. Create a new product with image
3. **VERIFY:** Product appears in seller products list
4. Note the product ID/name

### CUSTOMER SIDE:
5. Open new incognito/private browser window
6. Navigate to `http://localhost:3000`
7. Go to Products page
8. **VERIFY:** The newly created product appears
9. **VERIFY:** Image displays correctly
10. **VERIFY:** All product details match what seller entered

---

## 🐛 Troubleshooting

### Images Still Not Showing?

**Check 1:** Browser DevTools Console
```
F12 → Console Tab
Look for errors like:
- "Failed to load resource: 404"
- "CORS error"
- "Network error"
```

**Check 2:** Network Tab
```
F12 → Network Tab → Filter by "img"
Verify:
- Image URLs are correct
- Status is 200 OK
- Images are loading from Unsplash
```

**Check 3:** Backend Logs
```bash
# Check if API is being called correctly
# Look for GET /api/products requests
```

### Add to Cart Returns 400?

**Possible Causes:**
1. **Not logged in** → Login first as CUSTOMER
2. **Wrong role** → User must have CUSTOMER role
3. **Backend cart not implemented** → Check CartController

**How to check:**
```bash
# Test with curl (without auth, should return 401)
curl -X POST "http://localhost:8080/api/customer/cart/items?productId=1&quantity=1"

# With authentication
curl -X POST "http://localhost:8080/api/customer/cart/items?productId=1&quantity=1" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Products Not Appearing?

**Check database:**
```bash
cd /Users/jeslinjp/Documents/my_projects/Nove.com/backend
sqlite3 nove_local.db "SELECT id, name, status FROM products WHERE status='ACTIVE';"
```

**Check API:**
```bash
curl "http://localhost:8080/api/products?page=0&size=10"
```

---

## 📝 Test Results Checklist

After testing, verify:

- [ ] Product images display on homepage
- [ ] Product images display on products page
- [ ] Product images display in seller dashboard
- [ ] Product details page works
- [ ] No 400 errors for `/api/products` endpoint
- [ ] Add to cart works (when logged in as customer)
- [ ] New products added by seller appear for customer
- [ ] Images uploaded by seller display correctly

---

## 🎯 Success Criteria

**The fix is successful if:**

1. ✅ All 6 existing products display with Unsplash images
2. ✅ Customer pages show product thumbnails
3. ✅ Seller dashboard shows product thumbnails
4. ✅ No 400 errors for product listing API
5. ✅ New products added by seller appear on customer website with images

---

## 📞 Report Issues

If any test fails, collect:

1. **Screenshot** of the error
2. **Browser console** errors (F12 → Console)
3. **Network tab** showing failed requests (F12 → Network)
4. **Backend logs** from terminal running Spring Boot
5. **Exact steps** to reproduce the issue

Then share these details for further debugging.
