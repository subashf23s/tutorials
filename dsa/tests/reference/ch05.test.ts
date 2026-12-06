import { hashNumber, hashString } from '../../src/structures/hash';
import { createHashMap } from '../../src/structures/hash-map';
import { runCh05 } from '../suites/ch05';

runCh05('reference', { createHashMap, hashString, hashNumber });
