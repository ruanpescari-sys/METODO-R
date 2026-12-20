// Cole aqui os dados do seu projeto Supabase (Settings → API).
// A chave "anon public" pode ficar no frontend: quem protege os dados é o RLS (supabase/schema.sql).
// NUNCA cole a chave "service_role" aqui.
window.METODO_R_CONFIG = {
  supabaseUrl: "https://qybeaywkmgrfxjezsfjd.supabase.co",
  supabaseAnonKey: "sb_publishable_rMIUeyvnFoL3I20QbSuM_A_yZua6U9k", // publishable key
  paymentUrl: "https://muse.ai/s/site-metodo-r-xqxb6xo9xpxrpcxsxk/l02E_KDUabeHySjXTvb9AaXgOBuN5oWdL92IbZLVt2w",
  trainerName: "Ruan Pescari",
  cref: "043464-G/PR",
  // Grupo de dúvidas padrão: o aluno já vê o botão sem o treinador colar nada.
  // Se o treinador colar outro link nas configurações do app, o colado prevalece.
  whatsappGroupUrl: "https://chat.whatsapp.com/FmzvDctqtqR26RibWSjPdd?s=cl&p=i&iam=2",
  vapidPublicKey: "" // push com app fechado: cole a chave pública VAPID (ver README)
};
