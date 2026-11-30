export function hostingClient() {
  const request = async (path, method = 'GET', body = undefined) => {
    try {
      const binary = body instanceof Blob;
      const response = await fetch('/upsd-api/'+path,{
        method,credentials:'same-origin',
        ...(body === undefined ? {} : {
          headers:{'Content-Type':binary ? 'application/octet-stream' : 'application/json'},
          body:binary ? body : JSON.stringify(body)
        })
      });
      const payload = await response.json();
      return response.ok ? {data:payload,error:null} : {data:null,error:new Error(payload.message)};
    } catch { return {data:null,error:new Error('Sunucuya ulaşılamadı.')}; }
  };
  return {
    auth:{
      getSession:()=>request('session'),
      signInWithPassword:credentials=>request('login','POST',credentials),
      signOut:()=>request('logout','POST',{})
    },
    document:module=>request('document/'+encodeURIComponent(module)),
    staff:async()=>({data:{role:'super',modules:[],can_publish:true,active:true}}),
    audit:()=>request('audit'),
    rpc:(name,data)=>name==='upsd_save' ? request('save','POST',data) : request('slider'),
    storage:{from:()=>({
      list:()=>request('files'),
      upload:(name,file)=>request('files/'+encodeURIComponent(name),'PUT',file),
      createSignedUrl:async path=>({data:{signedUrl:'/upsd-api/file/'+encodeURIComponent(path)}}),
      createSignedUrls:async paths=>({data:paths.map(path=>({path,signedUrl:'/upsd-api/file/'+encodeURIComponent(path)}))})
    })}
  };
}
