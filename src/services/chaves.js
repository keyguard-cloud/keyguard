import { supabase } from '@/api/supabaseClient'

export async function listarChaves() {
  const { data, error } = await supabase
    .from('chaves')
    .select('*')
    .order('codigo', { ascending: true })

  if (error) throw error
  return data || []
}

export async function criarChave(payload) {
  const { data, error } = await supabase
    .from('chaves')
    .insert([
      {
        codigo: payload.codigo,
        localizacao: payload.localizacao,
        tipo: payload.tipo,
        status: payload.status || 'Disponível',
        descricao: payload.descricao || null,
        foto_url: payload.foto_url || null,
      },
    ])
    .select()
    .single()

  if (error) throw error
  return data
}

export async function excluirChave(id) {
  const { error } = await supabase
    .from('chaves')
    .delete()
    .eq('id', id)

  if (error) throw error
  return true
}
