const API = import.meta.env.VITE_API_BASE_URL || '/api';

async function request(path:string, options:RequestInit={}) {
  const response=await fetch(`${API}${path}`,{credentials:'include',headers:{'Content-Type':'application/json',...(options.headers||{})},...options});
  if(response.status===204)return null;
  const data=await response.json().catch(()=>({message:'Unbekannte Serverantwort'}));
  if(!response.ok)throw new Error(data.message || `HTTP ${response.status}`); return data;
}
export const api={
  me:()=>request('/admin/auth/me'), login:(username:string,password:string)=>request('/admin/auth/login',{method:'POST',body:JSON.stringify({username,password})}), logout:()=>request('/admin/auth/logout',{method:'POST'}),
  changePassword:(currentPassword:string,newPassword:string)=>request('/admin/auth/change-password',{method:'POST',body:JSON.stringify({currentPassword,newPassword})}),
  list:(resource:string)=>request(`/admin/content/${resource}`), create:(resource:string,data:any)=>request(`/admin/content/${resource}`,{method:'POST',body:JSON.stringify(data)}),
  update:(resource:string,id:string,data:any)=>request(`/admin/content/${resource}/${encodeURIComponent(id)}`,{method:'PATCH',body:JSON.stringify(data)}),
  remove:(resource:string,id:string)=>request(`/admin/content/${resource}/${encodeURIComponent(id)}`,{method:'DELETE'})
};
