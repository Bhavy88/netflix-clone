import mongoose from 'mongoose';

const listItemSchema = new mongoose.Schema({
  id: { type: Number, required: true },
  title: { type: String },
  name: { type: String },
  poster_path: { type: String },
  backdrop_path: { type: String },
  media_type: { type: String, default: 'movie' },
  vote_average: { type: Number },
  release_date: { type: String },
});

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: 6,
    },
    myList: [listItemSchema],
  },
  {
    timestamps: true,
  }
);

const User = mongoose.model('User', userSchema);
export default User;
