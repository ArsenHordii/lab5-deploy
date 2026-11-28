import mongoose from 'mongoose'

// Завдання належить конкретному користувачу (owner) — інші користувачі його не бачать
const taskSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true, minlength: 3, maxlength: 120 },
    subject: { type: String, required: true, trim: true, maxlength: 80 },
    description: { type: String, trim: true, maxlength: 1000, default: '' },
    deadline: { type: Date, required: true },
    priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
    status: { type: String, enum: ['todo', 'in_progress', 'done'], default: 'todo' },
  },
  { timestamps: true, versionKey: false },
)

taskSchema.index({ owner: 1, deadline: 1 })

export default mongoose.model('Task', taskSchema)
