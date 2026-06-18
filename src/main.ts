const canvas = document.getElementById('game') as HTMLCanvasElement
const ctx = canvas.getContext('2d')!

function resize() {
  canvas.width = window.innerWidth
  canvas.height = window.innerHeight
}
resize()
window.addEventListener('resize', resize)

// Input
const keys: Record<string, boolean> = {}
window.addEventListener('keydown', e => { keys[e.key.toLowerCase()] = true })
window.addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false })

// Player
const player = {
  x: window.innerWidth / 2,
  y: window.innerHeight / 2,
  speed: 0,
  maxSpeed: 280,
  accel: 1800,
  friction: 12,
  vx: 0,
  vy: 0,
  radius: 14,
}

// Game loop
let lastTime = performance.now()

function update(dt: number) {
  let ix = 0, iy = 0
  if (keys['w'] || keys['arrowup']) iy -= 1
  if (keys['s'] || keys['arrowdown']) iy += 1
  if (keys['a'] || keys['arrowleft']) ix -= 1
  if (keys['d'] || keys['arrowright']) ix += 1

  // Normalize diagonal
  const len = Math.sqrt(ix * ix + iy * iy)
  if (len > 0) {
    ix /= len
    iy /= len
    player.vx += ix * player.accel * dt
    player.vy += iy * player.accel * dt
  }

  // Friction
  player.vx *= Math.exp(-player.friction * dt)
  player.vy *= Math.exp(-player.friction * dt)

  // Clamp speed
  const speed = Math.sqrt(player.vx * player.vx + player.vy * player.vy)
  if (speed > player.maxSpeed) {
    player.vx = (player.vx / speed) * player.maxSpeed
    player.vy = (player.vy / speed) * player.maxSpeed
  }

  player.x += player.vx * dt
  player.y += player.vy * dt
}

function render() {
  ctx.fillStyle = '#111'
  ctx.fillRect(0, 0, canvas.width, canvas.height)

  // Player
  ctx.beginPath()
  ctx.arc(player.x, player.y, player.radius, 0, Math.PI * 2)
  ctx.fillStyle = '#4fc3f7'
  ctx.fill()

  // Direction indicator
  const speed = Math.sqrt(player.vx * player.vx + player.vy * player.vy)
  if (speed > 10) {
    const nx = player.vx / speed
    const ny = player.vy / speed
    ctx.beginPath()
    ctx.moveTo(player.x + nx * player.radius, player.y + ny * player.radius)
    ctx.lineTo(player.x + nx * (player.radius + 6), player.y + ny * (player.radius + 6))
    ctx.strokeStyle = '#fff'
    ctx.lineWidth = 2
    ctx.stroke()
  }
}

function loop(time: number) {
  const dt = Math.min((time - lastTime) / 1000, 0.05)
  lastTime = time
  update(dt)
  render()
  requestAnimationFrame(loop)
}

requestAnimationFrame(loop)
