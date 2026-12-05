#!/usr/bin/env node
/**
 * Build do portal estático para Cloudflare Workers Static Assets.
 *
 * Recria ./dist com uma lista explícita de arquivos públicos, sem copiar
 * a raiz do repositório e sem dependências externas.
 */
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(scriptDir, '..');
const distDir = path.join(projectRoot, 'dist');

const MAX_FILE_SIZE_BYTES = 25 * 1024 * 1024;

/** Arquivos e diretórios públicos permitidos no deploy. */
const PUBLIC_ENTRIES = [
  { type: 'file', from: 'index.html' },
  { type: 'file', from: 'style.css' },
  { type: 'dir', from: 'img' },
];

function assertSafeDistTarget() {
  if (path.basename(distDir) !== 'dist' || path.dirname(distDir) !== projectRoot) {
    throw new Error(`Destino de limpeza inválido: ${distDir}`);
  }
  if (distDir === projectRoot || distDir === path.parse(distDir).root) {
    throw new Error(`Recusando limpar diretório raiz: ${distDir}`);
  }
}

async function validateSources() {
  for (const entry of PUBLIC_ENTRIES) {
    const source = path.join(projectRoot, entry.from);
    let stats;
    try {
      stats = await fs.lstat(source);
    } catch {
      throw new Error(`Entrada pública ausente: ${entry.from}`);
    }
    if (entry.type === 'file' && !stats.isFile()) {
      throw new Error(`Esperado arquivo, encontrado outro tipo: ${entry.from}`);
    }
    if (entry.type === 'dir' && !stats.isDirectory()) {
      throw new Error(`Esperado diretório, encontrado outro tipo: ${entry.from}`);
    }
  }
}

async function prepareDist() {
  let existing = null;
  try {
    existing = await fs.lstat(distDir);
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
  if (existing && existing.isSymbolicLink()) {
    throw new Error(`Recusando limpar dist/ que é um link simbólico: ${distDir}`);
  }
  await fs.rm(distDir, { recursive: true, force: true });
  await fs.mkdir(distDir, { recursive: true });
}

async function copyFile(relativePath) {
  const source = path.join(projectRoot, relativePath);
  const target = path.join(distDir, relativePath);
  await fs.mkdir(path.dirname(target), { recursive: true });
  await fs.copyFile(source, target);
}

async function copyDirectory(relativeDir) {
  const sourceDir = path.join(projectRoot, relativeDir);
  const entries = await fs.readdir(sourceDir, { withFileTypes: true });
  for (const entry of entries) {
    // Ignora arquivos de controle do Git e outros artefatos ocultos.
    if (entry.name.startsWith('.')) continue;
    const childRelative = path.join(relativeDir, entry.name);
    if (entry.isDirectory()) {
      await copyDirectory(childRelative);
    } else if (entry.isFile()) {
      await copyFile(childRelative);
    } else {
      throw new Error(`Tipo de arquivo não suportado em recurso público: ${childRelative}`);
    }
  }
}

async function build() {
  assertSafeDistTarget();
  await validateSources();
  await prepareDist();

  for (const entry of PUBLIC_ENTRIES) {
    if (entry.type === 'file') {
      await copyFile(entry.from);
    } else {
      await copyDirectory(entry.from);
    }
  }
}

async function collectInventory(dir, base = dir) {
  const files = [];
  const entries = await fs.readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await collectInventory(fullPath, base)));
    } else if (entry.isFile()) {
      const stats = await fs.stat(fullPath);
      files.push({
        path: path.relative(base, fullPath).split(path.sep).join('/'),
        size: stats.size,
      });
    }
  }
  return files;
}

function formatBytes(bytes) {
  return `${bytes.toLocaleString('pt-BR')} bytes`;
}

async function report() {
  const files = (await collectInventory(distDir)).sort((a, b) =>
    a.path.localeCompare(b.path, 'pt-BR'),
  );
  const totalBytes = files.reduce((sum, file) => sum + file.size, 0);
  const largest = files.reduce(
    (max, file) => (file.size > max.size ? file : max),
    { path: '-', size: 0 },
  );

  console.log(`Build concluído em ${path.relative(projectRoot, distDir)}/`);
  console.log(`${files.length} arquivo(s), ${formatBytes(totalBytes)} no total.`);
  for (const file of files) {
    console.log(`  ${file.path} (${formatBytes(file.size)})`);
  }
  console.log(`Maior arquivo: ${largest.path} (${formatBytes(largest.size)}).`);

  if (largest.size > MAX_FILE_SIZE_BYTES) {
    throw new Error(
      `Arquivo excede o limite de 25 MiB do Cloudflare Workers: ${largest.path}`,
    );
  }
}

try {
  await build();
  await report();
} catch (error) {
  console.error(`Falha no build: ${error.message}`);
  process.exitCode = 1;
}
