import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
  bio: { type: String, maxlength: 200, default: '' },
  avatarUrl: { type: String, default: '' },
}, { timestamps: true });

userSchema.pre('save', async function () {
  if (this.isModified('password')) {
    this.password = await bcrypt.hash(this.password, 12);
  }
});

userSchema.set('toJSON', {
  transform(_, data) {
    delete data.password;
    delete data.__v;
    return data;
  },
});

export default mongoose.model('User', userSchema);
