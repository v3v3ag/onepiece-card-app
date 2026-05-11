/* eslint-disable no-console */
// 공식 사이트에 HEAD 요청으로 존재하는 카드 이미지를 발견해 data/cards.json 으로 저장합니다.
// 사용: `node scripts/discover-cards.mjs`

import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT_PATH = resolve(__dirname, '..', 'data', 'cards.json');

const IMAGE_BASE = 'https://www.onepiece-cardgame.com/images/cardlist/card';
const PARALLEL_SUFFIXES = ['', '_p1', '_p2', '_p3', '_p4', '_p5'];
const CONCURRENCY = 24;

/**
 * @param {string} prefix
 * @param {number} maxIndex   최대 인덱스 (1..maxIndex)
 * @param {number} digits     번호 패딩 (3 = "001")
 * @param {number} stopAfterMissing  base 카드가 연속 미존재일 때 끊는 임계
 */
const SETS = [
  ...range(1, 15).map((n) => ({ id: `OP${pad(n, 2)}`, maxIndex: 160, digits: 3, stopAfterMissing: 6 })),
  ...range(1, 30).map((n) => ({ id: `ST${pad(n, 2)}`, maxIndex: 80, digits: 3, stopAfterMissing: 6 })),
  ...range(1, 4).map((n) => ({ id: `EB${pad(n, 2)}`, maxIndex: 100, digits: 3, stopAfterMissing: 6 })),
  ...range(1, 2).map((n) => ({ id: `PRB${pad(n, 2)}`, maxIndex: 160, digits: 3, stopAfterMissing: 6 })),
  // 프로모: 갭이 많을 수 있어 임계값을 더 크게 둡니다.
  { id: 'P', maxIndex: 250, digits: 3, stopAfterMissing: 25 },
];

function range(a, b) {
  const out = [];
  for (let i = a; i <= b; i += 1) out.push(i);
  return out;
}
function pad(n, len) {
  return String(n).padStart(len, '0');
}
function cardUrl(id) {
  return `${IMAGE_BASE}/${id}.png`;
}

async function head(url) {
  try {
    const res = await fetch(url, {
      method: 'HEAD',
      headers: { 'User-Agent': 'Mozilla/5.0' },
    });
    return res.status === 200;
  } catch {
    return false;
  }
}

/** 동시성 풀로 작업을 처리합니다. */
async function pool(items, worker, concurrency) {
  const queue = items.slice();
  const runners = Array.from({ length: Math.min(concurrency, queue.length) }, async () => {
    while (queue.length > 0) {
      const next = queue.shift();
      await worker(next);
    }
  });
  await Promise.all(runners);
}

/** 한 세트를 발견합니다. base 카드가 연속 N개 없으면 종료. */
async function discoverSet(set) {
  const results = [];
  let consecutiveMisses = 0;
  for (let i = 1; i <= set.maxIndex; i += 1) {
    const baseId = `${set.id}-${pad(i, set.digits)}`;
    const candidates = PARALLEL_SUFFIXES.map((suffix) => `${baseId}${suffix}`);

    const checks = await Promise.all(
      candidates.map(async (id) => ({ id, exists: await head(cardUrl(id)) })),
    );

    const found = checks.filter((c) => c.exists).map((c) => c.id);
    if (found.length === 0) {
      consecutiveMisses += 1;
      if (consecutiveMisses >= set.stopAfterMissing) {
        console.log(`  [${set.id}] stop at -${pad(i, set.digits)} (${consecutiveMisses} consecutive misses)`);
        break;
      }
    } else {
      consecutiveMisses = 0;
      for (const id of found) results.push(id);
    }
  }
  console.log(`[${set.id}] found ${results.length} cards`);
  return results;
}

async function main() {
  console.log(`Probing ${SETS.length} sets ...`);
  const all = [];

  // 세트 단위로 병렬 실행, 단 각 세트 안에선 순차(빠른 종료를 위해).
  await pool(
    SETS,
    async (set) => {
      const found = await discoverSet(set);
      all.push(...found);
    },
    Math.max(1, Math.min(CONCURRENCY, 8)),
  );

  all.sort();

  mkdirSync(dirname(OUT_PATH), { recursive: true });
  writeFileSync(
    OUT_PATH,
    JSON.stringify(
      {
        generatedAt: new Date().toISOString(),
        imageBase: IMAGE_BASE,
        ids: all,
      },
      null,
      2,
    ),
  );
  console.log(`\nDone. ${all.length} cards -> ${OUT_PATH}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
