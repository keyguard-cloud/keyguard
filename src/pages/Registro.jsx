import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { listarChavesDisponiveis, registrarRetirada } from '@/services/movimentos'

export default function Registro() {
  const queryClient = useQueryClient()

  const [form, setForm] = useState({
    chaveId: '',
    nomePessoa: '',
    setorDepartamento: '',
    nomeResponsavel: '',
    observacao: '',
  })

  const { data: chaves = [], isLoading, error } = useQuery({
    queryKey: ['chaves-disponiveis'],
    queryFn: listarChavesDisponiveis,
  })

  const retiradaMutation = useMutation({
    mutationFn: async () => {
      const chave = chaves.find((item) => item.id === form.chaveId)

      if (!chave) {
        throw new Error('Selecione uma chave disponível.')
      }

      return registrarRetirada({
        chave,
        nomePessoa: form.nomePessoa,
        setorDepartamento: form.setorDepartamento,
        nomeResponsavel: form.nomeResponsavel,
        observacao: form.observacao,
      })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['chaves'] })
      queryClient.invalidateQueries({ queryKey: ['chaves-disponiveis'] })
      queryClient.invalidateQueries({ queryKey: ['movimentos'] })

      setForm({
        chaveId: '',
        nomePessoa: '',
        setorDepartamento: '',
        nomeResponsavel: '',
        observacao: '',
      })

      alert('Retirada registrada com sucesso!')
    },
    onError: (err) => {
      alert('Erro ao registrar retirada: ' + (err.message || 'erro desconhecido'))
    },
  })

  function atualizarCampo(campo, valor) {
    setForm((prev) => ({ ...prev, [campo]: valor }))
  }

  function handleSubmit(e) {
    e.preventDefault()

    if (!form.chaveId) {
      alert('Selecione uma chave.')
      return
    }

    if (!form.nomePessoa.trim()) {
      alert('Informe o nome da pessoa.')
      return
    }

    if (!form.setorDepartamento.trim()) {
      alert('Informe o setor/departamento.')
      return
    }

    if (!form.nomeResponsavel.trim()) {
      alert('Informe o responsável pela entrega.')
      return
    }

    retiradaMutation.mutate()
  }

  return (
    <div className='page'>
      <div className='page-header'>
        <h2>Registro de Retirada</h2>
        <p>Registre a retirada de uma chave informando os dados do solicitante.</p>
      </div>

      <div className='form-card'>
        <h3>Nova Retirada</h3>

        {isLoading ? (
          <p>Carregando chaves disponíveis...</p>
        ) : error ? (
          <p>Erro ao carregar chaves: {error.message}</p>
        ) : (
          <form onSubmit={handleSubmit} className='form-grid'>
            <div className='field field-full'>
              <label>Chave</label>
              <select
                value={form.chaveId}
                onChange={(e) => atualizarCampo('chaveId', e.target.value)}
              >
                <option value=''>Selecione a chave a ser retirada</option>
                {chaves.map((chave) => (
                  <option key={chave.id} value={chave.id}>
                    {chave.codigo} - {chave.localizacao}
                  </option>
                ))}
              </select>
            </div>

            <div className='field'>
              <label>Nome da Pessoa</label>
              <input
                type='text'
                placeholder='Nome completo'
                value={form.nomePessoa}
                onChange={(e) => atualizarCampo('nomePessoa', e.target.value)}
              />
            </div>

            <div className='field'>
              <label>Setor/Departamento</label>
              <input
                type='text'
                placeholder='Ex: RH, TI, Financeiro'
                value={form.setorDepartamento}
                onChange={(e) => atualizarCampo('setorDepartamento', e.target.value)}
              />
            </div>

            <div className='field field-full'>
              <label>Responsável que entregou a chave</label>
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
                disabled={retiradaMutation.isPending}
              >
                {retiradaMutation.isPending ? 'Salvando...' : 'Registrar Retirada'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}