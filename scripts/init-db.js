const fs = require('fs')
const path = require('path')
const mysql = require('mysql2/promise')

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
    multipleStatements: true,
  })

  const schemaPath = path.join(__dirname, '..', 'db', 'schema.sql')
  const schema = fs.readFileSync(schemaPath, 'utf8')

  console.log('Menjalankan schema database...')
  await connection.query(schema)
  await connection.end()

  console.log('Database dan tabel berhasil dibuat.')
}

main().catch((error) => {
  console.error('Gagal inisialisasi database:', error)
  process.exit(1)
})
