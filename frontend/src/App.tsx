import './App.css'
import { Route, Routes } from 'react-router-dom'
import Login from './pages/Login'
import Signup from './pages/Signup'
import NoteEditor from './pages/NoteEditor'
import NotesList from './pages/NotesList'
import Navbar from './components/Navbar'
import MyNote from './pages/MyNote'

function App() {
    return (
        <div className="p-6 max-w-3xl mx-auto">
            <Navbar />

            <main>
                <Routes>
                    <Route path="/" element={<NotesList />} />
                    <Route path="/mynote" element={<MyNote />} />
                    <Route path="/note/:id" element={<NoteEditor />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/signup" element={<Signup />} />
                </Routes>
            </main>
        </div>
    )
}

export default App
