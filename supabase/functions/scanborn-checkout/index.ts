// Keep verify_jwt enabled. The handler also checks the authenticated user,
// active session, adult approval and order limits before issuing a URL.
import pg from 'npm:pg@8.16.3';
import {paymentRuntime} from '../_shared/checkout-runtime.mjs';
import {createCheckoutHandler} from './service.mjs';

Deno.serve(paymentRuntime({
  role:'issuer', Pool:pg.Pool, env:(name:string)=>Deno.env.get(name) ?? '',
  handler:createCheckoutHandler
}));
