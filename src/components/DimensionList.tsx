import { dimensions } from "@/data/dimensions";

export function DimensionList({ comingSoon }: { comingSoon: string }) {
  return (
    <ol>
      {dimensions.map((d) => (
        <li key={d.id}>
          <span>{d.number}</span> <strong>{d.name}</strong>{" "}
          <span>{d.description || comingSoon}</span>
        </li>
      ))}
    </ol>
  );
}
