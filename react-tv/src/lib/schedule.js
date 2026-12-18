import { isYoutubeLiveSource } from './media.js'

const channelScheduleCache = new WeakMap()

export function isValidInterval(startsAt, endsAt) {
  const start = new Date(startsAt).getTime()
  const end = new Date(endsAt).getTime()
  return Number.isFinite(start) && Number.isFinite(end) && end > start
}

export function getPlaybackResumeOffset(resume, channelId, source, programId) {
  if (
    resume?.channelId !== channelId
    || resume?.source !== source
    || resume?.programId !== programId
    || !Number.isFinite(resume?.positionSeconds)
    || resume.positionSeconds < 0
  ) return null
  return resume.positionSeconds
}

export function hasScheduleConflict(candidate, programs) {
  if (!isValidInterval(candidate.starts_at, candidate.ends_at)) return true
  const candidateStart = new Date(candidate.starts_at).getTime()
  const candidateEnd = new Date(candidate.ends_at).getTime()
  return programs.some((program) => {
    if (program.id === candidate.id || program.channel_id !== candidate.channel_id) return false
    return candidateStart < new Date(program.ends_at).getTime() && candidateEnd > new Date(program.starts_at).getTime()
  })
}

export function getChannelSchedule(channelId, programs, now = new Date()) {
  const nowTime = new Date(now).getTime()
  let schedulesByChannel = channelScheduleCache.get(programs)
  if (!schedulesByChannel) {
    schedulesByChannel = new Map()
    for (const item of programs) {
      const entries = schedulesByChannel.get(item.channel_id) || []
      entries.push(item)
      schedulesByChannel.set(item.channel_id, entries)
    }
    for (const entries of schedulesByChannel.values()) entries.sort((a, b) => new Date(a.starts_at) - new Date(b.starts_at))
    channelScheduleCache.set(programs, schedulesByChannel)
  }
  const schedule = schedulesByChannel.get(channelId) || []
  let low = 0
  let high = schedule.length
  while (low < high) {
    const middle = Math.floor((low + high) / 2)
    if (new Date(schedule[middle].starts_at).getTime() <= nowTime) low = middle + 1
    else high = middle
  }
  const currentCandidate = schedule[low - 1]
  const current = currentCandidate && new Date(currentCandidate.ends_at).getTime() > nowTime ? currentCandidate : null
  const next = schedule[low] || null
  return { current, next, schedule }
}

export function buildBroadcastSchedule(channels, programs, now = new Date(), daysBefore = 2, daysAfter = 14) {
  const from = new Date(now)
  from.setUTCHours(0, 0, 0, 0)
  from.setUTCDate(from.getUTCDate() - daysBefore)
  const until = new Date(now)
  until.setUTCHours(0, 0, 0, 0)
  until.setUTCDate(until.getUTCDate() + daysAfter + 1)

  // Repeat the published video queue after its last item. These rows are
  // derived at runtime, so the guide and every viewer share the same cycle
  // without inserting duplicate rows into Supabase.
  const repeatedPrograms = []
  for (const channel of channels) {
    const queue = programs
      .filter((program) => program.channel_id === channel.id && program.video_source && !isYoutubeLiveSource(program.video_source))
      .sort((a, b) => new Date(a.starts_at) - new Date(b.starts_at))
    if (!queue.length) continue

    let cursor = Math.max(...programs
      .filter((program) => program.channel_id === channel.id)
      .map((program) => new Date(program.ends_at).getTime()))
    const durations = queue.map((program) => new Date(program.ends_at).getTime() - new Date(program.starts_at).getTime())
    if (!Number.isFinite(cursor) || cursor >= until.getTime() || durations.some((duration) => !Number.isFinite(duration) || duration <= 0)) continue

    const cycleDuration = durations.reduce((total, duration) => total + duration, 0)
    let cycle = 1
    const nowTime = new Date(now).getTime()
    if (cursor < nowTime && cycleDuration > 0) {
      const skippedCycles = Math.max(0, Math.floor((nowTime - cursor) / cycleDuration) - 1)
      cursor += skippedCycles * cycleDuration
      cycle += skippedCycles
    }
    let repeatCount = 0
    while (cursor < until.getTime() && repeatCount < 10000) {
      for (let index = 0; index < queue.length && cursor < until.getTime(); index += 1) {
        const original = queue[index]
        const end = cursor + durations[index]
        repeatedPrograms.push({
          ...original,
          id: `repeat:${channel.id}:${cycle}:${original.id}`,
          starts_at: new Date(cursor).toISOString(),
          ends_at: new Date(end).toISOString(),
          is_repeat: true,
          repeat_cycle: cycle,
        })
        cursor = end
        repeatCount += 1
      }
      cycle += 1
    }
  }

  const continuityPrograms = []
  for (const channel of channels) {
    if (!channel.fallback_video_source) continue
    const channelPrograms = [...programs, ...repeatedPrograms]
      .filter((program) => program.channel_id === channel.id)
      .map((program) => ({ start: new Date(program.starts_at).getTime(), end: new Date(program.ends_at).getTime() }))
      .filter((program) => Number.isFinite(program.start) && Number.isFinite(program.end) && program.end > from.getTime() && program.start < until.getTime())
      .sort((a, b) => a.start - b.start)

    for (let dayStart = from.getTime(); dayStart < until.getTime(); dayStart += 86400000) {
      const dayEnd = dayStart + 86400000
      const dayPrograms = channelPrograms.filter((program) => program.start < dayEnd && program.end > dayStart)
      let cursor = dayStart
      const addContinuity = (start, end) => {
        if (end <= start) return
        continuityPrograms.push({
          id: `continuity:${channel.id}:${start}`,
          channel_id: channel.id,
          title: `Emisión continua · ${channel.name}`,
          description: 'Señal de continuidad en bucle entre programas.',
          video_source: channel.fallback_video_source,
          starts_at: new Date(start).toISOString(),
          ends_at: new Date(end).toISOString(),
          is_fallback: true,
        })
      }

      for (const program of dayPrograms) {
        const programStart = Math.max(dayStart, program.start)
        const programEnd = Math.min(dayEnd, program.end)
        if (programStart > cursor) addContinuity(cursor, programStart)
        cursor = Math.max(cursor, programEnd)
      }
      if (cursor < dayEnd) addContinuity(cursor, dayEnd)
    }
  }

  return [...programs, ...repeatedPrograms, ...continuityPrograms].sort((a, b) => new Date(a.starts_at) - new Date(b.starts_at))
}

export function getEventStatus(event, now = new Date()) {
  if (event.status === 'cancelled') return 'cancelled'
  const current = new Date(now).getTime()
  const start = new Date(event.starts_at).getTime()
  const end = event.ends_at ? new Date(event.ends_at).getTime() : null
  if (Number.isFinite(end) && current >= end) return 'finished'
  if (current >= start && (!end || current < end)) return 'live'
  return 'scheduled'
}

export function formatDateTime(value, timezone = 'Europe/Madrid', withDate = true) {
  if (!value) return 'Por definir'
  return new Intl.DateTimeFormat('es-ES', {
    dateStyle: withDate ? 'medium' : undefined,
    timeStyle: 'short',
    timeZone: timezone,
  }).format(new Date(value))
}

export function toLocalInput(value) {
  if (!value) return ''
  const date = new Date(value)
  const offset = date.getTimezoneOffset() * 60000
  return new Date(date.getTime() - offset).toISOString().slice(0, 16)
}
