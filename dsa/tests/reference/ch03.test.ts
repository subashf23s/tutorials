import { decodeUtf8, encodeUtf8 } from '../../src/algorithms/encoding';
import { Rope } from '../../src/structures/rope';
import { StringBuilder, concatCost } from '../../src/structures/string-builder';
import { runCh03 } from '../suites/ch03';

runCh03('reference', { encodeUtf8, decodeUtf8, concatCost, StringBuilder, Rope });
