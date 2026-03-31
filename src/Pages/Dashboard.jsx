import { useEffect, useState } from 'react'
import { auth, db } from '../firebase'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import { doc, getDoc, setDoc, collection, query, where, getDocs, updateDoc, orderBy } from 'firebase/firestore'
import { useNavigate } from 'react-router-dom'

export default function Dashboard() {
  const [user, setUser] = useState(null)
  const [uid, setUid] = useState(null)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (!currentUser) {
        setLoading(false)
        navigate('/')
        return
      }
      setUid(currentUser.uid)
      const snap = await getDoc(doc(db, 'users', currentUser.uid))
      if (snap.exists()) setUser(snap.data())
      setLoading(false)
    })
    return () => unsubscribe()
  }, [])

  const handleLogout = async () => {
    await signOut(auth)
    navigate('/')
  }

  if (loading) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <p className="text-gray-400 text-sm">Загрузка...</p>
    </div>
  )

  if (!user) return null

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-100 px-4 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold text-gray-900">FitTrainer</h1>
          <p className="text-xs text-gray-400">
            {user.role === 'trainer' ? 'Тренер' : 'Ученик'} · {user.name}
          </p>
        </div>
        <button onClick={handleLogout} className="text-sm text-gray-400 hover:text-gray-600">
          Выйти
        </button>
      </div>
      <div className="p-4">
        {user.role === 'trainer'
          ? <TrainerDashboard uid={uid} />
          : <StudentDashboard uid={uid} />}
      </div>
    </div>
  )
}

function TrainerDashboard({ uid }) {
  const [students, setStudents] = useState([])
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState(null)
  const [loading, setLoading] = useState(false)
  const [showInvite, setShowInvite] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    console.log('StudentDashboard uid:', uid)
    if (!uid) return
    const q = query(collection(db, 'invites'), where('trainerId', '==', uid), where('status', '==', 'accepted'))
    getDocs(q).then(async (result) => {
      const list = await Promise.all(result.docs.map(async (d) => {
        const studentDoc = await getDoc(doc(db, 'users', d.data().studentId))
        return { id: d.data().studentId, ...studentDoc.data() }
      }))
      setStudents(list)
    })
  }, [uid])

  const sendInvite = async () => {
    if (!email) return
    setLoading(true)
    setStatus(null)
    try {
      const q = query(collection(db, 'users'), where('email', '==', email), where('role', '==', 'student'))
      const result = await getDocs(q)
      if (result.empty) {
        setStatus({ error: 'Ученик с таким email не найден. Попросите его сначала зарегистрироваться.' })
        setLoading(false)
        return
      }
      const studentDoc = result.docs[0]
      await setDoc(doc(db, 'invites', `${uid}_${studentDoc.id}`), {
        trainerId: uid,
        studentId: studentDoc.id,
        status: 'pending',
        createdAt: new Date()
      })
      setStatus({ success: `Запрос отправлен ученику ${studentDoc.data().name}` })
      setEmail('')
    } catch (err) {
      setStatus({ error: 'Ошибка: ' + err.message })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-base font-semibold text-gray-900">Мои ученики</h2>
        <button
          onClick={() => setShowInvite(!showInvite)}
          className="text-sm bg-blue-600 text-white rounded-xl px-4 py-2 hover:bg-blue-700 transition-colors"
        >
          + Пригласить
        </button>
      </div>

      {showInvite && (
        <div className="bg-white rounded-2xl border border-gray-100 p-4 mb-4">
          <p className="text-xs text-gray-400 mb-3">Ученик должен сначала зарегистрироваться в приложении</p>
          <input
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="Email ученика"
            className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 mb-3"
          />
          {status?.error && <p className="text-red-500 text-xs mb-3">{status.error}</p>}
          {status?.success && <p className="text-green-600 text-xs mb-3">{status.success}</p>}
          <button
            onClick={sendInvite}
            disabled={loading || !email}
            className="w-full bg-blue-600 text-white rounded-xl py-3 text-sm font-medium hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            {loading ? 'Отправляем...' : 'Отправить запрос'}
          </button>
        </div>
      )}

      {students.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-6 text-center">
          <p className="text-gray-400 text-sm">У вас пока нет учеников</p>
        </div>
      ) : (
        <div className="space-y-3">
          {students.map(student => (
            <div
              key={student.id}
              onClick={() => navigate(`/student/${student.id}`)}
              className="bg-white rounded-2xl border border-gray-100 p-4 flex items-center justify-between cursor-pointer hover:border-blue-200 hover:shadow-sm transition-all"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-medium text-sm">
                  {student.name?.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">{student.name}</p>
                  <p className="text-xs text-gray-400">{student.email}</p>
                </div>
              </div>
              <span className="text-gray-300 text-lg">›</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function StudentDashboard({ uid }) {
  const [workouts, setWorkouts] = useState([])
  const [invites, setInvites] = useState([])
  const navigate = useNavigate()

  useEffect(() => {
    if (!uid) return

    const q = query(
      collection(db, 'invites'),
      where('studentId', '==', uid),
      where('status', '==', 'pending')
    )
    getDocs(q).then(async (result) => {
      const list = await Promise.all(result.docs.map(async (d) => {
        const trainer = await getDoc(doc(db, 'users', d.data().trainerId))
        return { id: d.id, ...d.data(), trainerName: trainer.data()?.name }
      }))
      setInvites(list)
    })

    const wq = query(
      collection(db, 'workouts'),
      where('studentId', '==', uid),
      orderBy('date', 'desc')
    )
    getDocs(wq).then(snap => {
      setWorkouts(snap.docs.map(d => ({ id: d.id, ...d.data() })))
    })
  }, [uid])

  const acceptInvite = async (invite) => {
    await updateDoc(doc(db, 'invites', invite.id), { status: 'accepted' })
    await updateDoc(doc(db, 'users', uid), { trainerId: invite.trainerId })
    setInvites(prev => prev.filter(i => i.id !== invite.id))
  }

  return (
    <div>
      {invites.length > 0 && (
        <div className="mb-4 space-y-3">
          {invites.map(invite => (
            <div key={invite.id} className="bg-blue-50 border border-blue-100 rounded-2xl p-4 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-900">Запрос от тренера</p>
                <p className="text-xs text-gray-500">{invite.trainerName}</p>
              </div>
              <button
                onClick={() => acceptInvite(invite)}
                className="bg-blue-600 text-white rounded-xl px-4 py-2 text-sm font-medium hover:bg-blue-700 transition-colors"
              >
                Принять
              </button>
            </div>
          ))}
        </div>
      )}

      <h2 className="text-base font-semibold text-gray-900 mb-4">Мои тренировки</h2>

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
  )
}
