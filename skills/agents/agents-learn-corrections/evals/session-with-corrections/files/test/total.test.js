import test from "node:test";
import assert from "node:assert/strict";
import { total } from "../src/total.js";
test("adds", () => assert.equal(total([{ amount: "1.00" }, { amount: "2.00" }]), 300));
