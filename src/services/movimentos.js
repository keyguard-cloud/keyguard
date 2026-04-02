import { supabase } from '@/api/supabaseClient'

export async function listarChavesDisponiveis() {
  const { data, error } = await supabase
    .from('chaves')
    .select('*')
    .eq('status', 'Disponível')
    .order('codigo', { ascending: true })

  if (error) throw error
  return data || []
}

export async function listarChavesRetiradas() {
  const { data, error } = await supabase
    .from('chaves')
    .select('*')
    .eq('status', 'Retirada')
    .order('codigo', { ascending: true })

  if (error) throw error
  return data || []
}

export async function registrarRetirada(payload) {
  const {
    chave,
    nomePessoa,
    setorDepartamento,
    nomeResponsavel,
    observacao,
  } = payload

  const { error: movimentoError } = await supabase
    .from('movimentos')
    .insert([
      {
        chave_id: chave.id,
        chave_codigo: chave.codigo,
        chave_localizacao: chave.localizacao,
        tipo_movimento: 'retirada',
        nome_pessoa: nomePessoa,
        setor_departamento: setorDepartamento,
        nome_responsavel: nomeResponsavel,
        data_hora: new Date().toISOString(),
        observacao: observacao || null,
      },
    ])

  if (movimentoError) throw movimentoError

  const { error: chaveError } = await supabase
    .from('chaves')
    .update({ status: 'Retirada' })
    .eq('id', chave.id)

  if (chaveError) throw chaveError

  return true
}

export async function registrarDevolucao(payload) {
  const { chave, nomeResponsavel, observacao } = payload

  const { error: movimentoError } = await supabase
    .from('movimentos')
    .insert([
      {
        chave_id: chave.id,
        chave_codigo: chave.codigo,
        chave_localizacao: chave.localizacao,
        tipo_movimento: 'devolucao',
        nome_pessoa: 'Devolução registrada',
        setor_departamento: '-',
        nome_responsavel: nomeResponsavel,
        data_hora: new Date().toISOString(),
        observacao: observacao || null,
      },
    ])

  if (movimentoError) throw movimentoError

  const { error: chaveError } = await supabase
    .from('chaves')
    .update({ status: 'Disponível' })
    .eq('id', chave.id)

  if (chaveError) throw chaveError

  return true
}
export async function listarMovimentos() {
  const { data, error } = await supabase
    .from('movimentos')
    .select('*')
    .order('data_hora', { ascending: false })

  if (error) throw error
  return data || []
}
