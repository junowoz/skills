import test from "node:test";
import assert from "node:assert/strict";
import { getInvoice, listInvoices } from "../src/invoices.js";
test("reads one", async () => assert.equal((await getInvoice(1)).total, "$12.00"));
test("lists mine", async () => assert.equal((await listInvoices(7)).length, 2));
