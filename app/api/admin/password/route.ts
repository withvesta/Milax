import { NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'

const CONFIG_PATH = path.join(process.cwd(), 'lib', 'admin-config.json')

function getStoredPassword(): string {
  try {
    if (fs.existsSync(CONFIG_PATH)) {
      const data = fs.readFileSync(CONFIG_PATH, 'utf-8')
      const config = JSON.parse(data)
      if (config && typeof config.password === 'string') {
        return config.password
      }
    }
  } catch (err) {
    console.error('Error reading admin password config:', err)
  }
  return 'MalixKK' // Default fallback password
}

export async function GET() {
  const password = getStoredPassword()
  return NextResponse.json({ password })
}

export async function POST(request: Request) {
  try {
    const { password } = await request.json()
    if (!password || typeof password !== 'string' || password.trim() === '') {
      return NextResponse.json(
        { success: false, message: 'Invalid password' },
        { status: 400 }
      )
    }

    const dir = path.dirname(CONFIG_PATH)
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true })
    }

    fs.writeFileSync(CONFIG_PATH, JSON.stringify({ password: password.trim() }, null, 2), 'utf-8')

    return NextResponse.json({ success: true, message: 'Password updated successfully' })
  } catch (err: any) {
    console.error('Error writing admin password config:', err)
    return NextResponse.json(
      { success: false, message: err.message || 'Server error updating password' },
      { status: 500 }
    )
  }
}
