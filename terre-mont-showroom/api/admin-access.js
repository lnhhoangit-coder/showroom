const {jwtVerify,importX509}=require('jose');
let certificates={},expires=0;
module.exports=async(req,res)=>{
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='POST') return res.status(405).json({error:'Method not allowed'});
 const token=String(req.headers.authorization||'').replace(/^Bearer /,'');
 if(!token||token.length>10000) return res.status(401).json({error:'Vui lòng đăng nhập quản trị.'});
 try{
 if(Date.now()>expires){
  const r=await fetch('https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com',{signal:AbortSignal.timeout(8000)});
  if(!r.ok)throw Error('certificates');
  certificates=await r.json();expires=Date.now()+Number(r.headers.get('cache-control')?.match(/max-age=(\d+)/)?.[1]||300)*1000;
 }
 const {payload}=await jwtVerify(token,async header=>{
  if(header.alg!=='RS256'||!Object.hasOwn(certificates,header.kid))throw Error('signature');
  return importX509(certificates[header.kid],'RS256');
 },{algorithms:['RS256'],issuer:'https://securetoken.google.com/terre-mont-v3-test',audience:'terre-mont-v3-test',requiredClaims:['exp','iat','auth_time','sub']});
 const now=Date.now()/1000;
 if(!payload.sub||payload.sub.length>128||payload.iat>now||payload.auth_time>now)throw Error('claims');
 if(payload.email!=='lnhhoangit@gmail.com'||payload.email_verified!==true) return res.status(403).json({error:'Tài khoản chưa được cấp quyền quản trị hoặc chưa xác minh email.'});
 return res.status(200).json({uid:payload.sub,email:payload.email,role:'admin',active:true});
 }catch{return res.status(401).json({error:'Phiên đăng nhập không hợp lệ hoặc đã hết hạn.'})}
};