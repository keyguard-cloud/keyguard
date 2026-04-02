import { useQuery } from '@tanstack/react-query'
import { listarChaves } from '@/services/chaves'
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

export default function Dashboard() {
  const {
    data: chaves = [],
    isLoading: loadingChaves,
    error: errorChaves,
  } = useQuery({
    queryKey: ['chaves'],
    queryFn: listarChaves,
  })

  const {
    data: movimentos = [],
    isLoading: loadingMovimentos,
    error: errorMovimentos,
  } = useQuery({
    queryKey: ['movimentos'],
    queryFn: listarMovimentos,
  })

  const totalChaves = chaves.length
  const disponiveis = chaves.filter((item) => item.status === 'Disponível').length
  const retiradas = chaves.filter((item) => item.status === 'Retirada').length
  const totalMovimentos = movimentos.length
  const ultimosMovimentos = movimentos.slice(0, 5)

  const carregando = loadingChaves || loadingMovimentos
  const erro = errorChaves || errorMovimentos

  return (
    <div className='page'>
      <div className='page-header'>
        <h2>Dashboard</h2>
        <p>Visão geral do sistema de controle de chaves.</p>
      </div>

      {carregando ? (
        <div className='card'>
          <p>Carregando dados do dashboard...</p>
        </div>
      ) : erro ? (
        <div className='card'>
          <p>Erro ao carregar dashboard: {erro.message}</p>
        </div>
      ) : (
        <>
          <div className='cards-grid'>
            <div className='card stat-card'>
              <h3>Total de chaves</h3>
              <strong>{totalChaves}</strong>
            </div>

            <div className='card stat-card'>
              <h3>Disponíveis</h3>
              <strong>{disponiveis}</strong>
            </div>

            <div className='card stat-card'>
              <h3>Retiradas</h3>
              <strong>{retiradas}</strong>
            </div>
          </div>

          <div className='cards-grid'>
            <div className='card stat-card'>
              <h3>Total de movimentos</h3>
              <strong>{totalMovimentos}</strong>
            </div>

            <div className='card stat-card'>
              <h3>Status geral</h3>
              <strong>{retiradas > 0 ? 'Em uso' : 'Tudo disponível'}</strong>
            </div>

            <div className='card stat-card'>
              <h3>Último movimento</h3>
              <strong>
                {ultimosMovimentos[0]
                  ? formatarTipo(ultimosMovimentos[0].tipo_movimento)
                  : '-'}
              </strong>
            </div>
          </div>

          <div className='card'>
            <div className='list-header'>
              <div>
                <h3>Últimos movimentos</h3>
                <p>{ultimosMovimentos.length} registro(s)</p>
              </div>
            </div>

            {ultimosMovimentos.length === 0 ? (
              <p>Nenhum movimento registrado ainda.</p>
            ) : (
              <div className='historico-list'>
                {ultimosMovimentos.map((mov) => (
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
                        <span className='meta-label'>Setor</span>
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
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}