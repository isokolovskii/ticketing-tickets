import request from 'supertest'

import { app } from '../../app'
import { Ticket } from '../../models'

it('Has a route handler listening to /api/tickets for POST request', async () => {
  const response = await request(app).post('/api/tickets').send({})

  expect(response.status).not.toEqual(404)
})

describe('Can only be accessed if user is signed in', () => {
  it('401 if not authorized', async () => {
    await request(app).post('/api/tickets').send({}).expect(401)
  })

  it('OK if authorized', async () => {
    const response = await request(app).post('/api/tickets').set('Cookie', global.signup()).send({})

    expect(response.status).not.toEqual(401)
  })
})

it('Returns an error if an invalid title is provided', async () => {
  await request(app)
    .post('/api/tickets')
    .set('Cookie', global.signup())
    .send({
      title: '',
      price: 10,
    })
    .expect(422)

  await request(app)
    .post('/api/tickets')
    .set('Cookie', global.signup())
    .send({
      price: 10,
    })
    .expect(422)
})

it('Returns an error if an invalid price is provided', async () => {
  await request(app)
    .post('/api/tickets')
    .set('Cookie', global.signup())
    .send({
      title: 'Title',
      price: -10,
    })
    .expect(422)

  await request(app)
    .post('/api/tickets')
    .set('Cookie', global.signup())
    .send({
      title: 'Title',
    })
    .expect(422)
})

it('Creates a ticket with valid inputs', async () => {
  let tickets = await Ticket.find({})
  expect(tickets.length).toEqual(0)

  await request(app)
    .post('/api/tickets')
    .set('Cookie', global.signup())
    .send({
      title: 'Title',
      price: 10,
    })
    .expect(201)

  tickets = await Ticket.find({})
  expect(tickets.length).toEqual(1)
  expect(tickets[0].price).toEqual(10)
  expect(tickets[0].title).toEqual('Title')
})
