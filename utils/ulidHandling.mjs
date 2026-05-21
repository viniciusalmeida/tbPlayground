import assert from "assert";
import { CrockfordBase32 } from "crockford-base32";

function ulidToInt(ulidToConvert) {
  return CrockfordBase32.decode(ulidToConvert, { asNumber: true,
                                                 variant: "ulid" });
}

assert.strictEqual(2150806288616928026658722467326184728n,
                   ulidToInt("01KRXEZVP51QVSTGE1XZXB7K8R"));

function intToUlid(intToConvert) {
  return CrockfordBase32.encode(intToConvert, { variant: "ulid" });
}

assert.strictEqual("01KRXEZVP51QVSTGE1XZXB7K8R",
                   intToUlid(2150806288616928026658722467326184728n));

export { ulidToInt, intToUlid };