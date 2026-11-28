// Заповнення бази демонстраційними даними: npm run seed
// Демо-акаунт (лише для локальної розробки): demo@example.com / Demo12345
import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'
import { config } from '../server/config.js'
import User from '../server/models/User.js'
import Task from '../server/models/Task.js'

await mongoose.connect(config.mongoUrl)
await Promise.all([User.deleteMany({}), Task.deleteMany({}), mongoose.connection.collection('sessions').deleteMany({})])

const user = await User.create({
  name: 'Арсен Гордій',
  email: 'demo@example.com',
  passwordHash: await bcrypt.hash('Demo12345', config.bcryptRounds),
  group: 'ІП-23-2',
  about: 'Студент спеціальності «Інженерія програмного забезпечення»',
})

const day = (n) => new Date(Date.now() + n * 864e5)
const tasks = [
  { title: 'Звіт до ЛР №5 «Хмарні сервіси та деплоймент»', subject: 'Web-додатки', deadline: day(3), priority: 'high', status: 'in_progress', description: 'Render, MongoDB Atlas, змінні середовища, моніторинг' },
  { title: 'Інтеграція з AI-сервісом (ЛР №6)', subject: 'Web-додатки', deadline: day(14), priority: 'medium' },
  { title: 'Нормалізація схеми бази даних', subject: 'Бази даних', deadline: day(6), priority: 'medium' },
  { title: 'Модульні тести для сервісу авторизації', subject: 'Якість ПЗ', deadline: day(-1), priority: 'high', description: 'Покрити тестами реєстрацію та вхід' },
  { title: 'Аналіз загроз OWASP Top 10', subject: 'Безпека ПЗ', deadline: day(9), priority: 'low' },
  { title: 'Діаграма компонентів системи', subject: 'Архітектура ПЗ', deadline: day(-4), priority: 'medium', status: 'done' },
]
await Task.insertMany(tasks.map((t) => ({ ...t, owner: user._id })))

console.log(`Створено користувача ${user.email} та ${tasks.length} завдань`)
await mongoose.disconnect()
