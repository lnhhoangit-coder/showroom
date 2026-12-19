import {copyFile, readFile, writeFile} from 'node:fs/promises';
await import('./build-home-fast-start.mjs');
await copyFile('homepage/media/banner-first-frame.webp','public/media/banner-first-frame.webp');
for(const file of ['customer-account.html','customer-auth.js','store-motion.css','store-motion.js','ai.html','ai-ui.js','admin-auth.js']) await copyFile(file,'public/'+file);
const index=await readFile('public/index.html','utf8');
const link='<a href="/ai.html">Tư vấn AI</a><a href="/customer-account.html#dang-nhap">Đăng nhập</a><a href="/customer-account.html#dang-ky">Đăng ký</a>';
if(!index.includes('</nav>')||!index.includes('</body>')) throw new Error('Missing storefront structure');
await writeFile('public/index.html',index.replace('</nav>',link+'</nav>').replace('</head>','<link rel="stylesheet" href="/store-motion.css"></head>').replace('</body>','<script type="module" src="/store-motion.js"></script></body>'));

const adminFile='public/admin/index.html';
const adminHtml=await readFile(adminFile,'utf8');
await writeFile(adminFile,adminHtml.replace('</body>','<a href="/ai.html#admin" style="position:fixed;bottom:18px;right:18px;z-index:1000;background:#28513e;color:white;padding:12px 18px;border-radius:8px">Trợ lý AI &amp; báo cáo</a></body>'));

const scriptFile='public/admin.js';
const adminScript=await readFile(scriptFile,'utf8');
if(!adminScript.includes("import('./backend.js')"))throw new Error('Admin authentication entry not found');
await writeFile(scriptFile,adminScript.replace("import('./backend.js')","import('./admin-auth.js')"));
const loginMarkup=await readFile(adminFile,'utf8');
const form='<form id="loginform"><label>Email quản trị<input id="admin-email" type="email" autocomplete="username" required value="lnhhoangit@gmail.com"></label><label>Mật khẩu<input id="admin-password" type="password" autocomplete="current-password" required minlength="6"></label><button class="primary" id="loginbutton" disabled>Đăng nhập quản trị</button></form><p><button id="admin-reset" type="button">Quên mật khẩu</button> <button id="admin-register" type="button">Thiết lập tài khoản lần đầu</button> <button id="admin-verify" type="button">Gửi lại email xác minh</button></p>';
if(!/<form id="loginform">[\s\S]*?<\/form>/.test(loginMarkup))throw new Error('Login form missing');
await writeFile(adminFile,loginMarkup.replace(/<form id="loginform">[\s\S]*?<\/form>/,form));
