import assert from "assert";

const ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
const DECODE = Object.fromEntries(
  [...ALPHABET].flatMap((char, index) => {
    const lower = char.toLowerCase();

    if (char === lower) {
      return [[char, BigInt(index)]];
    }

    return [ [ char, BigInt(index) ],
             [ lower, BigInt(index) ] ];
  })
);

function ulidToInt(ulidToConvert) {
  return [...ulidToConvert].reduce(
    (acc, char) => acc * 32n + DECODE[char],
    0n,
  );
}

assert.strictEqual(2150806288616928026658722467326184728n,
                   ulidToInt("01KRXEZVP51QVSTGE1XZXB7K8R"));

function intToUlid(intToConvert) {
  let int = intToConvert;

  return Array.from({ length: 26 }, () => {
    const char = ALPHABET[Number(int % 32n)];
    int = int / 32n;

    return char;
  }).reverse()
    .join("");
}

assert.strictEqual("01KRXEZVP51QVSTGE1XZXB7K8R",
                   intToUlid(2150806288616928026658722467326184728n));

export { ulidToInt, intToUlid };