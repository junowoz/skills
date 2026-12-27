import test from "node:test";
import assert from "node:assert/strict";
import { formatMoney } from "../src/money.js";
test("formats cents", () => assert.equal(formatMoney(1250), "$12.50"));
