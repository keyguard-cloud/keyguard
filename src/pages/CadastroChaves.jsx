import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { listarChaves, criarChave, excluirChave } from '@/services/chaves'
import { uploadImagemChave } from '@/services/upload'

const TIPOS = ['mestra', 'reserva', 'acesso_restrito']

function traduzirTipo(tipo) {
  if (tipo === 'mestra') return 'Mestra'
  if (tipo === 'reserva') return 'Reserva'
  if (tipo === 'acesso_restrito') return 'Acesso Restrito'
  return tipo || '-'
}

function tipoClass(tipo) {
  if (tipo === 'mestra') return 'tag purple'
  if (tipo === 'reserva') return 'tag blue'
  if (tipo === 'acesso_restrito') return 'tag red'
  return 'tag'
}

function statusClass(status) {
  if (status === 'Disponível') return 'tag green'
  if (status === 'Retirada') return 'tag orange'
  return 'tag'
}

export default function CadastroChaves() {
  const queryClient = useQueryClient()

  const [form, setForm] = useState({
    codigo: '',
    localizacao: '',
    tipo: 'mestra',
    status: 'Disponível',
    descricao: '',
    foto_url: '',
  })

  const [arquivoImagem, setArquivoImagem] = useState(null)
  const [previewImagem, setPreviewImagem] = useState('')
  const [filtro, setFiltro] = useState('')

  const { data: chaves = [], isLoading, error } = useQuery({
    queryKey: ['chaves'],
    queryFn: listarChaves,
  })

  const criarMutation = useMutation({
    mutationFn: async () => {
      let fotoUrlFinal = form.foto_url

      if (arquivoImagem) {
        fotoUrlFinal = await uploadImagemChave(arquivoImagem)
      }

      return criarChave({
        ...form,
        foto_url: fotoUrlFinal,
      })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['chaves'] })
      setForm({
        codigo: '',
        localizacao: '',
        tipo: 'mestra',
        status: 'Disponível',
        descricao: '',
        foto_url: '',
      })
      setArquivoImagem(null)
      setPreviewImagem('')
      alert('Chave cadastrada com sucesso!')
    },
    onError: (err) => {
      alert('Erro ao cadastrar chave: ' + (err.message || 'erro desconhecido'))
    },
  })

  const excluirMutation = useMutation({
    mutationFn: excluirChave,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['chaves'] })
    },
    onError: (err) => {
      alert('Erro ao excluir chave: ' + (err.message || 'erro desconhecido'))
    },
  })

  const chavesFiltradas = useMemo(() => {
    const busca = filtro.trim().toLowerCase()
    if (!busca) return chaves

    return chaves.filter((chave) => {
      return (
        chave.codigo?.toLowerCase().includes(busca) ||
        chave.localizacao?.toLowerCase().includes(busca) ||
        chave.tipo?.toLowerCase().includes(busca) ||
        chave.status?.toLowerCase().includes(busca)
      )
    })
  }, [chaves, filtro])

  function atualizarCampo(campo, valor) {
    setForm((prev) => ({ ...prev, [campo]: valor }))
  }

  function handleArquivoChange(e) {
    const file = e.target.files?.[0] || null
    setArquivoImagem(file)

    if (file) {
      const reader = new FileReader()
      reader.onload = () => {
        setPreviewImagem(reader.result?.toString() || '')
      }
      reader.readAsDataURL(file)
    } else {
      setPreviewImagem('')
    }
  }

  function limparImagemSelecionada() {
    setArquivoImagem(null)
    setPreviewImagem('')
  }

  function handleSubmit(e) {
    e.preventDefault()

    if (!form.codigo.trim()) {
      alert('Informe o código da chave.')
      return
    }

    if (!form.localizacao.trim()) {
      alert('Informe a localização da chave.')
      return
    }

    criarMutation.mutate()
  }

  function handleExcluir(id, codigo) {
    const confirmou = window.confirm('Deseja excluir a chave ' + codigo + '?')
    if (!confirmou) return
    excluirMutation.mutate(id)
  }

  return (
    <div className='page'>
      <div className='page-header'>
        <h2>Cadastro de Chaves</h2>
        <p>Gerenciamento das chaves cadastradas no sistema.</p>
      </div>

      <div className='form-card'>
        <h3>Nova Chave</h3>

        <form onSubmit={handleSubmit} className='form-grid'>
          <div className='field'>
            <label>Código</label>
            <input
              type='text'
              placeholder='Ex: CH-001'
              value={form.codigo}
              onChange={(e) => atualizarCampo('codigo', e.target.value)}
            />
          </div>

          <div className='field'>
            <label>Localização</label>
            <input
              type='text'
              placeholder='Ex: Sala 101 - Bloco A'
              value={form.localizacao}
              onChange={(e) => atualizarCampo('localizacao', e.target.value)}
            />
          </div>

          <div className='field'>
            <label>Tipo</label>
            <select
              value={form.tipo}
              onChange={(e) => atualizarCampo('tipo', e.target.value)}
            >
              {TIPOS.map((tipo) => (
                <option key={tipo} value={tipo}>
                  {traduzirTipo(tipo)}
                </option>
              ))}
            </select>
          </div>

          <div className='field'>
            <label>Status</label>
            <select
              value={form.status}
              onChange={(e) => atualizarCampo('status', e.target.value)}
            >
              <option value='Disponível'>Disponível</option>
              <option value='Retirada'>Retirada</option>
            </select>
          </div>

          <div className='field field-full'>
            <label>Descrição</label>
            <textarea
              rows='3'
              placeholder='Informações adicionais sobre a chave'
              value={form.descricao}
              onChange={(e) => atualizarCampo('descricao', e.target.value)}
            />
          </div>

          <div className='field field-full'>
            <label>Foto da chave</label>
            <input
              type='file'
              accept='image/*'
              onChange={handleArquivoChange}
            />
          </div>

          {(previewImagem || form.foto_url) && (
            <div className='field field-full'>
              <label>Pré-visualização</label>
              <div className='upload-preview-box'>
                <img
                  src={previewImagem || form.foto_url}
                  alt='Pré-visualização da chave'
                  className='upload-preview-image'
                />
              </div>

              {previewImagem && (
                <div className='field-actions'>
                  <button
                    type='button'
                    className='danger-btn'
                    onClick={limparImagemSelecionada}
                  >
                    Remover imagem selecionada
                  </button>
                </div>
              )}
            </div>
          )}

          <div className='field-actions'>
            <button
              type='submit'
              className='primary-btn'
              disabled={criarMutation.isPending}
            >
              {criarMutation.isPending ? 'Salvando...' : 'Cadastrar Chave'}
            </button>
          </div>
        </form>
      </div>

      <div className='card'>
        <div className='list-header'>
          <div>
            <h3>Chaves cadastradas</h3>
            <p>{chavesFiltradas.length} registro(s)</p>
          </div>

          <input
            className='search-input'
            type='text'
            placeholder='Buscar por código, local ou status'
            value={filtro}
            onChange={(e) => setFiltro(e.target.value)}
          />
        </div>

        {isLoading ? (
          <p>Carregando chaves...</p>
        ) : error ? (
          <p>Erro ao carregar chaves: {error.message}</p>
        ) : chavesFiltradas.length === 0 ? (
          <p>Nenhuma chave cadastrada ainda.</p>
        ) : (
          <div className='chaves-grid'>
            {chavesFiltradas.map((chave) => (
              <div key={chave.id} className='chave-card'>
                <div className='chave-top'>
                  <div>
                    <h4>{chave.codigo}</h4>
                    <p>{chave.localizacao}</p>
                  </div>
                  <span className={statusClass(chave.status)}>{chave.status}</span>
                </div>

                <div className='tags-row'>
                  <span className={tipoClass(chave.tipo)}>{traduzirTipo(chave.tipo)}</span>
                </div>

                {chave.foto_url ? (
                  <img className='chave-imagem' src={chave.foto_url} alt={chave.codigo} />
                ) : (
                  <div className='chave-sem-foto'>Sem foto</div>
                )}

                {chave.descricao ? (
                  <p className='descricao'>{chave.descricao}</p>
                ) : (
                  <p className='descricao muted'>Sem descrição</p>
                )}

                <div className='card-actions'>
                  <button
                    type='button'
                    className='danger-btn'
                    onClick={() => handleExcluir(chave.id, chave.codigo)}
                    disabled={excluirMutation.isPending}
                  >
                    Excluir
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}