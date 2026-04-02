import { Routes, Route, Navigate } from 'react-router-dom'
import Layout from '@/components/Layout'
import Dashboard from '@/pages/Dashboard'
import Historico from '@/pages/Historico'
import Registro from '@/pages/Registro'
import Entrega from '@/pages/Entrega'
import Relatorio from '@/pages/Relatorio'
import Suporte from '@/pages/Suporte'
import CadastroChaves from '@/pages/CadastroChaves'

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path='/' element={<Dashboard />} />
        <Route path='/historico' element={<Historico />} />
        <Route path='/registro' element={<Registro />} />
        <Route path='/entrega' element={<Entrega />} />
        <Route path='/relatorio' element={<Relatorio />} />
        <Route path='/suporte' element={<Suporte />} />
        <Route path='/cadastro-chaves' element={<CadastroChaves />} />
        <Route path='*' element={<Navigate to='/' replace />} />
      </Routes>
    </Layout>
  )
}
