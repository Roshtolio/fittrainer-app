import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { collection, addDoc } from 'firebase/firestore'
import { auth, db } from '../firebase'

export default function NewWorkout() {
  const { studentId } = useParams()
  const navigate = useNavigate()
  const [exercises, setExercises] = useState([])
  const [showAddExercise, setShowAddExercise] = useState(false)
  const [newExerciseName, setNewExerciseName] = useState('')
  const [saving, setSaving] = useState(false)

  const addExercise = () => {
    if (!newExerciseName.trim()) return
    setExercises(prev => [...prev, {
      id: Date.now(),
      name: newExerciseName.trim(),
      maxWeight: '',
      sets: [{ weight: '', reps: '', type: 'working' }]
    }])
    setNewExerciseName('')
    setShowAddExercise(false)
  }

  const addSet = (exerciseId) => {
    setExercises(prev => prev.map(ex =>
      ex.id === exerciseId
        ? { ...ex, sets: [...ex.sets, { weight: '', reps: '', type: 'working' }] }
        : ex
    ))
  }

  const updateSet = (exerciseId, setIndex, field, value) => {
    setExercises(prev => prev.map(ex =>
      ex.id === exerciseId
        ? { ...ex, sets: ex.sets.map((s, i) => i === setIndex ? { ...s, [field]: value } : s) }
        : ex
    ))
  }

  const updateMaxWeight = (exerciseId, value) => {
    setExercises(prev => prev.map(ex =>
      ex.id === exerciseId ? { ...ex, maxWeight: value } : ex
    ))
  }

  const removeSet = (exerciseId, setIndex) => {
    setExercises(prev => prev.map(ex =>
      ex.id === exerciseId
        ? { ...ex, sets: ex.sets.filter((_, i) => i !== setIndex) }
        : ex
    ))
  }

  const saveWorkout = async () => {
    if (exercises.length === 0) return
    setSaving(true)
    try {
      await addDoc(collection(db, 'workouts'), {
        studentId,
        trainerId: auth.currentUser.uid,
        date: new Date(),
        status: 'completed',
        exercises: exercises.map(ex => ({
          name: ex.name,
          maxWeight: ex.maxWeight ? Number(ex.maxWeight) : null,
          sets: ex.sets.map(s => ({
            weight: Number(s.weight),
            reps: Number(s.reps),
            type: s.type
          }))
        }))
      })
      navigate(`/student/${studentId}`)
    } catch (err) {
      alert('Ошибка сохранения: ' + err.message)
    } finally {
      setSaving(false)
    }
  }

  const setTypeLabel = { working: 'Рабочий', warmup: 'Разминка', failure: 'До отказа' }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-100 px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="text-gray-400 hover:text-gray-600 text-lg">←</button>
          <h1 className="text-base font-semibold text-gray-900">Тренировка</h1>
        </div>
        <button
          onClick={saveWorkout}
          disabled={saving || exercises.length === 0}
          className="bg-blue-600 text-white rounded-xl px-4 py-2 text-sm font-medium hover:bg-blue-700 transition-colors disabled:opacity-50"
        >
          {saving ? 'Сохраняем...' : 'Завершить'}
        </button>
      </div>

      <div className="p-4 space-y-4">
        {exercises.map(exercise => (
          <div key={exercise.id} className="bg-white rounded-2xl border border-gray-100 p-4">
            <h3 className="text-sm font-semibold text-gray-900 mb-3">{exercise.name}</h3>

            <div className="mb-3">
              <label className="text-xs text-gray-400 block mb-1">Максимальный вес (кг) — необязательно</label>
              <input
                type="number"
                value={exercise.maxWeight}
                onChange={e => updateMaxWeight(exercise.id, e.target.value)}
                placeholder="Например: 100"
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="space-y-2 mb-3">
              <div className="grid grid-cols-4 gap-2 text-xs text-gray-400 px-1">
                <span>Тип</span>
                <span>Кг</span>
                <span>Повт.</span>
                <span></span>
              </div>
              {exercise.sets.map((set, setIndex) => (
                <div key={setIndex} className="grid grid-cols-4 gap-2 items-center">
                  <select
                    value={set.type}
                    onChange={e => updateSet(exercise.id, setIndex, 'type', e.target.value)}
                    className="border border-gray-200 rounded-lg px-2 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="warmup">Разминка</option>
                    <option value="working">Рабочий</option>
                    <option value="failure">До отказа</option>
                  </select>
                  <input
                    type="number"
                    value={set.weight}
                    onChange={e => updateSet(exercise.id, setIndex, 'weight', e.target.value)}
                    placeholder="80"
                    className="border border-gray-200 rounded-lg px-2 py-2 text-sm text-center focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <input
                    type="number"
                    value={set.reps}
                    onChange={e => updateSet(exercise.id, setIndex, 'reps', e.target.value)}
                    placeholder="10"
                    className="border border-gray-200 rounded-lg px-2 py-2 text-sm text-center focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <button
                    onClick={() => removeSet(exercise.id, setIndex)}
                    className="text-gray-300 hover:text-red-400 text-lg text-center transition-colors"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>

            <button
              onClick={() => addSet(exercise.id)}
              className="w-full border border-dashed border-gray-200 rounded-xl py-2 text-xs text-gray-400 hover:border-blue-300 hover:text-blue-500 transition-colors"
            >
              + Добавить подход
            </button>
          </div>
        ))}

        {showAddExercise ? (
          <div className="bg-white rounded-2xl border border-gray-100 p-4">
            <p className="text-sm font-medium text-gray-700 mb-3">Название упражнения</p>
            <input
              type="text"
              value={newExerciseName}
              onChange={e => setNewExerciseName(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && addExercise()}
              placeholder="Например: Жим лёжа"
              autoFocus
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 mb-3"
            />
            <div className="flex gap-2">
              <button
                onClick={addExercise}
                className="flex-1 bg-blue-600 text-white rounded-xl py-2 text-sm font-medium hover:bg-blue-700 transition-colors"
              >
                Добавить
              </button>
              <button
                onClick={() => setShowAddExercise(false)}
                className="flex-1 border border-gray-200 text-gray-500 rounded-xl py-2 text-sm hover:bg-gray-50 transition-colors"
              >
                Отмена
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => setShowAddExercise(true)}
            className="w-full bg-white border border-dashed border-gray-300 rounded-2xl py-4 text-sm text-gray-400 hover:border-blue-400 hover:text-blue-500 transition-colors"
          >
            + Добавить упражнение
          </button>
        )}
      </div>
    </div>
  )
}