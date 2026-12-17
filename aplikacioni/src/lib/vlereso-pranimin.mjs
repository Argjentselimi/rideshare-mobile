export function vleresoPranimin({
  udhetimiEkziston,
  shoferId,
  shoferiAktualId,
  statusiKerkeses,
  vende,
}) {
  if (!udhetimiEkziston) return { rezultat: "mungon" };
  if (shoferId !== shoferiAktualId) return { rezultat: "ndaluar" };
  if (statusiKerkeses === null) return { rezultat: "mungon" };
  if (statusiKerkeses === "pranuar") return { rezultat: "ishte_pranuar" };

  const ndryshimiVendeve =
    statusiKerkeses === "ne_pritje" && Number(vende) > 0 ? -1 : 0;

  if (statusiKerkeses === "ne_pritje" && Number(vende) < 1) {
    return { rezultat: "plot" };
  }

  return { rezultat: "vazhdo", ndryshimiVendeve };
}
