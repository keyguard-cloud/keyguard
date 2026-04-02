import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { listarChavesRetiradas, registrarDevolucao } from '@/services/movimentos'

export default function Entrega() {
  const queryClient = useQueryClient()

  const [form, setForm] = useState({
    chaveId: '',
    nomeResponsavel: '',
    observacao: '',
  })

  const { data: chaves = [], isLoading, error } = useQuery({
    queryKey: ['chaves-retiradas'],
    queryFn: listarChavesRetiradas,
  })

  const devolucaoMutation = useMutation({
    mutationFn: async () => {
      const chave = chaves.find((item) => item.id === form.chaveId)

      if (!chave) {
        throw new Error('Selecione uma chave retirada.')
      }

      return registrarDevolucao({
        chave,
        nomeResponsavel: form.nomeResponsavel,
        observacao: form.observacao,
      })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['chaves'] })
      queryClient.invalidateQueries({ queryKey: ['chaves-retiradas'] })
      queryClient.invalidateQueries({ queryKey: ['chaves-disponiveis'] })
      queryClient.invalidateQueries({ queryKey: ['movimentos'] })

      setForm({
        chaveId: '',
        nomeResponsavel: '',
        observacao: '',
      })

      alert('Devolução registrada com sucesso!')
    },
    onError: (err) => {
      alert('Erro ao registrar devolução: ' + (err.message || 'erro desconhecido'))
    },
  })

  function atualizarCampo(campo, valor) {
    setForm((prev) => ({ ...prev, [campo]: valor }))
  }

  function handleSubmit(e) {
    e.preventDefault()

    if (!form.chaveId) {
      alert('Selecione uma chave retirada.')
      return
    }

    if (!form.nomeResponsavel.trim()) {
      alert('Informe o responsável que recebeu a devolução.')
      return
    }

    devolucaoMutation.mutate()
  }

  return (
    <div className='page'>
      <div className='page-header'>
        <h2>Entrega / Devolução</h2>
        <p>Registre a devolução de uma chave que foi retirada.</p>
      </div>

      <div className='form-card'>
        <h3>Registrar Devolução</h3>

        {isLoading ? (
          <p>Carregando chaves retiradas...</p>
        ) : error ? (
          <p>Erro ao carregar chaves: {error.message}</p>
        ) : (
          <form onSubmit={handleSubmit} className='form-grid'>
            <div className='field field-full'>
              <label>Chave sendo devolvida</label>
              <select
                value={form.chaveId}
                onChange={(e) => atualizarCampo('chaveId', e.target.value)}
              >
                <option value=''>Selecione a chave devolvida</option>
                {chaves.map((chave) => (
                  <option key={chave.id} value={chave.id}>
                    {chave.codigo} - {chave.localizacao}
                  </option>
                ))}
              </select>
            </div>

            <div className='field field-full'>
              <label>Responsável que recebeu a devolução</label>
              <input
                type='text'
                placeholder='Nome do porteiro/recepcionista'
                value={form.nomeResponsavel}
                onChange={(e) => atualizarCampo('nomeResponsavel', e.target.value)}
              />
            </div>

            <div className='field field-full'>
              <label>Observação</label>
              <textarea
                rows='3'
                placeholder='Informações adicionais (opcional)'
                value={form.observacao}
                onChange={(e) => atualizarCampo('observacao', e.target.value)}
              />
            </div>

            <div className='field-actions'>
              <button
                type='submit'
                className='primary-btn'
                disabled={devolucaoMutation.isPending}
              >
                {devolucaoMutation.isPending ? 'Salvando...' : 'Confirmar Devolução'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}