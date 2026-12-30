// Dedicated Stripe-only endpoint. Keep processing previously issued payments
// and their reversals even if the shop is paused. Never accept a buyer ID.
import {createWalletBridge,createSandboxBridge} from '../_shared/stripe-wallet.mjs';
import {readBytes,reply} from '../_shared/payment-http.mjs';

export const createWebhookHandler = options => webhook(createWalletBridge(options));
export const createSandboxWebhook = options => webhook(createSandboxBridge(options));

function webhook(bridge) {
  return async req=>{
    if (req.method!=='POST') return reply({received:false},405);
    const signature=req.headers.get('stripe-signature');
    if (!signature || !/^application\/json(?:;|$)/i.test(req.headers.get('content-type')??''))
      return reply({received:false},400);
    let bytes;
    try { bytes=await readBytes(req,262144); }
    catch { return reply({received:false},400); }
    try {
      const status=await bridge.receive(bytes,signature);
      // A signed event can arrive before the corresponding change is readable.
      // Ordinary polling can wait quietly, but a 2xx here would stop redelivery.
      if (status==='unpaid') return reply({received:false},503);
      return reply({received:true});
    } catch (err) {
      // Never acknowledge failed verification, missing evidence or a DB outage.
      return reply({received:false},err?.code==='INVALID_EVENT'?400:503);
    }
  };
}
