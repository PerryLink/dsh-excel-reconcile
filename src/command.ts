import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { ingestToTable } from 'dsh-table-ingest/api'
import { parseYaml } from './shared/yaml.ts'
import { reconcile, ReconcileError, type ReconcileConfig } from './model.ts'
import { renderMarkdown } from './report.ts'

export const COMMAND_NAME = 'excel-reconcile'

interface CommandRegistryLike {
  register(def: {
    name: string
    description: string
    input?: { hint?: string }
    handler: (invocation: { rawInput: string; signal?: AbortSignal }) => Promise<{ kind: 'success' | 'error'; text: string }>
  }): (() => void) | void
}

function splitTokens(raw: string): string[] {
  const out: string[] = []
  let current = ''
  let quote: '"' | "'" | undefined
  for (const ch of raw.trim()) {
    if (quote !== undefined) {
      if (ch === quote) quote = undefined
      else current += ch
      continue
    }
    if (ch === '"' || ch === "'") {
      quote = ch
      continue
    }
    if (/\s/u.test(ch)) {
      if (current !== '') {
        out.push(current)
        current = ''
      }
      continue
    }
    current += ch
  }
  if (current !== '') out.push(current)
  return out
}

export function registerExcelReconcileCommand(ctx: { commands?: CommandRegistryLike }): (() => void) | undefined {
  if (!ctx.commands) return undefined
  const dispose = ctx.commands.register({
    name: COMMAND_NAME,
    description: '按主键对齐两份表格（.xlsx/.csv/.docx）并输出差异报告（不经过模型）',
    input: { hint: '<fileA> <fileB> <config.yml> [--json]' },
    async handler(invocation) {
      const parts = splitTokens(invocation.rawInput)
      const json = parts.includes('--json')
      const files = parts.filter((p) => !p.startsWith('--'))
      if (files.length !== 3) return { kind: 'error', text: '用法：/excel-reconcile <fileA> <fileB> <config.yml> [--json]' }
      try {
        const pathA = resolve(files[0]!)
        const pathB = resolve(files[1]!)
        const cfgPath = resolve(files[2]!)
        const cfg = parseYaml(await readFile(cfgPath, { encoding: 'utf8', signal: invocation.signal })) as ReconcileConfig
        if (cfg?.a?.table === undefined || cfg?.b?.table === undefined) {
          throw new ReconcileError('对账配置缺少 a.table 或 b.table')
        }
        const [bufA, bufB] = await Promise.all([
          readFile(pathA, { signal: invocation.signal }),
          readFile(pathB, { signal: invocation.signal }),
        ])
        const resA = ingestToTable(bufA, pathA)
        const resB = ingestToTable(bufB, pathB)
        if (!resA.ok || resA.table === undefined) throw new ReconcileError(`无法读取 ${pathA}：${resA.error ?? '未知原因'}`)
        if (!resB.ok || resB.table === undefined) throw new ReconcileError(`无法读取 ${pathB}：${resB.error ?? '未知原因'}`)
        const result = reconcile({ [cfg.a.table]: resA.table, [cfg.b.table]: resB.table }, cfg)
        const markdown = renderMarkdown(result, cfg, { a: pathA, b: pathB })
        return { kind: 'success', text: json ? JSON.stringify(result, null, 2) : markdown }
      } catch (error: unknown) {
        return { kind: 'error', text: error instanceof Error ? error.message : String(error) }
      }
    },
  })
  return typeof dispose === 'function' ? dispose : undefined
}
