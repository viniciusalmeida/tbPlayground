import { createClient,
         CreateTransferStatus } from "tigerbeetle-node";
import assert from "assert";
import {ulid} from "ulid";

import defaultAccountParams from "../default/accountParams.mjs";
import defaultTransferParams from "../default/transferParams.mjs";
import accountAdapter from "../adapters/account.mjs";
import { ulidToInt } from "../utils/ulidHandling.mjs"

const client = createClient({ cluster_id: 0n, replica_addresses: [ process.env.TB_ADDRESS || '3000' ] });
const accounts = { first: { id: ulid() },
                   second: { id: ulid() } };

async function main() {
  await client.createAccounts([ { ...defaultAccountParams, id: ulidToInt(accounts.first.id) },
                                { ...defaultAccountParams, id: ulidToInt(accounts.second.id) } ]);

  // Creating a regular transfer ---------------------------------------------------------------------------------------

  const accountsBeforeTransfer = await client.lookupAccounts([ ulidToInt(accounts.first.id),
                                                               ulidToInt(accounts.second.id) ]);
  console.log("Accounts before the transfer creation:");
  console.log(accountsBeforeTransfer.map((account) => accountAdapter(account)));

  const transferId = ulid();
  const transfer = await client.createTransfers([ { ...defaultTransferParams, id: 1n, amount: 10n,
                                                    debit_account_id: ulidToInt(accounts.first.id),
                                                    credit_account_id: ulidToInt(accounts.second.id),
                                                    user_data_128: ulidToInt(transferId) } ]);
  assert.strictEqual(transfer[0].status, CreateTransferStatus.created);

  const accountsAfterTransfer = await client.lookupAccounts([ ulidToInt(accounts.first.id),
                                                              ulidToInt(accounts.second.id) ]);
  console.log("Accounts after the transfer creation:");
  console.log(accountsAfterTransfer.map((account) => accountAdapter(account)));
}

main().then(() => {
  process.exit(0);
}).catch((e) => {
  console.error(e);
  process.exit(1);
});