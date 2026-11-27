import mysql from 'mysql2/promise'
import fs from 'fs'
import path from 'path'
import { ensureDatabaseSchema } from './ensureSchema'

function loadEnvDatabaseUrl(): string | undefined {
  if (process.env.DATABASE_URL) return process.env.DATABASE_URL
  const envPath = path.resolve(process.cwd(), '.env')
  if (fs.existsSync(envPath)) {
    const content = fs.readFileSync(envPath, 'utf-8')
    const match = content.match(/^DATABASE_URL=(.+)$/m)
    if (match) return match[1].trim().replace(/^["']|["']$/g, '')
  }
  return undefined
}

async function runMigration() {
  console.log('🚀 Running database migrations for Dewa Gym...')

  const envUrl = loadEnvDatabaseUrl()
  const socketPath = path.resolve(process.cwd(), '.mariadb_data/mariadb.sock')
  const hasSocket = fs.existsSync(socketPath)

  let conn: mysql.Connection
  if (envUrl) {
    const parsed = new URL(envUrl)
    const dbName = parsed.pathname.replace(/^\//, '') || 'dewagym'
    // Connect without database first so CREATE DATABASE IF NOT EXISTS works
    const baseUrl = new URL(envUrl)
    baseUrl.pathname = '/'
    try {
      conn = await mysql.createConnection(baseUrl.toString())
      await conn.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`)
      await conn.query(`USE \`${dbName}\`;`)
    } catch {
      // Fallback: user might only have privileges on the target DB
      conn = await mysql.createConnection(envUrl)
    }
  } else {
    const connConfig: mysql.ConnectionOptions = hasSocket
      ? { user: 'root', socketPath }
      : { host: '127.0.0.1', port: 3306, user: 'root' }
    conn = await mysql.createConnection(connConfig)
    await conn.query('CREATE DATABASE IF NOT EXISTS dewagym CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;')
    await conn.query('USE dewagym;')
  }

  try {
    await ensureDatabaseSchema((sql) => conn.query(sql))
    console.log('✅ All MariaDB tables created or verified successfully!')
  } finally {
    await conn.end()
  }
}

runMigration().catch((err) => {
  console.error('❌ Migration failed:', err)
  process.exit(1)
})
