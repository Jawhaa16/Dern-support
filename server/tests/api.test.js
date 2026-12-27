const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const testDatabase = path.resolve(__dirname, '../../database/test-api.db');
process.env.DATABASE_PATH = testDatabase;
process.env.JWT_SECRET = 'test-secret-for-local-verification';
process.env.CLIENT_URL = 'http://localhost:5173';

const app = require('../server');
const { db } = require('../config/db');
const request = require('supertest');

test.after(() => {
  db.close();
  [testDatabase, `${testDatabase}-wal`, `${testDatabase}-shm`].forEach((file) => {
    if (fs.existsSync(file)) fs.unlinkSync(file);
  });
});

test('health verifies SQLite connection', async () => {
  const response = await request(app).get('/api/health');
  assert.equal(response.status, 200);
  assert.equal(response.body.database, 'SQLite');
  assert.equal(response.body.databaseConnected, true);
});

test('individual registration and login work', async () => {
  const agent = request.agent(app);
  const register = await agent.post('/api/auth/register').set('Origin','http://localhost:5173').send({
    customerType:'individual', fullName:'Test Customer', email:'test.customer@dern.test', phone:'+976 9000 0001', password:'Demo123!', confirmPassword:'Demo123!' 
  });
  assert.equal(register.status, 201);

  const csrf = register.headers['x-csrf-token'];
  const wrongLogin = await agent.post('/api/auth/login').set('Origin','http://localhost:5173').set('X-CSRF-Token',csrf||'').send({ email:'test.customer@dern.test', password:'wrong-password' });
  assert.equal(wrongLogin.status, 401);

  const login = await agent.post('/api/auth/login').set('Origin','http://localhost:5173').set('X-CSRF-Token',csrf||'').send({ email:'test.customer@dern.test', password:'Demo123!' });
  assert.equal(login.status, 200);
  assert.equal(login.body.data.role, 'individual');

  const me = await agent.get('/api/auth/me');
  assert.equal(me.status, 200);
  assert.equal(me.body.data.email, 'test.customer@dern.test');
});

test('customer can create a support request owned by their account', async () => {
  const agent = request.agent(app);
  const login = await agent.post('/api/auth/login').set('Origin','http://localhost:5173').send({ email:'test.customer@dern.test', password:'Demo123!' });
  const csrf = login.headers['x-csrf-token'];
  const created = await agent.post('/api/requests').set('Origin','http://localhost:5173').set('X-CSRF-Token',csrf||'').send({
    deviceType:'Laptop', manufacturer:'Dell', model:'Latitude 7440', operatingSystem:'Windows 11',
    problemCategory:'Hardware Failure', problemDescription:'Computer freezes when opening files', troubleshootingSteps:'Restarted and checked cables',
    serviceMethod:'branch_dropoff', branch:'Central Ulaanbaatar Branch', district:'Sukhbaatar', priority:'Medium'
  });
  assert.equal(created.status, 201);
  assert.match(created.body.data.requestNumber, /^DS-\d+$/);

  const list = await agent.get('/api/requests');
  assert.equal(list.status, 200);
  assert.equal(list.body.data.length, 1);
});

test('parts and public knowledge routes return valid responses', async () => {
  const parts = await request(app).get('/api/parts');
  assert.equal(parts.status, 401);

  const articles = await request(app).get('/api/articles');
  assert.equal(articles.status, 200);
  assert.ok(Array.isArray(articles.body.data));
});
