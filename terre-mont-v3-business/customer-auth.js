const guest = document.querySelector('#guest');
const member = document.querySelector('#member');
const form = document.querySelector('#credentials');
const status = document.querySelector('#feedback');
const button = document.querySelector('#submitAuth');
function registerMode() { return location.hash === '#dang-ky'; }
function renderMode() {
  button.textContent = registerMode() ? 'Đăng ký' : 'Đăng nhập';
  form.elements.password.autocomplete = registerMode() ? 'new-password' : 'current-password';
  form.elements.password.minLength = registerMode() ? 6 : 1;
  form.elements.password.value = '';
  status.textContent = '';
}
try {
  const {onAuthStateChanged,createUserWithEmailAndPassword,signInWithEmailAndPassword,signOut} = await import('https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js');
  const {auth} = await import('./firebase-client.js');
  addEventListener('hashchange',renderMode);
  onAuthStateChanged(auth,user=>{
    renderMode();
    guest.hidden = !!user;
    member.hidden = !user;
    document.querySelector('#identity').textContent = user?.email || '';
  });
  form.addEventListener('submit',async event=>{
    event.preventDefault();
    if(button.disabled) return;
    button.disabled = true;
    const signup = registerMode();
    status.textContent = 'Đang xử lý…';
    try {
      const authenticate = signup ? createUserWithEmailAndPassword : signInWithEmailAndPassword;
      await authenticate(auth,form.elements.email.value.trim(),form.elements.password.value);
      form.reset();
    } catch(error) {
      status.textContent = error.code === 'auth/network-request-failed' ? 'Kết nối bị gián đoạn. Vui lòng thử lại.' : signup ? 'Đăng ký chưa thành công. Kiểm tra email và mật khẩu hoặc thử đăng nhập.' : 'Đăng nhập chưa thành công. Vui lòng kiểm tra email và mật khẩu.';
    } finally { button.disabled = false; }
  });
  document.querySelector('#logout').onclick = async ()=>{
    try { await signOut(auth); } catch { status.textContent='Chưa đăng xuất được. Vui lòng thử lại.'; }
  };
} catch { status.textContent='Chưa kết nối được Firebase. Vui lòng tải lại trang.'; }
