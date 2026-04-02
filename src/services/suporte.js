import { supabase } from '@/api/supabaseClient'

export async function criarSuporte(payload) {
  const { data, error } = await supabase
    .from('suportes')
    .insert([
      {
        nome: payload.nome,
        email: payload.email,
        assunto: payload.assunto,
        mensagem: payload.mensagem,
        status: 'Aberto',
      },
    ])
    .select()
    .single()

  if (error) throw error
  return data
}

export async function enviarEmailSuporte(payload) {
  const { data, error } = await supabase.functions.invoke('send-support-email', {
    body: {
      nome: payload.nome,
      email: payload.email,
      assunto: payload.assunto,
      mensagem: payload.mensagem,
    },
  })

  if (error) throw error
  return data
}

export async function criarSuporteComEmail(payload) {
  const registro = await criarSuporte(payload)
  await enviarEmailSuporte(payload)
  return registro
}
