const requirements = [
  ["SUPABASE_URL", (value) => /^https:\/\/.+/.test(value), "must be an HTTPS URL"],
  ["SUPABASE_SERVICE_ROLE_KEY", (value) => value.length >= 20, "must be present"],
  [
    "SUPABASE_PUBLISHABLE_KEY|SUPABASE_ANON_KEY",
    () => {
      const value = process.env.SUPABASE_PUBLISHABLE_KEY ?? process.env.SUPABASE_ANON_KEY ?? "";
      return value.length >= 20;
    },
    "one public database key must be present",
  ],
  ["ADMIN_PASSKEY", (value) => value.length >= 20, "must contain at least 20 characters"],
];

const failures = [];
for (const [name, validate, explanation] of requirements) {
  const value = name.includes("|") ? "" : (process.env[name] ?? "").trim();
  if (!validate(value)) failures.push(`${name}: ${explanation}`);
}

if (failures.length) {
  console.error("Production environment is not ready:\n- " + failures.join("\n- "));
  process.exit(1);
}

console.log("Production environment names and minimum passkey length are valid.");
