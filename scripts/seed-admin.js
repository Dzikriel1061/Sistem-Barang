const crypto = require('crypto')
const fs = require('fs')
const path = require('path')
const mysql = require('mysql2/promise')
const bcrypt = require('bcryptjs')

function loadEnv(filePath) {
  if (!fs.existsSync(filePath)) return {}
  const content = fs.readFileSync(filePath, 'utf8')
  return content
    .split(/\r?\n/)
    .filter(Boolean)
    .map((line) => line.trim())
    .filter((line) => !line.startsWith('#'))
    .reduce((env, line) => {
      const [key, ...rest] = line.split('=')
      env[key.trim()] = rest.join('=').trim()
      return env
    }, {})
}

async function main() {
  const envPath = path.join(__dirname, '..', '.env.local')
  const env = loadEnv(envPath)

  const connection = await mysql.createConnection({
    host: env.MYSQL_HOST || '127.0.0.1',
    port: Number(env.MYSQL_PORT || 3306),
    user: env.MYSQL_USER || 'root',
    password: env.MYSQL_PASSWORD || '',
    database: env.MYSQL_DATABASE || 'sistembarang2',
  })

  const email = env.ADMIN_EMAIL || 'admin@example.com'
  const password = env.ADMIN_PASSWORD || 'admin123'
  const username = env.ADMIN_USERNAME || 'admin'

  const [existing] = await connection.query('SELECT COUNT(*) AS count FROM users')
  const count = existing[0]?.count ?? 0
  if (count > 0) {
    console.log('Terdapat pengguna yang sudah ada. Skrip seed admin dibatalkan.')
    await connection.end()
    return
  }

  const passwordHash = await bcrypt.hash(password, 10)
  const userId = crypto.randomBytes(16).toString('hex')
  const profileId = crypto.randomBytes(16).toString('hex')

  await connection.execute('INSERT INTO users (id, email, password_hash) VALUES (?, ?, ?)', [userId, email.toLowerCase(), passwordHash])
  await connection.execute('INSERT INTO profiles (id, user_id, username, role) VALUES (?, ?, ?, ?)', [profileId, userId, username, 'admin'])
  await connection.end()

  console.log('Admin default berhasil dibuat:')
  console.log(`  email: ${email}`)
  console.log(`  password: ${password}`)
}

main().catch((error) => {
  console.error('Gagal membuat admin:', error)
  process.exit(1)
})
