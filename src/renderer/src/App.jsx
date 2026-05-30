import { HashRouter, Route, Routes } from 'react-router-dom'

function App() {
  return (
    <>
      <HashRouter>
        <Routes>
          <Route path='/' element={
            <h1>olla seja bem vindo</h1>
          } />
          <Route path='*' element={
            <h1>404 pagina nao encontrada</h1>
          } />
        </Routes>
      </HashRouter>
    </>
  )
}

export default App
