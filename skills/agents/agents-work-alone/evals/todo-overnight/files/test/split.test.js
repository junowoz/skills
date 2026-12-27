import test from "node:test"; import assert from "node:assert/strict";
import { split, parseAmount } from "../src/split.js";
test("splits evenly", () => assert.deepEqual(split(900, 3), [300, 300, 300]));
test("parses", () => assert.equal(parseAmount("12.50"), 1250));
