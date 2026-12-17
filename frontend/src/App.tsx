import { Route, Routes } from 'react-router'
import { BookingPage } from './pages/BookingPage.tsx'
import { HomePage } from './pages/HomePage.tsx'

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/book" element={<BookingPage />} />
    </Routes>
  )
}

export default App
