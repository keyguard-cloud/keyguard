import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { listarMovimentos } from '@/services/movimentos'

function formatarTipo(tipo) {
  if (tipo === 'retirada') return 'Retirada'
  if (tipo === 'devolucao') return 'Devolução'
  return tipo || '-'
}

function tipoClass(tipo) {
  if (tipo === 'retirada') return 'tag orange'
  if (tipo === 'devolucao') return 'tag green'
  return 'tag'
}

function formatarDataHora(valor) {
  if (!valor) return '-'

  try {
    return new Date(valor).toLocaleString('pt-BR', {
      dateStyle: 'short',
      timeStyle: 'short',
    })
  } catch {
    return valor
  }
}

export default function Historico() {
  const [busca, setBusca] = useState('')

  const { data: movimentos = [], isLoading, error } = useQuery({
    queryKey: ['movimentos'],
    queryFn: listarMovimentos,
  })

  const movimentosFiltrados = useMemo(() => {
    const termo = busca.trim().toLowerCase()
    if (!termo) return movimentos

    return movimentos.filter((mov) => {
      return (
        mov.chave_codigo?.toLowerCase().includes(termo) ||
        mov.chave_localizacao?.toLowerCase().includes(termo) ||
        mov.tipo_movimento?.toLowerCase().includes(termo) ||
        mov.nome_pessoa?.toLowerCase().includes(termo) ||
        mov.setor_departamento?.toLowerCase().includes(termo) ||
        mov.nome_responsavel?.toLowerCase().includes(termo) ||
        mov.observacao?.toLowerCase().includes(termo)
      )
    })
  }, [movimentos, busca])

  return (
    <div className='page'>
      <div className='page-header'>
        <h2>Histórico</h2>
        <p>Visualize todos os registros de retirada e devolução de chaves.</p>
      </div>

      <div className='card'>
        <div className='list-header'>
          <div>
            <h3>Movimentos registrados</h3>
            <p>{movimentosFiltrados.length} registro(s)</p>
          </div>

          <input
            className='search-input'
            type='text'
            placeholder='Buscar por chave, pessoa, setor ou tipo'
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
        </div>

        {isLoading ? (
          <p>Carregando histórico...</p>
        ) : error ? (
          <p>Erro ao carregar histórico: {error.message}</p>
        ) : movimentosFiltrados.length === 0 ? (
          <p>Nenhum movimento encontrado.</p>
        ) : (
          <div className='historico-list'>
            {movimentosFiltrados.map((mov) => (
              <div key={mov.id} className='historico-item'>
                <div className='historico-top'>
                  <div>
                    <h4>{mov.chave_codigo}</h4>
                    <p>{mov.chave_localizacao || '-'}</p>
                  </div>
                  <span className={tipoClass(mov.tipo_movimento)}>
                    {formatarTipo(mov.tipo_movimento)}
                  </span>
                </div>

                <div className='historico-grid'>
                  <div>
                    <span className='meta-label'>Pessoa</span>
                    <strong>{mov.nome_pessoa || '-'}</strong>
                  </div>

                  <div>
                    <span className='meta-label'>Setor/Departamento</span>
                    <strong>{mov.setor_departamento || '-'}</strong>
                  </div>

                  <div>
                    <span className='meta-label'>Responsável</span>
                    <strong>{mov.nome_responsavel || '-'}</strong>
                  </div>

                  <div>
                    <span className='meta-label'>Data/Hora</span>
                    <strong>{formatarDataHora(mov.data_hora)}</strong>
                  </div>
                </div>

                <div className='historico-obs'>
                  <span className='meta-label'>Observação</span>
                  <p>{mov.observacao || 'Sem observações'}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}