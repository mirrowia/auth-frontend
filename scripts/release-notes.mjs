#!/usr/bin/env node
/**
 * Versiones y novedades del producto (frontend + backend con la misma versión).
 *
 *   pnpm release patch|minor|major
 *     Sube la versión en package.json, ../backend/build.gradle y
 *     src/app/core/app-version.ts, y agrega al principio de
 *     release-notes.json un borrador con los commits de los dos repos
 *     desde la versión anterior. Todos los cambios quedan con
 *     "visible": false: vos elegís cuáles se muestran.
 *
 *   pnpm release:publicar
 *     Valida release-notes.json y genera la migración repetible de Flyway
 *     ../backend/src/main/resources/db/migration/R__release_notes.sql
 *     solo con los cambios "visible": true. Al desplegar el backend, Flyway
 *     la vuelve a ejecutar si cambió y las novedades quedan en la base,
 *     expuestas en GET /api/release-notes.
 *     Ejecutarlo después de editar las notas y antes de hacer commit.
 *
 * release-notes.json (raíz del repo) es el archivo que se edita a mano:
 * {
 *   "aplicacion": "PAGO_PROVEEDORES",
 *   "versiones": [
 *     {
 *       "version": "1.1.0",
 *       "fecha": "2026-12-18",
 *       "cambios": [
 *         { "tipo": "nuevo", "texto": "…", "visible": true }
 *       ]
 *     }
 *   ]
 * }
 * tipo: "nuevo" | "mejora" | "correccion"
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const FRONTEND_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const BACKEND_DIR = resolve(FRONTEND_DIR, '..', 'backend');

const NOTES_FILE = join(FRONTEND_DIR, 'release-notes.json');
const SQL_FILE = join(BACKEND_DIR, 'src', 'main', 'resources', 'db', 'migration', 'R__release_notes.sql');
const PACKAGE_FILE = join(FRONTEND_DIR, 'package.json');
const VERSION_TS_FILE = join(FRONTEND_DIR, 'src', 'app', 'core', 'app-version.ts');
const GRADLE_FILE = join(BACKEND_DIR, 'build.gradle');

const TIPOS = ['nuevo', 'mejora', 'correccion'];
const SEMVER = /^(\d+)\.(\d+)\.(\d+)$/;

// ------------------------------------------------------------------
// Utilidades
// ------------------------------------------------------------------

function fail(message) {
  console.error(`\n✖ ${message}\n`);
  process.exit(1);
}

function readJson(file) {
  try {
    return JSON.parse(readFileSync(file, 'utf8'));
  } catch (error) {
    fail(`No se pudo leer ${file}: ${error.message}`);
  }
}

function writeJson(file, data) {
  writeFileSync(file, JSON.stringify(data, null, 2) + '\n', 'utf8');
}

function parseVersion(version) {
  const match = SEMVER.exec(version ?? '');
  if (!match) fail(`Versión inválida: "${version}". Se espera X.Y.Z.`);
  return match.slice(1).map(Number);
}

function compareVersions(a, b) {
  const va = parseVersion(a);
  const vb = parseVersion(b);
  for (let i = 0; i < 3; i++) {
    if (va[i] !== vb[i]) return va[i] - vb[i];
  }
  return 0;
}

function bump(version, kind) {
  const [major, minor, patch] = parseVersion(version);
  switch (kind) {
    case 'major':
      return `${major + 1}.0.0`;
    case 'minor':
      return `${major}.${minor + 1}.0`;
    case 'patch':
      return `${major}.${minor}.${patch + 1}`;
    default:
      fail('Indicá el tipo de versión: pnpm release patch | minor | major');
  }
}

function today() {
  const now = new Date();
  const pad = n => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

function git(cwd, args) {
  return execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
}

function tagExists(cwd, tag) {
  try {
    git(cwd, ['rev-parse', '--verify', '--quiet', `refs/tags/${tag}`]);
    return true;
  } catch {
    return false;
  }
}

/** Commits (sin merges) desde la versión anterior: desde su tag si existe, si no desde su fecha. */
function commitsSince(cwd, previous) {
  if (!existsSync(join(cwd, '.git'))) return [];

  const range = tagExists(cwd, `v${previous.version}`)
    ? [`v${previous.version}..HEAD`]
    : [`--since=${previous.fecha}T00:00:00`];

  try {
    return git(cwd, ['log', '--no-merges', '--pretty=format:%s', ...range])
      .split('\n')
      .map(line => line.trim())
      .filter(Boolean);
  } catch {
    return [];
  }
}

function guessType(subject) {
  const text = subject.toLowerCase();
  if (/^(fix|corre|arregl|soluci)/.test(text)) return 'correccion';
  if (/^(feat|nuev|agreg|incorpor|alta)/.test(text)) return 'nuevo';
  return 'mejora';
}

// ------------------------------------------------------------------
// Validación y publicación
// ------------------------------------------------------------------

function validate(notes) {
  if (!notes.aplicacion) fail('release-notes.json: falta "aplicacion".');
  if (!Array.isArray(notes.versiones) || notes.versiones.length === 0) {
    fail('release-notes.json: "versiones" debe tener al menos una versión.');
  }

  notes.versiones.forEach((entry, index) => {
    parseVersion(entry.version);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(entry.fecha ?? '')) {
      fail(`Versión ${entry.version}: "fecha" debe tener el formato AAAA-MM-DD.`);
    }
    if (!Array.isArray(entry.cambios)) fail(`Versión ${entry.version}: falta "cambios".`);

    entry.cambios.forEach(cambio => {
      if (!TIPOS.includes(cambio.tipo)) {
        fail(`Versión ${entry.version}: tipo "${cambio.tipo}" inválido (${TIPOS.join(', ')}).`);
      }
      if (typeof cambio.texto !== 'string' || !cambio.texto.trim()) {
        fail(`Versión ${entry.version}: hay un cambio sin "texto".`);
      }
      if (typeof cambio.visible !== 'boolean') {
        fail(`Versión ${entry.version}: "visible" debe ser true o false en "${cambio.texto}".`);
      }
    });

    const next = notes.versiones[index + 1];
    if (next && compareVersions(entry.version, next.version) <= 0) {
      fail('release-notes.json: las versiones deben estar ordenadas de la más nueva a la más vieja.');
    }
  });

  const packageVersion = readJson(PACKAGE_FILE).version;
  if (notes.versiones[0].version !== packageVersion) {
    fail(
      `La última versión de release-notes.json (${notes.versiones[0].version}) ` +
        `no coincide con package.json (${packageVersion}).`,
    );
  }
}

function sqlString(value) {
  return `'${String(value).replace(/'/g, "''")}'`;
}

function buildSql(notes) {
  const lines = [
    '-- Generado por scripts/release-notes.mjs (pnpm release:publicar) en el frontend.',
    '-- No editar a mano: editar release-notes.json y volver a publicar.',
    '--',
    '-- Migración repetible: Flyway la vuelve a ejecutar cada vez que cambia.',
    '-- Reemplaza todas las novedades por las versiones y cambios visibles.',
    '',
    'DELETE FROM release_change;',
    'DELETE FROM release_version;',
    '',
    'INSERT INTO release_version (version, fecha) VALUES',
    notes.versiones.map(entry => `    (${sqlString(entry.version)}, DATE ${sqlString(entry.fecha)})`).join(',\n') + ';',
  ];

  const cambios = notes.versiones.flatMap(entry =>
    entry.cambios
      .filter(cambio => cambio.visible)
      .map((cambio, index) =>
        `    (${sqlString(entry.version)}, ${index + 1}, ${sqlString(cambio.tipo)}, ${sqlString(cambio.texto.trim())})`,
      ),
  );

  if (cambios.length > 0) {
    lines.push('', 'INSERT INTO release_change (version, orden, tipo, texto) VALUES', cambios.join(',\n') + ';');
  }

  return lines.join('\n') + '\n';
}

function publish(notes) {
  validate(notes);

  if (!existsSync(dirname(SQL_FILE))) {
    fail(`No se encontró ${dirname(SQL_FILE)}: el backend debe estar en ../backend.`);
  }

  writeFileSync(SQL_FILE, buildSql(notes), 'utf8');
  writeVersionTs(notes.versiones[0].version);

  const visibles = notes.versiones[0].cambios.filter(cambio => cambio.visible).length;
  console.log(
    `✔ ../backend/.../R__release_notes.sql actualizado (v${notes.versiones[0].version}: ` +
      `${visibles} cambio${visibles === 1 ? '' : 's'} visible${visibles === 1 ? '' : 's'}).`,
  );
}

// ------------------------------------------------------------------
// Versiones en los archivos de cada proyecto
// ------------------------------------------------------------------

function writeVersionTs(version) {
  writeFileSync(
    VERSION_TS_FILE,
    `// Generado por scripts/release-notes.mjs (pnpm release). No editar a mano.\n` +
      `export const APP_VERSION = '${version}';\n`,
    'utf8',
  );
}

function setPackageVersion(version) {
  const text = readFileSync(PACKAGE_FILE, 'utf8');
  const updated = text.replace(/("version"\s*:\s*")[^"]*(")/, `$1${version}$2`);
  if (updated === text && !text.includes(`"version": "${version}"`)) {
    fail('No se encontró "version" en package.json.');
  }
  writeFileSync(PACKAGE_FILE, updated, 'utf8');
}

function setGradleVersion(version) {
  if (!existsSync(GRADLE_FILE)) {
    console.warn(`⚠ No se encontró ${GRADLE_FILE}: no se actualizó la versión del backend.`);
    return false;
  }
  const text = readFileSync(GRADLE_FILE, 'utf8');
  const pattern = /^(version\s*=\s*['"])[^'"]*(['"])/m;
  if (!pattern.test(text)) fail('No se encontró "version = ..." en build.gradle.');
  writeFileSync(GRADLE_FILE, text.replace(pattern, `$1${version}$2`), 'utf8');
  return true;
}

// ------------------------------------------------------------------
// Comandos
// ------------------------------------------------------------------

function nuevaVersion(kind) {
  const notes = readJson(NOTES_FILE);
  validate(notes);

  const previous = notes.versiones[0];
  const version = bump(previous.version, kind);

  const commits = [
    ...commitsSince(FRONTEND_DIR, previous).map(texto => ({ texto, origen: 'frontend' })),
    ...commitsSince(BACKEND_DIR, previous).map(texto => ({ texto, origen: 'backend' })),
  ];

  notes.versiones.unshift({
    version,
    fecha: today(),
    cambios: commits.map(({ texto, origen }) => ({
      tipo: guessType(texto),
      texto,
      visible: false,
      origen,
    })),
  });

  setPackageVersion(version);
  const gradleUpdated = setGradleVersion(version);
  writeJson(NOTES_FILE, notes);
  publish(notes);

  console.log(`
✔ ${notes.aplicacion}: ${previous.version} → ${version}
  - package.json${gradleUpdated ? ', ../backend/build.gradle' : ''} y src/app/core/app-version.ts
  - release-notes.json: ${commits.length} commit${commits.length === 1 ? '' : 's'} cargado${commits.length === 1 ? '' : 's'} como borrador ("visible": false)

Próximos pasos:
  1. Editá release-notes.json: poné "visible": true en lo que quieras mostrar,
     reescribí los textos para el usuario y borrá lo que no sirva.
  2. pnpm release:publicar
  3. Commit en frontend y backend, y después el tag en los dos repos:
       git tag v${version}
`);
}

const [command, arg] = process.argv.slice(2);

switch (command) {
  case 'nueva':
    nuevaVersion(arg);
    break;
  case 'publicar':
    publish(readJson(NOTES_FILE));
    break;
  default:
    fail('Uso: pnpm release patch|minor|major  |  pnpm release:publicar');
}
