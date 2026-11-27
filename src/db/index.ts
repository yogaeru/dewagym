import { drizzle } from 'drizzle-orm/mysql2'
import mysql from 'mysql2/promise'
import fs from 'fs'
import path from 'path'
import * as schema from './schema'
import { ensureDatabaseSchema } from './ensureSchema'

const socketPath = path.resolve(process.cwd(), '.mariadb_data/mariadb.sock')
const hasSocket = fs.existsSync(socketPath)

const dbUrl = process.env.DATABASE_URL || (hasSocket
  ? `mysql://root@localhost/dewagym?socketPath=${socketPath}`
  : 'mysql://root@127.0.0.1:3306/dewagym')

export const poolConnection = mysql.createPool({
  uri: dbUrl,
  waitForConnections: true,
  connectionLimit: 10,
  maxIdle: 10,
  idleTimeout: 60000,
  queueLimit: 0,
})

// Auto-initialize all required tables once before the first query executes
const rawQuery = poolConnection.query.bind(poolConnection)
const rawExecute = poolConnection.execute.bind(poolConnection)

let schemaInitialized = false
let schemaInitPromise: Promise<void> | null = null

export async function ensureDbReady(): Promise<void> {
  if (schemaInitialized) return
  if (!schemaInitPromise) {
    schemaInitPromise = ensureDatabaseSchema((sql) => rawQuery(sql))
      .then(() => {
        schemaInitialized = true
      })
      .catch((err) => {
        schemaInitPromise = null
        throw err
      })
  }
  return schemaInitPromise
}

poolConnection.query = (async (...args: Parameters<typeof rawQuery>) => {
  if (!schemaInitialized) {
    await ensureDbReady()
  }
  return (rawQuery as any)(...args)
}) as typeof poolConnection.query

poolConnection.execute = (async (...args: Parameters<typeof rawExecute>) => {
  if (!schemaInitialized) {
    await ensureDbReady()
  }
  return (rawExecute as any)(...args)
}) as typeof poolConnection.execute

export const db = drizzle(poolConnection, { schema, mode: 'default' })
export * from './schema'
