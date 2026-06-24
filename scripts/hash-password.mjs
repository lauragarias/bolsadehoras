// Genera el hash de una contraseña para guardarlo en Airtable o en .env.local
//
//   npm run hash -- "miContraseñaSegura"
//
// Copia el hash que imprime:
//   - Tu contraseña de admin  → variable ADMIN_PASSWORD_HASH en .env.local
//   - Contraseña de un cliente → campo passwordHashPortal de su ficha en Airtable
//
import bcrypt from "bcryptjs";

const password = process.argv[2];

if (!password) {
  console.error('\n  Uso:  npm run hash -- "tuContraseña"\n');
  process.exit(1);
}

const hash = bcrypt.hashSync(password, 10);
console.log("\n  Contraseña:", password);
console.log("  Hash:      ", hash, "\n");
