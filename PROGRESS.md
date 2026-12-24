# SkillHub Progress

## Phase status
- Phase 1: Part A: setup, Atlas connection, health route
-          Part B: User model, auth(register/login/me), roles middleware,
                    protect and authorize middleware, error handling, validation                
- Phase 2: Part A: Git branch (feature/course-crud), Cloudinary setup, Multer, Course    
                   model, Course CRUD with thumbnail upload, publish/unpublish, admin seed script
-          Part B: Section and Lecture CRUD, video upload, free preview, notes/PDF, 
                   cascade delete
-                  Pull Request create karke feature/course-crud ko main me merge karna
- Phase 3: Part A:  Public course APIs (list with search/filter/sort/pagination, 
                    categories, detail with syllabus)
           Part B: React (Vite) setup, Tailwind, Router, Axios, Context API, login/
                   signup pages
           Part C: Home, course listing (search/filter/sort/pagination), course detail, 
                   merge conflict practice
- Phase 4: Part A: Order and Enrollment models, create-order (price from DB), verify (HMAC SHA256), webhook (raw body signature), idempotent 
                   enrollment,course enroll
-          Part B: Razorpay checkout popup, verify call, success/failed pages, enrollment status (Already enrolled state)
-                  Webhook live test with real Razorpay (after deployment, Phase 7) 
- Phase 5: Part A: Progress model, protected video endpoint (signed URL), optionalAuth, my-courses API, learning content API, progress APIs (complete, watch  
                   position)
           Part B: My Learning page, video player page, progress UI, resume, free preview on detail page
- Phase 6: Not started
- Phase 7: Not started

## Abhi kahan hu
(yahan likhein ki kaunsi file ya feature par kaam chal raha hai)

## Important decisions
- Videos Cloudinary par (authenticated type)
- State management: Context API
- Cart, reviews, coupons, Redis, chatbot project me nahi hain

## Env variable ke naam (values nahi)
MONGO_URI, JWT_SECRET, RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, CLOUDINARY_CLOUD_NAME

## Pending / bugs
- (kuch nahi)