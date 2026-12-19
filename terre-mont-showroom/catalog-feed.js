import {db} from './firebase-client.js';
import {collection,query,where,onSnapshot} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js';
export function listen(onData){
 for(const key of ['products','banners','posts','appearance','settings']){
  const base=collection(db,key);
  const source=['settings','appearance'].includes(key)?base:query(base,where('active','==',true));
  onSnapshot(source, snap=>onData(key,snap.docs.map(doc=>({...doc.data(),id:doc.id}))),()=>console.info('Dùng nội dung mặc định cho '+key));
 }
}
