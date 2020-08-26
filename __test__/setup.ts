import { MongoMemoryServer } from 'mongodb-memory-server'
import mongoose from 'mongoose'
import jwt from 'jsonwebtoken'

declare global {
  namespace NodeJS {
    interface Global {
      signup(): string[]
    }
  }
}

let mongo: MongoMemoryServer
beforeAll(async () => {
  process.env.JWT_KEY = 'test_jwt_key'

  mongo = new MongoMemoryServer()
  const mongoUri = await mongo.getUri()

  await mongoose.connect(mongoUri, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
})

beforeEach(async () => {
  const collections = await mongoose.connection.db.collections()

  for (const collection of collections) {
    await collection.deleteMany({})
  }
})

afterAll(async () => {
  await mongo.stop()
  await mongoose.connection.close()
})

global.signup = () => {
  // Build a JWT payload { id, email }
  const payload = {
    id: '1',
    email: 'test@email.dev',
  }

  // Create the JWT
  const token = jwt.sign(payload, process.env.JWT_KEY!)

  // Build session Object { jwt: MY_JWT }
  const session = { jwt: token }

  // Turn that sessio nin JSON
  const sessionJSON = JSON.stringify(session)

  // Encode JSON as base64
  const encodedSession = Buffer.from(sessionJSON).toString('base64')

  // Return a string that the cookie with the encoded data
  return [`express:sess=${encodedSession}`]
}
