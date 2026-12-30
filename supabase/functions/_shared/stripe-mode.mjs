// Only server constructors choose a profile. Never derive it from credentials,
// browser input, a Stripe object or the webhook being verified.
export const liveWallet = Object.freeze({
  live:true, key:/^rk_live_[a-zA-Z0-9]{16,256}$/, session:/^cs_live_[a-zA-Z0-9]{1,200}$/,
  purpose:'scanborn_st_wallet', idempotency:'scanborn-st-1-'
});
export const sandboxWallet = Object.freeze({
  live:false, key:/^rk_test_[a-zA-Z0-9]{16,256}$/, session:/^cs_test_[a-zA-Z0-9]{1,200}$/,
  purpose:'scanborn_st_wallet_sandbox', idempotency:'scanborn-st-sandbox-1-'
});
