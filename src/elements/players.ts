import { playerTable } from "../lib/table.ts";

export default playerTable({
  team: "both",
  stats: ["score", "goals", "assists", "saves"],
  header: true,
  onlyKnown: false,
});
