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

export default function Relatorio() {
  const [filtros, setFiltros] = useState({
    tipo: '',
    chave: '',
    pessoa: '',
    responsavel: '',
  })

  const { data: movimentos = [], isLoading, error } = useQuery({
    queryKey: ['movimentos'],
    queryFn: listarMovimentos,
  })

  const filtrados = useMemo(() => {
    return movimentos.filter((mov) => {
      const okTipo = !filtros.tipo || mov.tipo_movimento === filtros.tipo
      const okChave =
        !filtros.chave ||
        mov.chave_codigo?.toLowerCase().includes(filtros.chave.toLowerCase())
      const okPessoa =
        !filtros.pessoa ||
        mov.nome_pessoa?.toLowerCase().includes(filtros.pessoa.toLowerCase())
      const okResponsavel =
        !filtros.responsavel ||
        mov.nome_responsavel?.toLowerCase().includes(filtros.responsavel.toLowerCase())

      return okTipo && okChave && okPessoa && okResponsavel
    })
  }, [movimentos, filtros])

  function atualizarFiltro(campo, valor) {
    setFiltros((prev) => ({ ...prev, [campo]: valor }))
  }

  function limparFiltros() {
    setFiltros({
      tipo: '',
      chave: '',
      pessoa: '',
      responsavel: '',
    })
  }

  return (
    <div className='page'>
      <div className='page-header'>
        <h2>Relatório</h2>
        <p>Gere relatórios filtrados de movimentações de chaves.</p>
      </div>

      <div className='form-card'>
        <h3>Filtros</h3>

        <div className='form-grid'>
          <div className='field'>
            <label>Tipo de movimento</label>
            <select
              value={filtros.tipo}
              onChange={(e) => atualizarFiltro('tipo', e.target.value)}
            >
              <option value=''>Todos</option>
              <option value='retirada'>Retirada</option>
              <option value='devolucao'>Devolução</option>
            </select>
          </div>

          <div className='field'>
            <label>Código da chave</label>
            <input
              type='text'
              placeholder='Ex: CH-001'
              value={filtros.chave}
              onChange={(e) => atualizarFiltro('chave', e.target.value)}
            />
          </div>

          <div className='field'>
            <label>Nome da pessoa</label>
            <input
              type='text'
              placeholder='Digite o nome'
              value={filtros.pessoa}
              onChange={(e) => atualizarFiltro('pessoa', e.target.value)}
            />
          </div>

          <div className='field'>
            <label>Responsável</label>
            <input
              type='text'
              placeholder='Digite o responsável'
              value={filtros.responsavel}
              onChange={(e) => atualizarFiltro('responsavel', e.target.value)}
            />
          </div>

          <div className='field-actions'>
            <button type='button' className='primary-btn' onClick={limparFiltros}>
              Limpar filtros
            </button>
          </div>
        </div>
      </div>

      <div className='card'>
        <div className='list-header'>
          <div>
            <h3>Resultado do relatório</h3>
            <p>{filtrados.length} registro(s)</p>
          </div>
        </div>

        {isLoading ? (
          <p>Carregando relatório...</p>
        ) : error ? (
          <p>Erro ao carregar relatório: {error.message}</p>
        ) : filtrados.length === 0 ? (
          <p>Nenhum registro encontrado com os filtros informados.</p>
        ) : (
          <div className='historico-list'>
            {filtrados.map((mov) => (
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