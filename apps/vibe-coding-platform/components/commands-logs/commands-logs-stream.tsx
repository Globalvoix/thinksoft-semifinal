'use client'

import { useEffect, useMemo, useRef } from 'react'
import { useSandboxStore } from '@/app/state'
import stripAnsi from 'strip-ansi'
import z from 'zod/v3'

type StreamingCommandLogs = Record<
  string,
  Awaited<ReturnType<typeof getCommandLogs>>
>

export function CommandLogsStream() {
  const sandboxId = useSandboxStore((state) => state.sandboxId)
  const commands = useSandboxStore((state) => state.commands)
  const addLog = useSandboxStore((state) => state.addLog)
  const upsertCommand = useSandboxStore((state) => state.upsertCommand)

  const ref = useRef<StreamingCommandLogs>({})
  const prevSandboxId = useRef<string | undefined>(undefined)

  // Only re-run the effect when the SET of pending command IDs changes,
  // NOT on every log line (which would update `commands` on every addLog call
  // and cause maximum-update-depth errors from the rapid setState cascade).
  const pendingCommandKey = useMemo(
    () =>
      commands
        .filter((c) => typeof c.exitCode === 'undefined')
        .map((c) => c.cmdId)
        .join(','),
    [commands]
  )

  const commandsRef = useRef(commands)
  commandsRef.current = commands

  useEffect(() => {
    if (sandboxId !== prevSandboxId.current) {
      prevSandboxId.current = sandboxId
      ref.current = {}
    }

    if (sandboxId) {
      for (const command of commandsRef.current.filter(
        (command) => typeof command.exitCode === 'undefined'
      )) {
        if (!ref.current[command.cmdId]) {
          const iterator = getCommandLogs(sandboxId, command.cmdId)
          ref.current[command.cmdId] = iterator
          const currentSandboxId = sandboxId
          ;(async () => {
            for await (const log of iterator) {
              addLog({
                sandboxId: currentSandboxId,
                cmdId: command.cmdId,
                log: log,
              })
            }

            const log = await getCommand(currentSandboxId, command.cmdId)
            upsertCommand({
              sandboxId: log.sandboxId,
              cmdId: log.cmdId,
              exitCode: log.exitCode ?? 0,
              command: command.command,
              args: command.args,
            })
          })()
        }
      }
    }
    // addLog and upsertCommand are stable Zustand actions — intentionally omitted.
    // commandsRef.current is a ref — not a dependency.
    // pendingCommandKey re-runs this only when command IDs change, not on every log.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sandboxId, pendingCommandKey])

  return null
}

const logSchema = z.object({
  data: z.string(),
  stream: z.enum(['stdout', 'stderr']),
  timestamp: z.number(),
})

async function* getCommandLogs(sandboxId: string, cmdId: string) {
  const response = await fetch(
    `/api/sandboxes/${sandboxId}/cmds/${cmdId}/logs`,
    { headers: { 'Content-Type': 'application/json' } }
  )

  const reader = response.body!.getReader()
  const decoder = new TextDecoder()
  let line = ''
  while (true) {
    const { done, value } = await reader.read()
    if (done) break

    line += decoder.decode(value, { stream: true })
    const lines = line.split('\n')
    for (let i = 0; i < lines.length - 1; i++) {
      if (lines[i]) {
        const logEntry = JSON.parse(lines[i])
        const parsed = logSchema.parse(logEntry)
        yield {
          data: stripAnsi(parsed.data),
          stream: parsed.stream,
          timestamp: parsed.timestamp,
        }
      }
    }
    line = lines[lines.length - 1]
  }
}

const cmdSchema = z.object({
  sandboxId: z.string(),
  cmdId: z.string(),
  startedAt: z.number(),
  exitCode: z.number().optional(),
})

async function getCommand(sandboxId: string, cmdId: string) {
  const response = await fetch(`/api/sandboxes/${sandboxId}/cmds/${cmdId}`)
  const json = await response.json()
  return cmdSchema.parse(json)
}
