import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore'
import { db } from '../firebase'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

export default function Progress() {
  const { studentId } = useParams()
  const navigate = useNavigate()
  const [workouts, setWorkouts] = useState([])
  const [exercises, setExercises] = useState([])
  const [selected, setSelected] = useState(null)
  const [chartData, setChartData] = useState([])

  useEffect(() => {
    const q = query(
      collection(db, 'workouts'),
      where('studentId', '==', studentId),
      orderBy('date', 'asc')
    )
    getDocs(q).then(snap => {
      const data = snap.docs.map(d => ({ id: d.id, ...d.data() }))
      setWorkouts(data)

      const names = [...new Set(data.flatMap(w => w.exercises?.map(e => e.name) || []))]
      setExercises(names)
      if (names.length > 0) setSelected(names[0])
    })
  }, [studentId])

  useEffect(() => {
    if (!selected || workouts.length === 0) return

    const points = workouts
      .filter(w => w.exercises?.some(e => e.name === selected))
      .map(w => {
        const ex = w.exercises.find(e => e.name === selected)
        const workingSets = ex.sets?.filter(s => s.type === 'working') || []
        const maxWorking = workingSets.length > 0
          ? Math.max(...workingSets.map(s => s.weight))
          : 0
        return {
          date: w.date?.toDate
            ? w.date.toDate().toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })
            : '',
          'Рабочий вес': maxWorking,
          'Максимум': ex.maxWeight || null
        }
      })

    setChartData(points)
  }, [selected, workouts])

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-100 px-4 py-4 flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="text-gray-400 hover:text-gray-600 text-lg">
          ←
        </button>
        <div>
          <h1 className="text-base font-semibold text-gray-900">Прогресс</h1>
          <p className="text-xs text-gray-400">динамика по упражнениям</p>
        </div>
      </div>

      <div className="p-4">
        {exercises.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-100 p-6 text-center">
            <p className="text-gray-400 text-sm">Нет данных для отображения</p>
          </div>
        ) : (
          <>
            <div className="flex gap-2 flex-wrap mb-4">
              {exercises.map(name => (
                <button
                  key={name}
                  onClick={() => setSelected(name)}
                  className={`text-sm rounded-xl px-3 py-2 font-medium transition-colors ${
                    selected === name
                      ? 'bg-blue-600 text-white'
                      : 'bg-white border border-gray-200 text-gray-600 hover:border-blue-300'
                  }`}
                >
                  {name}
                </button>
              ))}
            </div>

            <div className="bg-white rounded-2xl border border-gray-100 p-4">
              <h2 className="text-sm font-semibold text-gray-900 mb-4">{selected}</h2>

              {chartData.length < 2 ? (
                <p className="text-gray-400 text-sm text-center py-8">
                  Нужно минимум 2 тренировки с этим упражнением
                </p>
              ) : (
                <ResponsiveContainer width="100%" height={240}>
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#9ca3af' }} />
                    <YAxis tick={{ fontSize: 11, fill: '#9ca3af' }} unit=" кг" />
                    <Tooltip
                      contentStyle={{ borderRadius: 12, border: '1px solid #e5e7eb', fontSize: 12 }}
                      formatter={(value, name) => [`${value} кг`, name]}
                    />
                    <Line
                      type="monotone"
                      dataKey="Рабочий вес"
                      stroke="#3b82f6"
                      strokeWidth={2}
                      dot={{ fill: '#3b82f6', r: 4 }}
                      activeDot={{ r: 6 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="Максимум"
                      stroke="#f59e0b"
                      strokeWidth={2}
                      strokeDasharray="5 5"
                      dot={{ fill: '#f59e0b', r: 4 }}
                      connectNulls
                    />
                  </LineChart>
                </ResponsiveContainer>
              )}

              <div className="flex gap-4 mt-3 justify-center">
                <div className="flex items-center gap-1.5">
                  <div className="w-3 h-0.5 bg-blue-500 rounded"></div>
                  <span className="text-xs text-gray-400">Рабочий вес</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-3 h-0.5 bg-amber-400 rounded"></div>
                  <span className="text-xs text-gray-400">Максимум</span>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}