import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { doc, getDoc, collection, query, where, getDocs, orderBy } from 'firebase/firestore'
import { db } from '../firebase'

export default function StudentProfile() {
  const { studentId } = useParams()
  const [student, setStudent] = useState(null)
  const [workouts, setWorkouts] = useState([])
  const navigate = useNavigate()

  useEffect(() => {
    getDoc(doc(db, 'users', studentId)).then(snap => {
      if (snap.exists()) setStudent(snap.data())
    })

    const q = query(
      collection(db, 'workouts'),
      where('studentId', '==', studentId),
      orderBy('date', 'desc')
    )
    getDocs(q).then(snap => {
      setWorkouts(snap.docs.map(d => ({ id: d.id, ...d.data() })))
    }).catch(err => {
      console.error('ошибка запроса:', err)
    })
  }, [studentId])

  if (!student) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <p className="text-gray-400 text-sm">Загрузка...</p>
    </div>
  )

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-100 px-4 py-4 flex items-center gap-3">
        <button onClick={() => navigate('/dashboard')} className="text-gray-400 hover:text-gray-600 text-lg">
          ←
        </button>
        <div>
          <h1 className="text-base font-semibold text-gray-900">{student.name}</h1>
          <p className="text-xs text-gray-400">Профиль ученика</p>
        </div>
      </div>

      <div className="p-4 space-y-3">
        <button
          onClick={() => navigate(`/workout/new/${studentId}`)}
          className="w-full bg-blue-600 text-white rounded-2xl py-4 text-sm font-medium hover:bg-blue-700 transition-colors"
        >
          Начать тренировку
        </button>

        <button
          onClick={() => navigate(`/progress/${studentId}`)}
          className="w-full bg-white border border-gray-200 text-gray-700 rounded-2xl py-4 text-sm font-medium hover:border-blue-300 transition-colors"
        >
          График прогресса
        </button>

        <h2 className="text-base font-semibold text-gray-900 pt-2">История тренировок</h2>

        {workouts.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-100 p-6 text-center">
            <p className="text-gray-400 text-sm">Тренировок пока нет</p>
          </div>
        ) : (
          <div className="space-y-3">
            {workouts.map(workout => (
              <div
                key={workout.id}
                onClick={() => navigate(`/workout/${workout.id}`)}
                className="bg-white rounded-2xl border border-gray-100 p-4 cursor-pointer hover:border-blue-200 transition-all"
              >
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm font-medium text-gray-900">
                    {workout.date?.toDate
                      ? workout.date.toDate().toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })
                      : 'Дата неизвестна'}
                  </p>
                  <span className="text-xs text-gray-400">{workout.exercises?.length} упр.</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {workout.exercises?.map((ex, i) => (
                    <span key={i} className="text-xs bg-gray-100 text-gray-600 rounded-lg px-2 py-1">
                      {ex.name}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}