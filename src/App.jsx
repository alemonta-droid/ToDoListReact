import { useState, useEffect } from 'react'

/* ========== 1. COSTANTI E CARICAMENTO ========== */
const CHIAVE = 'todo-tasks'
const CHIAVE_NOME = 'todo-nome'

// Es 5: caricamento resistente ai dati rotti
function caricaStato() {
  const testo = localStorage.getItem(CHIAVE)
  if (testo === null) return []

  try {
    const dati = JSON.parse(testo)
    return Array.isArray(dati) ? dati : []
  } catch (errore) {
    console.error('Dati salvati non validi, riparto da zero:', errore.message)
    return []
  }
}

/* ========== 2. COMPONENTE BENVENUTO (Es 7) ========== */
function Benvenuto() {
  const [nome, setNome] = useState(() => localStorage.getItem(CHIAVE_NOME) || '')
  const [campoNome, setCampoNome] = useState('')

  function salvaNome() {
    const valore = campoNome.trim()
    if (valore === '') return
    localStorage.setItem(CHIAVE_NOME, valore)
    setNome(valore)
  }

  if (nome) {
    return <p>Bentornato, {nome}</p>
  }

  return (
    <div>
      <input
        placeholder="Come ti chiami?"
        value={campoNome}
        onChange={(e) => setCampoNome(e.target.value)}
      />
      <button onClick={salvaNome}>Salva</button>
    </div>
  )
}

/* ========== 3. APP ========== */
function App() {
  // STATO: lo legge da localStorage solo al primo avvio
  const [tasks, setTasks] = useState(caricaStato)
  const [testo, setTesto] = useState('')

  // PERSISTENZA (Es 4): ogni volta che tasks cambia, salvo.
  // Il "render" lo fa React da solo.
  useEffect(() => {
    localStorage.setItem(CHIAVE, JSON.stringify(tasks))
  }, [tasks])

  /* ---------- AZIONI ---------- */
  function addTask(e) {
    e.preventDefault()
    const pulito = testo.trim()
    setTesto('')
    if (pulito === '') return
    setTasks([...tasks, { id: Date.now(), title: pulito, completed: false }])
  }

  function toggleTask(id) {
    setTasks(tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t))
  }

  function deleteTask(id) {
    setTasks(tasks.filter(t => t.id !== id))
  }

  // Es 9
  function deleteCompletati() {
    if (!confirm('Elimino tutti i task completati?')) return
    setTasks(tasks.filter(t => !t.completed))
  }

  /* ---------- VALORI DERIVATI (Es 2 e Es 8) ---------- */
  const totali = tasks.length
  const completati = tasks.filter(t => t.completed).length
  const daFare = totali - completati

  let messaggio
  if (totali === 0) {
    messaggio = 'Non hai task. Buona giornata.'
  } else if (daFare === 0) {
    messaggio = 'Fatto tutto. Complimenti.'
  } else {
    messaggio = `Ti restano ${daFare} task su ${totali}.`
  }

  /* ---------- VIEW ---------- */
  return (
    <>
      <h1>I miei task</h1>

      <Benvenuto />

      <form onSubmit={addTask}>
        <input
          type="text"
          placeholder="Scrivi qui un task..."
          autoComplete="off"
          value={testo}
          onChange={(e) => setTesto(e.target.value)}
        />
        <button type="submit">Aggiungi</button>
      </form>

      <ul>
        {tasks.map(t => (
          <li key={t.id}>
            <span
              className={t.completed ? 'fatto' : ''}
              onClick={() => toggleTask(t.id)}
            >
              {t.title}
            </span>
            <button onClick={() => deleteTask(t.id)}>×</button>
          </li>
        ))}
      </ul>

      <p>Totali: {totali} · Completati: {completati} · Da fare: {daFare}</p>
      <p>{messaggio}</p>

      {/* Es 9: il pulsante compare solo se c'è almeno un completato */}
      {completati > 0 && (
        <div>
          <button onClick={deleteCompletati}>
            Elimina completati ({completati})
          </button>
        </div>
      )}
    </>
  )
}

export default App