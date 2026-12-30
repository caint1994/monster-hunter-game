// Keep verify_jwt enabled. Draft terms cannot authorise new or resumed links.
import pg from 'npm:pg@8.16.3';
import {paymentRuntime} from '../_shared/checkout-runtime.mjs';
import {createReviewCheckout} from './service.mjs';

Deno.serve(paymentRuntime({
  role:'issuer', Pool:pg.Pool, env:(name:string)=>Deno.env.get(name) ?? '',
  handler:createReviewCheckout
}));
