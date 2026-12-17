export type VendimiPranimit =
  | { rezultat: "mungon" }
  | { rezultat: "ndaluar" }
  | { rezultat: "ishte_pranuar" }
  | { rezultat: "plot" }
  | { rezultat: "vazhdo"; ndryshimiVendeve: -1 | 0 };

export function vleresoPranimin(input: {
  udhetimiEkziston: boolean;
  shoferId: string | null;
  shoferiAktualId: string;
  statusiKerkeses: "ne_pritje" | "pranuar" | "refuzuar" | null;
  vende: number;
}): VendimiPranimit;
