import {onAuthStateChanged,signInWithEmailAndPassword,signOut,sendPasswordResetEmail,createUserWithEmailAndPassword,sendEmailVerification,setPersistence,browserSessionPersistence} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js';
import {api as data} from './backend.js';
import { auth } from './firebase-client.js';
await setPersistence(auth,browserSessionPersistence);
export async function access(){
 const user=auth.currentUser;
 if(!user)throw Error('Vui lòng đăng nhập quản trị.');
 await user.reload();
 const response=await fetch('/api/admin-access',{method:'POST',headers:{Authorization:'Bearer '+await user.getIdToken(true)}});
 const result=await response.json();
 if(!response.ok)throw Error(result.error);
 return result;
}
const $=id=>document.getElementById(id);
const email=()=> $('admin-email').value.trim();
const password=()=> $('admin-password').value;
async function action(run){
 $('error').textContent='';
 try{await run()}catch{$('error').textContent='Chưa thực hiện được. Kiểm tra email, mật khẩu hoặc thử đặt lại mật khẩu.'}
}
if($('admin-reset'))$('admin-reset').onclick=()=>action(async()=>{
 await sendPasswordResetEmail(auth,email());
 $('error').textContent='Nếu email đã được đăng ký, thư đặt lại mật khẩu sẽ được gửi đến hộp thư.';
});
if($('admin-register'))$('admin-register').onclick=()=>action(async()=>{
 if(email()!=='lnhhoangit@gmail.com')throw Error('email');
 const result=await createUserWithEmailAndPassword(auth,email(),password());
 await sendEmailVerification(result.user);
 await signOut(auth);
 $('error').textContent='Đã gửi thư xác minh. Mở email xác minh rồi đăng nhập lại.';
});
if($('admin-verify'))$('admin-verify').onclick=()=>action(async()=>{
 if(!auth.currentUser) await signInWithEmailAndPassword(auth,email(),password());
 await sendEmailVerification(auth.currentUser);
 $('error').textContent='Đã gửi lại thư xác minh email.';
});
export const api={...data,
 listen:fn=>onAuthStateChanged(auth,async user=>{
  if(!user){fn(null);return}
  try{await access();fn(user)}catch(e){fn(null);if($('error'))$('error').textContent=e.message}
 }),
 login:async()=>{await signInWithEmailAndPassword(auth,email(),password());await access();},
 logout:()=>signOut(auth),
 role:()=>access()
};
