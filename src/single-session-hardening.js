import { supabase,supabaseConfigured } from './lib/supabase.js'

if(supabaseConfigured&&supabase){
  // Não revoga sessões de outros dispositivos ao entrar.
  // O site e o PWA compartilham a mesma conta; encerrar sessões irmãs fazia
  // o PWA perder a autenticação ao alternar entre os dois ambientes.

  let checking=false
  async function validateCurrentSession(){
    if(checking||document.visibilityState==='hidden')return
    checking=true
    try{
      const {data:sessionData}=await supabase.auth.getSession()
      if(!sessionData?.session)return
      const {data,error}=await supabase.rpc('is_current_auth_session')
      if(!error&&data===false){
        await supabase.auth.signOut({scope:'local'}).catch(()=>{})
        window.alert('Sua conta foi acessada em outro dispositivo. Entre novamente para continuar.')
        window.location.replace(window.location.origin+window.location.pathname)
      }
    }finally{checking=false}
  }

  // The old device is removed on its next interaction/return to the app.
  window.setInterval(validateCurrentSession,30000)
  window.addEventListener('focus',validateCurrentSession)
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')validateCurrentSession()})
}
