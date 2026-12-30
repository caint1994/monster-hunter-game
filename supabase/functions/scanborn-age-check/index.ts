// Keep the Supabase JWT gateway check enabled. No unauthenticated callback.
import pg from 'npm:pg@8.16.3';
import {ageRuntime} from './service.mjs';

Deno.serve(ageRuntime({Pool:pg.Pool,env:(name:string)=>Deno.env.get(name) ?? ''}));
