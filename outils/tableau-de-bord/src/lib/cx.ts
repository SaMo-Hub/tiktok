/** Assemble des noms de classes en ignorant les valeurs vides. */
export function cx(...parties: (string | false | null | undefined)[]): string {
  return parties.filter(Boolean).join(" ");
}
