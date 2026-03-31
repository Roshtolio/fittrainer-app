import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { doc, getDoc } from 'firebase/firestore'
import { db } from '../firebase'

export default function WorkoutDetail() {
  const { workoutId } = useParams()
  const [workout, setWorkout] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    getDoc(doc(db, 'workouts', workoutId)).then(snap => {
      if (snap.exists()) setWorkout({ id: snap.id, ...snap.data() })
    })
  }, [workoutId])

  if (!workout) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <p className="text-gray-400 text-sm">Загрузка...</p>
    </div>
  )

  const setTypeLabel = { working: 'Рабочий', warmup: 'Разминка', failure: 'До отказа' }
  const setTypeColor = {
    working: 'bg-blue-50 text-blue-700',
    warmup: 'bg-gray-100 text-gray-500',
    failure: 'bg-red-50 text-red-600'
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-100 px-4 py-4 flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="text-gray-400 hover:text-gray-600 text-lg">
          ←
        </button>
        <div>
          <h1 className="text-base font-semibold text-gray-900">
            {workout.date?.toDate
              ? workout.date.toDate().toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })
              : 'Тренировка'}
          </h1>
          <p className="text-xs text-gray-400">{workout.exercises?.length} упражнений</p>
        </div>
      </div>

      <div className="p-4 space-y-4">
        {workout.exercises?.map((exercise, i) => (
          <div key={i} className="bg-white rounded-2xl border border-gray-100 p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-gray-900">{exercise.name}</h3>
              {exercise.maxWeight && (
                <span className="text-xs bg-amber-50 text-amber-700 rounded-lg px-2 py-1">
                  Макс: {exercise.maxWeight} кг
                </span>
              )}
            </div>

            <div className="space-y-2">
              <div className="grid grid-cols-3 gap-2 text-xs text-gray-400 px-1 mb-1">
                <span>Тип</span>
                <span className="text-center">Вес</span>
                <span className="text-center">Повторения</span>
              </div>
              {exercise.sets?.map((set, j) => (
                <div key={j} className="grid grid-cols-3 gap-2 items-center">
                  <span className={`text-xs rounded-lg px-2 py-1 text-center ${setTypeColor[set.type]}`}>
                    {setTypeLabel[set.type]}
                  </span>
                  <span className="text-sm text-gray-900 text-center font-medium">
                    {set.weight} кг
                  </span>
                  <span className="text-sm text-gray-900 text-center font-medium">
                    {set.reps} раз
                  </span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}