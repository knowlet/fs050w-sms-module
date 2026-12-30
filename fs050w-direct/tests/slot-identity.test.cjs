"use strict";
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");
const assert = require("node:assert/strict");
const test = require("node:test");
const {Buffer} = require("node:buffer");
const dataSource = fs.readFileSync(path.join(__dirname, "../sms-data.js"), "utf8");
const apiSource = fs.readFileSync(path.join(__dirname, "../web/api.js"), "utf8");
const PDU_A = "000405912143f50000621102110075230ae8329bfd4697d9ec37";
const PDU_B = "000405912143f50000621102110075230be8329bfd4697d9ec3710";
function record(pdu, {id=1, storage=0, meta=0, padding=0, format="plain"} = {}) {
  const bytes = Buffer.from(pdu, "hex"), size = Buffer.alloc(4);
  size.writeUInt32LE(bytes.length);
  let hex = Buffer.concat([Buffer.alloc(44,meta),size,bytes,Buffer.alloc(padding)]).toString("hex");
  if (format === "uppercase") hex = hex.toUpperCase();
  if (format === "spaced") hex = hex.match(/../g).join(" ");
  if (format === "mixed") hex = " \t" + hex.toUpperCase().match(/../g).map((pair, i) => pair+(i%5===0?"\n":"\t")).join("")+"  ";
  return {id,storage,rc:0,err:0,hex};
}
function fixture() {
  let raw;
  const ctx = vm.createContext({
    Uint8Array, DataView, TextDecoder, check:x=>x,
    transaction: async (operation, request) => {
      assert.equal(operation, "/action/sms_read_sms_info");
      assert.equal(Object.keys(request).sort().join(","),"id,storage", "only simulated reads allowed");
      return raw;
    }
  });
  vm.runInContext(dataSource+"\n"+apiSource, ctx);
  return async (value) => {
    raw = value;
    return vm.runInContext("readSlot({id:1,storage:0})",ctx);
  };
}
test("canonical slot identity matches full declared PDU for every accepted hex representation", async () => {
  const read = fixture();
  for (const format of ["plain","uppercase","spaced","mixed"]) {
    const detail = await read(record(PDU_A,{format,meta:17,padding:9}));
    assert.equal(detail.text, "hellohello");
    assert.equal(detail.pdu, PDU_A, format);
  }
});
test("distinct PDU contents never collapse into a shared identity when hex has whitespace", async () => {
  const read = fixture();
  for (const format of ["plain","spaced","mixed"]) {
    const first = await read(record(PDU_A,{format}));
    const second = await read(record(PDU_B,{format}));
    assert.notEqual(first.pdu, second.pdu, format);
    assert.equal(first.pdu,PDU_A);
    assert.equal(second.pdu,PDU_B);
  }
});
test("metadata and modem padding do not change declared PDU identity; sender or text changes do", async () => {
  const read = fixture();
  const first = await read(record(PDU_A,{format:"mixed",meta:123,padding:40}));
  const second = await read(record(PDU_A,{format:"spaced",meta:1,padding:0}));
  const sender = PDU_A.replace("2143f5","2143f6");
  const changed = await read(record(sender,{format:"mixed"}));
  assert.equal(first.pdu,second.pdu);
  assert.notEqual(first.pdu,changed.pdu);
  assert.equal(changed.pdu,sender);
});
test("mismatched storage/index and malformed or truncated input still fail", async () => {
  const read = fixture();
  await assert.rejects(read(record(PDU_A,{id:2})), /位置/);
  await assert.rejects(read(record(PDU_A,{storage:1})), /位置/);
  const truncated=record(PDU_A);
  await assert.rejects(read({...truncated,hex:truncated.hex.slice(0,-2)}), /不完整/);
  await assert.rejects(read({...truncated,hex:"00xx"}), /格式異常/);
});
