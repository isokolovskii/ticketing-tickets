import mongoose from 'mongoose'

import { app } from './app'

const bootstrap = async () => {
  if (!process.env.JWT_KEY) {
    throw new Error('JWT_KEY must be defined')
  }

  try {
    await mongoose.connect('mongodb://tickets-db-service:27017/tickets', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      useCreateIndex: true,
    })
    console.log('Connected to MongoDB')
  } catch (err) {
    console.error(err)
  } finally {
    app.listen(3000, () => {
      console.log('Listening on port 3000!')
    })
  }
}

bootstrap()
