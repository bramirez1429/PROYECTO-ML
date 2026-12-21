import { mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';

const directory = mkdtempSync(join(tmpdir(), 'challenge-performance-'));
process.env.DATABASE_PATH = join(directory, 'performance.sqlite');
process.env.METRICS_CACHE_TTL_MS = '60000';
process.env.PERFORMANCE_DATABASE_DIRECTORY = directory;
