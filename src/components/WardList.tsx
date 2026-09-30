import { wards } from "@/data/wards";

export function WardList() {
  return (
    <ul>
      {wards.map((w) => (
        <li key={w.id}>{w.name}: no data yet</li>
      ))}
    </ul>
  );
}
