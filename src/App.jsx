import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import StudentProfile from './pages/StudentProfile'
import NewWorkout from './pages/NewWorkout'
import WorkoutDetail from './pages/WorkoutDetail'
import Progress from './pages/Progress'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/student/:studentId" element={<StudentProfile />} />
        <Route path="/workout/new/:studentId" element={<NewWorkout />} />
        <Route path="/workout/:workoutId" element={<WorkoutDetail />} />
        <Route path="/progress/:studentId" element={<Progress />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App