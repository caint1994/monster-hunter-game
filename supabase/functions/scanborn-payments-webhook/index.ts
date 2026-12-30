// Stripe signs the original body. Only this endpoint skips the gateway JWT.
import pg from 'npm:pg@8.16.3';
import {paymentRuntime} from '../_shared/checkout-runtime.mjs';
import {createWebhookHandler} from './service.mjs';

Deno.serve(paymentRuntime({
  role:'verifier', Pool:pg.Pool, env:(name:string)=>Deno.env.get(name) ?? '',
  handler:createWebhookHandler
}));
