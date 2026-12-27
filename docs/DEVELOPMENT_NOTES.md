# 3.3–3.5 Хөгжүүлэлтийн тайлбар

## 3.3 Backend хөгжүүлэлт

### 3.3.1 Express серверийн тохиргоо
`server/server.js` Express серверийг Helmet, CORS, cookie parser, rate limiter, JSON parsing-тай эхлүүлнэ. Сервэр 5000 портод ажиллана.

### 3.3.2 REST API хөгжүүлэлт
`server/routes/` хавтас auth, users, requests, appointments, jobs, quotes, parts, articles, feedback, reports, notifications route-уудыг агуулна.

### 3.3.3 Бүртгэл болон нэвтрэлтийн ажиллагаа
`authController.js` bcryptjs-р нууц үг hash хийнэ, JWT-р HTTP-only cookie үүсгэнэ. Нууц үг өмнө нь plaintext хадгалагдахгүй.

### 3.3.4 Хэрэглэгчийн эрхийн зохицуулалт
`authMiddleware.js` нэвтрэлтийг шалгана. `roleRequired` зөвхөн зөв role-д route нээнэ. Frontend protected route нь хэрэглэгчийн role-р хуудас хязгаарлана.

### 3.3.5 Бизнес логикийн хэрэгжүүлэлт
Support request, appointment, quotation, inventory transaction болон repair completion transaction өгөгдлийн бүрэн бүтэн байдлыг хадгална.

### 3.3.6 Алдаа боловсруулах ажиллагаа
Central `errorMiddleware.js` зөв HTTP status болон JSON алдааг буцаана. SQL, auth, validation, ownership алдаа internal stack ил гаргахгүй.

## 3.4 Өгөгдлийн сангийн хөгжүүлэлт

### 3.4.1 SQLite сонгосон үндэслэл
`better-sqlite3` хөгжүүлэлтэд серверийн тусдаа database service шаарддаггүй. `database/dern_support.db` нь persistent file database.

### 3.4.2 Өгөгдлийн сан үүсгэсэн ажиллагаа
`server/config/db.js` absolute path-тай холбогдож schema-ийг exec хийнэ. PRAGMA foreign_keys, WAL болон busy_timeout ашиглана.

### 3.4.3 Хүснэгтүүдийн бүтэц
16 хүснэгт users, customers, support_requests, appointments, jobs, quotes, quote_items, parts, job_parts, feedback, articles, article_steps, article_feedback, stock_movements, request_history, notifications.

### 3.4.4 Хүснэгт хоорондын холбоос
Customer → Request → Appointment/Job → Quote/Feedback; Part → JobParts/Movements/QuoteItems холбоосууд foreign key-р хамгаалагдсан.

### 3.4.5 Өгөгдлийн бүрэн бүтэн байдал
CHECK constraint, UNIQUE, foreign key, transaction болон stock availability шалгалт ашиглана.

### 3.4.6 Жишээ өгөгдөл оруулах ажиллагаа
`server/scripts/seed.js` demo users, customers, requests, appointments, jobs, quotes, parts, feedback, articles, movements, history and notifications оруулна.

## 3.5 Frontend, Backend болон Database холболт

### 3.5.1 Системийн архитектур
React → Axios → Express → better-sqlite3 → SQLite.

### 3.5.2 React болон Express холболт
`client/src/services/` дотор API module-ууд, `AuthContext.jsx` authentication state-ийн төвлсөн зохицуулалт хийнэ.

### 3.5.3 Express болон SQLite холболт
Route/module бүх database operation хийхдээ prepared statement болон SQLite transaction ашиглана.

### 3.5.4 Өгөгдөл дамжуулах ажиллагаа
Cookie нь HTTP-only JWT-тай. Frontend Axios withCredentials ашиглан API хандана.

### 3.5.5 Бүрэн ажиллагааны шалгалт
Supertest temporary SQLite database дээр health, wrong login, register/login, support request creation болон public/protected route-ийг шалгана.
