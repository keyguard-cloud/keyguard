import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { criarSuporteComEmail } from '@/services/suporte'

export default function Suporte() {
  const [form, setForm] = useState({
    nome: '',
    email: '',
    assunto: '',
    mensagem: '',
  })

  const suporteMutation = useMutation({
    mutationFn: criarSuporteComEmail,
    onSuccess: () => {
      setForm({
        nome: '',
        email: '',
        assunto: '',
        mensagem: '',
      })
      alert('Mensagem de suporte enviada com sucesso!')
    },
    onError: (err) => {
      alert('Erro ao enviar suporte: ' + (err.message || 'erro desconhecido'))
    },
  })

  function atualizarCampo(campo, valor) {
    setForm((prev) => ({ ...prev, [campo]: valor }))
  }

  function handleSubmit(e) {
    e.preventDefault()

    if (!form.nome.trim()) {
      alert('Informe seu nome.')
      return
    }

    if (!form.email.trim()) {
      alert('Informe seu e-mail.')
      return
    }

    if (!form.assunto.trim()) {
      alert('Informe o assunto.')
      return
    }

    if (!form.mensagem.trim()) {
      alert('Informe a mensagem.')
      return
    }

    suporteMutation.mutate(form)
  }

  return (
    <div className='page'>
      <div className='page-header'>
        <h2>Suporte</h2>
        <p>Envie dúvidas, erros ou solicitações relacionadas ao sistema.</p>
      </div>

      <div className='form-card'>
        <h3>Nova mensagem de suporte</h3>

        <form onSubmit={handleSubmit} className='form-grid'>
          <div className='field'>
            <label>Nome</label>
            <input
              type='text'
              placeholder='Seu nome completo'
              value={form.nome}
              onChange={(e) => atualizarCampo('nome', e.target.value)}
            />
          </div>

          <div className='field'>
            <label>E-mail</label>
            <input
              type='email'
              placeholder='seuemail@exemplo.com'
              value={form.email}
              onChange={(e) => atualizarCampo('email', e.target.value)}
            />
          </div>

          <div className='field field-full'>
            <label>Assunto</label>
            <input
              type='text'
              placeholder='Ex: erro no cadastro, dúvida sobre uso'
              value={form.assunto}
              onChange={(e) => atualizarCampo('assunto', e.target.value)}
            />
          </div>

          <div className='field field-full'>
            <label>Mensagem</label>
            <textarea
              rows='5'
              placeholder='Descreva aqui o problema ou a dúvida'
              value={form.mensagem}
              onChange={(e) => atualizarCampo('mensagem', e.target.value)}
            />
          </div>

          <div className='field-actions'>
            <button
              type='submit'
              className='primary-btn'
              disabled={suporteMutation.isPending}
            >
              {suporteMutation.isPending ? 'Enviando...' : 'Enviar Mensagem'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}