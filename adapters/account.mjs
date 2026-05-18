export default function (account) {
  return { id: account.id,
           posted: { credits: account.credits_posted,
                     debits: account.debits_posted },
           pending: { credits: account.credits_pending,
                      debits: account.debits_pending } };
}
