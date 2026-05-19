import {
  createClient,
  TransferFlags,
  CreateTransferStatus
} from "tigerbeetle-node";
import { ulid } from "ulid";
import { ulidToInt } from "../utils/ulidHandling.mjs";

import defaultAccountParams from "../default/accountParams.mjs";
import defaultTransferParams from "../default/transferParams.mjs";
import accountAdapter from "../adapters/account.mjs";
import assert from "assert";

const client = createClient({ cluster_id: 0n, replica_addresses: [ process.env.TB_ADDRESS || '3000' ] });
const accounts = { first: { id: ulidToInt(ulid()) }, second: { id: ulidToInt(ulid()) } };
const newTransferId = () => ulidToInt(ulid());

async function main() {
  await client.createAccounts([ { ...defaultAccountParams, id: accounts.first.id },
                                { ...defaultAccountParams, id: accounts.second.id } ]);

  // Creating a pending transfer ---------------------------------------------------------------------------------------

  const firstPendingTransferId = newTransferId();
  const pendingTransfer = await client.createTransfers([ { ...defaultTransferParams, id: firstPendingTransferId,
                                                           debit_account_id: accounts.first.id,
                                                           credit_account_id: accounts.second.id,
                                                           amount: 10n, flags: TransferFlags.pending } ]);
  assert.strictEqual(pendingTransfer[0].status, CreateTransferStatus.created);

  const accountsAfterPendingTransfer = await client.lookupAccounts([ accounts.first.id, accounts.second.id ]);
  console.log("Accounts after pending transfer:");
  console.log(accountsAfterPendingTransfer.map((account) => accountAdapter(account)));

  // Finalizing the pending transfer -----------------------------------------------------------------------------------
  //
  // + When the pending transfer is finalized, the post-pending transfer cannot exceed the original transfer
  // amount (but can be lower than it)

  const pendingTransferFinalization = await client.createTransfers([ { ...defaultTransferParams, id: newTransferId(),
                                                                       debit_account_id: accounts.first.id,
                                                                       credit_account_id: accounts.second.id,
                                                                       flags: TransferFlags.post_pending_transfer,
                                                                       pending_id: firstPendingTransferId,
                                                                       amount: 10n} ]);
  assert.strictEqual(pendingTransferFinalization[0].status, CreateTransferStatus.created);

  const accountsAfterPendingTransferFinalization = await client.lookupAccounts([ accounts.first.id,
                                                                                 accounts.second.id ]);
  console.log("Accounts after pending transfer finalized:");
  console.log(accountsAfterPendingTransferFinalization.map((account) => accountAdapter(account)));

  // Rolling back a pending transfer -----------------------------------------------------------------------------------
  //
  // + The amount of the void pending transfer must match the amount of the pending transfer (greater or lower values
  // gonna return errors)

  const secondPendingTransferId = newTransferId();
  await client.createTransfers([ { ...defaultTransferParams, id: secondPendingTransferId, amount: 10n,
                                   debit_account_id: accounts.first.id, credit_account_id: accounts.second.id,
                                   flags: TransferFlags.pending } ]);

  const pendingTransferRollback = await client.createTransfers([ { ...defaultTransferParams, id: newTransferId(),
                                                                   debit_account_id: accounts.first.id,
                                                                   credit_account_id: accounts.second.id,
                                                                   flags: TransferFlags.void_pending_transfer,
                                                                   pending_id: secondPendingTransferId,
                                                                   amount: 10n} ]);
  assert.strictEqual(pendingTransferRollback[0].status, CreateTransferStatus.created);

  const accountsAfterPendingTransferRolledBack = await client.lookupAccounts([ accounts.first.id, accounts.second.id ]);
  console.log("Accounts after rollback of the pending transfer:");
  console.log(accountsAfterPendingTransferRolledBack.map((account) => accountAdapter(account)));
}


main().then(() => {
  process.exit(0);
}).catch((e) => {
  console.error(e);
  process.exit(1);
});