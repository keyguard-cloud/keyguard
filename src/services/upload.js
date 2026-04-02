import { supabase } from '@/api/supabaseClient'

export async function uploadImagemChave(file) {
  if (!file) {
    throw new Error('Nenhum arquivo selecionado.')
  }

  const extensao = file.name.split('.').pop()?.toLowerCase() || 'jpg'
  const nomeArquivo = `chave_${Date.now()}_${Math.random().toString(36).slice(2)}.${extensao}`

  const { error: uploadError } = await supabase.storage
    .from('chaves')
    .upload(nomeArquivo, file, {
      cacheControl: '3600',
      upsert: false,
    })

  if (uploadError) throw uploadError

  const { data } = supabase.storage
    .from('chaves')
    .getPublicUrl(nomeArquivo)

  if (!data?.publicUrl) {
    throw new Error('Não foi possível obter a URL pública da imagem.')
  }

  return data.publicUrl
}