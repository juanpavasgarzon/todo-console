import type { ParsedArgs } from "../args.parser.ts";
import type { GetStatsUseCase } from "../../../application/use-cases/get-stats.use-case.ts";
import { renderStats } from "../../display/renderer.ts";
import { c } from "../../display/colors.ts";

/**
 * CLI command that displays an aggregated statistics panel.
 *
 * Delegates to {@link GetStatsUseCase} to compute totals and per-priority
 * breakdowns, then delegates to {@link renderStats} for display.
 *
 * @example
 * ```bash
 * deno task todo stats
 * # Todo Statistics
 * # ───────────────
 * #   Progress  ████████░░░░░░░░░░░░░░░░ 40% (2/5)
 * #   high    2/2 done
 * #   medium  0/2 done
 * #   low     0/1 done
 * ```
 */
export class StatsCommand {
  readonly help = `
${c.bold}${c.cyan}stats${c.reset} — Show a statistics panel

${c.bold}Usage:${c.reset}
  deno task todo stats
`;

  /** @param useCase - Use case instance injected at composition root. */
  constructor(private readonly useCase: GetStatsUseCase) {}

  /**
   * Executes the stats command.
   *
   * The `_args` parameter is unused because this command takes no options,
   * but it satisfies the {@link CliCommand} interface contract.
   *
   * @param _args - Parsed CLI arguments (unused).
   */
  execute(_args: ParsedArgs): void {
    renderStats(this.useCase.execute());
  }
}
