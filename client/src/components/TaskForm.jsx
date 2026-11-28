import { useEffect, useState } from 'react'
import { api } from '../api.js'
import { local } from '../storage.js'
import { useForm } from '../useForm.js'
import { validateTask } from '../validation.js'
import { SUBJECTS } from '../constants.js'
import { Field } from './Field.jsx'

const EMPTY = { title: '', subject: '', description: '', deadline: '', priority: 'medium' }

// Форма нового завдання. Введені дані автоматично зберігаються як чернетка в localStorage,
// тож після перезавантаження сторінки або випадкового закриття вкладки нічого не втрачається.
export default function TaskForm({ onCreated }) {
  const draft = local.get('taskDraft')
  const f = useForm(draft ?? EMPTY, validateTask)
  const [restored, setRestored] = useState(Boolean(draft))
  const [savedAt, setSavedAt] = useState(null)
  const [message, setMessage] = useState('')

  useEffect(() => {
    const isEmpty = Object.entries(f.values).every(([k, v]) => v === EMPTY[k])
    local.set('taskDraft', isEmpty ? null : f.values)
    if (!isEmpty) setSavedAt(new Date())
  }, [f.values])

  async function submit(e) {
    e.preventDefault()
    setMessage('')
    if (!f.check()) return
    try {
      const task = await api('/tasks', { method: 'POST', body: f.values })
      f.setValues(EMPTY)
      local.remove('taskDraft')
      setRestored(false)
      setSavedAt(null)
      onCreated(task)
    } catch (err) {
      f.setErrors(err.fieldErrors ?? {})
      setMessage(err.message)
    }
  }

  function clear() {
    f.setValues(EMPTY)
    f.setErrors({})
    setRestored(false)
  }

  return (
    <form className="panel task-form" onSubmit={submit} noValidate>
      <h2>Нове завдання</h2>
      {restored && <p className="notice">Відновлено незбережену чернетку з localStorage</p>}
      <Field label="Назва" error={f.error('title')}>
        <input maxLength={120} placeholder="Напр. Звіт до ЛР №5" {...f.field('title')} />
      </Field>
      <Field label="Дисципліна" error={f.error('subject')}>
        <select {...f.field('subject')}>
          <option value="">— оберіть —</option>
          {SUBJECTS.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </Field>
      <div className="row">
        <Field label="Дедлайн" error={f.error('deadline')}>
          <input type="date" {...f.field('deadline')} />
        </Field>
        <Field label="Пріоритет">
          <select {...f.field('priority')}>
            <option value="low">Низький</option>
            <option value="medium">Середній</option>
            <option value="high">Високий</option>
          </select>
        </Field>
      </div>
      <Field label="Опис" error={f.error('description')} hint={`${f.values.description.length}/1000`}>
        <textarea rows={3} maxLength={1000} {...f.field('description')} />
      </Field>
      {message && <p className="alert">{message}</p>}
      <div className="form-actions">
        <small className="muted">{savedAt ? `Чернетку збережено о ${savedAt.toLocaleTimeString('uk-UA')}` : ''}</small>
        <button type="button" className="ghost" onClick={clear}>Очистити</button>
        <button className="primary">Додати</button>
      </div>
    </form>
  )
}
